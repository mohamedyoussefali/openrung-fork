import { NativeEventEmitter, NativeModules, Platform } from 'react-native';

import { isDesktop } from '../native/OpenRungDesktop';
import { desktopPresence } from './presenceWeb';

/**
 * Presence, owned by the tunnel rather than by this screen.
 *
 * The operator's model is that a device counts as online while it is signed in with the password
 * AND the VPN tunnel is up, even if the app is in the background or the screen is locked.
 *
 * On Android the heartbeat lives in the tunnel service (android/.../fork/ForkPresence.kt),
 * because the tunnel outlives the UI there. On the desktop client the tunnel belongs to the app
 * process itself, so presence is driven from `presenceWeb.ts` instead, with the same server
 * contract. This module is the single face the gate uses for both.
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

/** Android only: the native tunnel service owns the heartbeat there. */
export const presenceAvailable = Platform.OS === 'android' && native !== undefined;

/** Desktop: the app process owns the tunnel, so presence runs here. */
const webPresence = !presenceAvailable && isDesktop;

export async function setPresenceSession(
  session: string,
  deviceId: string,
  supabaseUrl: string,
  anonKey: string,
): Promise<void> {
  if (webPresence) {
    await desktopPresence.setSession(session, deviceId, supabaseUrl, anonKey);
    return;
  }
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
  if (webPresence) {
    await desktopPresence.clearSession();
    return;
  }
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
  if (webPresence) {
    await desktopPresence.clearBlock();
    return;
  }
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
  if (webPresence) {
    return desktopPresence.read();
  }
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
  if (webPresence) {
    return desktopPresence.subscribe(handler);
  }
  if (!presenceAvailable) {
    return () => {};
  }
  const emitter = new NativeEventEmitter(NativeModules.ForkPresence);
  const subscription = emitter.addListener('ForkPresenceState', handler);
  return () => subscription.remove();
}
