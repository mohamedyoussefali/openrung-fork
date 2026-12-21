import { NativeEventEmitter, NativeModules, Platform } from 'react-native';

/**
 * Presence, owned by the tunnel service rather than this screen.
 *
 * The operator's model is that a device counts as online while it is signed in with the password
 * AND the VPN tunnel is up, even if the app is in the background or the screen is locked. A React
 * Native timer cannot do that (JS stops when the app is not in front), so the heartbeat lives in
 * the Android tunnel service (android/.../fork/ForkPresence.kt). This module only:
 *
 *  - hands the session over once the password is accepted,
 *  - reads the resulting state, including the server's verdict when the administrator blocks,
 *    revokes the password or deletes the account,
 *  - relays that verdict so an open app switches to the block screen immediately.
 */

export type PresenceBlock = '' | 'blocked' | 'deleted';

export interface PresenceState {
  /** 'blocked' or 'deleted' when the server refused this device; '' otherwise. */
  blocked: PresenceBlock;
  /** Free-text reason the operator typed when blocking, if any. */
  message: string;
  /** The session was ended or the password changed: ask for the password again. */
  needsLogin: boolean;
  hasSession: boolean;
}

const EMPTY: PresenceState = { blocked: '', message: '', needsLogin: false, hasSession: false };

interface PresenceModule {
  setSession(
    session: string,
    deviceId: string,
    supabaseUrl: string,
    anonKey: string,
  ): Promise<boolean>;
  clearSession(): Promise<boolean>;
  clearBlock(): Promise<boolean>;
  getState(): Promise<PresenceState>;
}

const native = (NativeModules as { ForkPresence?: PresenceModule }).ForkPresence;

/** Android only. On any other platform presence stays with the UI session. */
export const presenceAvailable = Platform.OS === 'android' && native !== undefined;

export async function setPresenceSession(
  session: string,
  deviceId: string,
  supabaseUrl: string,
  anonKey: string,
): Promise<void> {
  if (!presenceAvailable || native === undefined) {
    return;
  }
  try {
    await native.setSession(session, deviceId, supabaseUrl, anonKey);
  } catch {
    // The gate still works; only the background heartbeat is lost.
  }
}

export async function clearPresenceSession(): Promise<void> {
  if (!presenceAvailable || native === undefined) {
    return;
  }
  try {
    await native.clearSession();
  } catch {
    // Nothing to recover: a missing session only means no heartbeat.
  }
}

/** Lets the user try the password again after the operator unblocked the account. */
export async function clearPresenceBlock(): Promise<void> {
  if (!presenceAvailable || native === undefined) {
    return;
  }
  try {
    await native.clearBlock();
  } catch {
    // The block screen stays until the next successful sign-in.
  }
}

export async function readPresenceState(): Promise<PresenceState> {
  if (!presenceAvailable || native === undefined) {
    return EMPTY;
  }
  try {
    return await native.getState();
  } catch {
    return EMPTY;
  }
}

export function subscribeToPresence(handler: (state: PresenceState) => void): () => void {
  if (!presenceAvailable) {
    return () => {};
  }
  const emitter = new NativeEventEmitter(NativeModules.ForkPresence);
  const subscription = emitter.addListener('ForkPresenceState', handler);
  return () => subscription.remove();
}
