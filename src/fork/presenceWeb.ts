import AsyncStorage from '@react-native-async-storage/async-storage';

import { OpenRungVpn, subscribeVpnState } from '../native/OpenRungVpn';
import { callRpc } from './supabase';
import type { PresenceState } from './presence';

/**
 * Presence for the desktop client.
 *
 * Android runs the heartbeat inside the VpnService because the tunnel outlives the UI. On desktop
 * that is not the case: the tunnel is owned by the app's own process, so "tunnel up" and "app
 * running" are the same condition, and a timer here is exactly as accurate as a native one. What
 * this module does is keep that contract identical to the phone:
 *
 *   connected   → heartbeat now, then every minute
 *   disconnected→ tell the server the tunnel is down, immediately
 *   blocked / deleted / revoked / relogin → tear the tunnel down and say why
 *
 * The session and the verdict survive a restart in local storage, so a blocked user who reopens
 * the app still lands on the block screen.
 */

const STORAGE_KEY = 'openrung.fork.presence';

const HEARTBEAT_MS = 60_000;

const EMPTY: PresenceState = { blocked: '', message: '', needsLogin: false, hasSession: false };

interface StoredSession {
  session: string;
  deviceId: string;
  url: string;
  key: string;
  blocked: string;
  message: string;
  needsLogin: boolean;
}

let current: StoredSession | null = null;
let loaded = false;
let timer: ReturnType<typeof setInterval> | null = null;
let tunnelUp = false;
let unsubscribeVpn: (() => void) | null = null;
const subscribers = new Set<(state: PresenceState) => void>();

function state(): PresenceState {
  if (current === null) {
    return EMPTY;
  }
  return {
    blocked: current.blocked as PresenceState['blocked'],
    message: current.message,
    needsLogin: current.needsLogin,
    hasSession: current.session.length > 0,
  };
}

function emit(): void {
  const snapshot = state();
  subscribers.forEach(handler => {
    try {
      handler(snapshot);
    } catch {
      // A broken subscriber must not stop the others.
    }
  });
}

async function persist(): Promise<void> {
  try {
    if (current === null) {
      await AsyncStorage.removeItem(STORAGE_KEY);
      return;
    }
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Storage is best effort: the in-memory copy still drives this run.
  }
}

async function load(): Promise<void> {
  if (loaded) {
    return;
  }
  loaded = true;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw) as Partial<StoredSession>;
      current = {
        session: typeof parsed.session === 'string' ? parsed.session : '',
        deviceId: typeof parsed.deviceId === 'string' ? parsed.deviceId : '',
        url: typeof parsed.url === 'string' ? parsed.url : '',
        key: typeof parsed.key === 'string' ? parsed.key : '',
        blocked: typeof parsed.blocked === 'string' ? parsed.blocked : '',
        message: typeof parsed.message === 'string' ? parsed.message : '',
        needsLogin: parsed.needsLogin === true,
      };
    }
  } catch {
    current = null;
  }
}

function stopTimer(): void {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }
}

function startTimer(): void {
  if (timer !== null) {
    return;
  }
  timer = setInterval(() => {
    if (tunnelUp) {
      beat().catch(() => {});
    }
  }, HEARTBEAT_MS);
}

/** Watches the tunnel so presence follows it, exactly like the Android service does. */
function watchVpn(): void {
  if (unsubscribeVpn !== null) {
    return;
  }
  unsubscribeVpn = subscribeVpnState(next => {
    if (next.status === 'connected') {
      if (!tunnelUp) {
        tunnelUp = true;
        startTimer();
        beat().catch(() => {});
      }
      return;
    }
    if (tunnelUp) {
      tunnelUp = false;
      stopTimer();
      post('app_tunnel_stop', { p_session: current?.session ?? '' }).catch(() => {});
    }
  });
}

async function post(path: string, body: Record<string, unknown>): Promise<unknown> {
  if (current === null || current.session.length === 0) {
    return null;
  }
  return callRpc(path, body);
}

/** One heartbeat, and the server's verdict handled the same way the Android service handles it. */
async function beat(): Promise<void> {
  if (current === null || current.session.length === 0) {
    return;
  }
  let raw: unknown;
  try {
    raw = await callRpc('app_heartbeat', {
      p_session: current.session,
      p_device_id: current.deviceId,
    });
  } catch {
    return; // no verdict: keep the tunnel, retry next minute
  }
  if (raw === null || typeof raw !== 'object') {
    return;
  }
  const verdict = raw as { ok?: unknown; state?: unknown; message?: unknown };
  const kind = typeof verdict.state === 'string' ? verdict.state : '';
  if (kind === 'online') {
    if (current.needsLogin) {
      current.needsLogin = false;
      await persist();
      emit();
    }
    return;
  }
  if (kind === 'blocked' || kind === 'deleted') {
    current.blocked = kind;
    current.message = typeof verdict.message === 'string' ? verdict.message : '';
  } else if (kind === 'revoked' || kind === 'relogin') {
    current.needsLogin = true;
  } else {
    return;
  }
  await persist();
  emit();
  // The server said no: take the tunnel down the same way the phone does.
  tunnelUp = false;
  stopTimer();
  try {
    await OpenRungVpn.disconnect();
  } catch {
    // Already down.
  }
}

export const desktopPresence = {
  async setSession(session: string, deviceId: string, url: string, anonKey: string): Promise<void> {
    await load();
    current = { session, deviceId, url, key: anonKey, blocked: '', message: '', needsLogin: false };
    await persist();
    watchVpn();
    emit();
  },

  async clearSession(): Promise<void> {
    await load();
    if (current !== null && current.session.length > 0) {
      const session = current.session;
      tunnelUp = false;
      stopTimer();
      try {
        await callRpc('app_tunnel_stop', { p_session: session });
        await callRpc('app_logout', { p_session: session });
      } catch {
        // Best effort: the two-minute liveness window closes it anyway.
      }
    }
    current = null;
    await persist();
    emit();
  },

  async clearBlock(): Promise<void> {
    await load();
    if (current === null) {
      return;
    }
    current.blocked = '';
    current.message = '';
    await persist();
    emit();
  },

  async read(): Promise<PresenceState> {
    await load();
    return state();
  },

  subscribe(handler: (next: PresenceState) => void): () => void {
    subscribers.add(handler);
    load()
      .then(() => handler(state()))
      .catch(() => {});
    watchVpn();
    return () => {
      subscribers.delete(handler);
    };
  },
};
