import { ForkConfig, isSupabaseConfigured } from './forkConfig';
import type { ForkDeviceInfo } from './deviceInfo';

/**
 * The Supabase side of the login gate.
 *
 * Three PostgREST RPC calls, all `security definer` functions that are the only thing granted to
 * `anon` (see openrung_supabase.sql): app_login, app_heartbeat, app_logout. The tables themselves
 * are closed to the app, so nothing here can read the user list or anyone's session.
 *
 * The anon key is public by design — it ships in every APK. It only unlocks those three
 * functions; the service_role key stays out of the app entirely.
 */

export type LoginFailureReason =
  | 'invalid'
  | 'blocked'
  | 'other_device'
  | 'already_online'
  | 'network'
  | 'not_configured';

export type LoginOutcome =
  | { ok: true; session: string; name: string }
  | { ok: false; reason: LoginFailureReason };

interface LoginRpcResult {
  ok?: unknown;
  reason?: unknown;
  session?: unknown;
  name?: unknown;
}

function baseUrl(): string {
  return ForkConfig.SUPABASE_URL.replace(/\/+$/, '');
}

async function rpc(path: string, body: Record<string, unknown>): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ForkConfig.REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${baseUrl()}/rest/v1/rpc/${path}`, {
      method: 'POST',
      headers: {
        apikey: ForkConfig.SUPABASE_ANON_KEY,
        Authorization: `Bearer ${ForkConfig.SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`rpc ${path}: HTTP ${response.status}`);
    }
    const text = await response.text();
    return text.length === 0 ? null : (JSON.parse(text) as unknown);
  } finally {
    clearTimeout(timer);
  }
}

/** Best-effort public IP, for the operator's "who is online" view. Never fatal. */
export async function fetchPublicIp(): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4_000);
  try {
    const response = await fetch('https://api.ipify.org?format=json', { signal: controller.signal });
    if (!response.ok) {
      return null;
    }
    const body = (await response.json()) as { ip?: unknown };
    return typeof body.ip === 'string' && body.ip.length > 0 ? body.ip : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function asReason(value: unknown): LoginFailureReason {
  switch (value) {
    case 'invalid':
    case 'blocked':
    case 'other_device':
    case 'already_online':
      return value;
    default:
      // An unknown reason from a newer schema: treat it as a refused login, never as success.
      return 'invalid';
  }
}

/**
 * app_login(p_password, p_device_id, p_model, p_ip) → {ok:true, session, name} or
 * {ok:false, reason}. Binds the password to this device on first use and refuses a second device,
 * a blocked user, or a password already live on another device.
 */
export async function login(password: string, device: ForkDeviceInfo): Promise<LoginOutcome> {
  if (!isSupabaseConfigured()) {
    return { ok: false, reason: 'not_configured' };
  }
  const ip = await fetchPublicIp();
  let result: unknown;
  try {
    result = await rpc('app_login', {
      p_password: password,
      p_device_id: device.deviceId,
      p_model: device.model,
      p_ip: ip,
    });
  } catch {
    return { ok: false, reason: 'network' };
  }
  if (result === null || typeof result !== 'object') {
    return { ok: false, reason: 'network' };
  }
  const body = result as LoginRpcResult;
  if (body.ok === true) {
    const session = typeof body.session === 'string' ? body.session : '';
    if (session.length === 0) {
      return { ok: false, reason: 'network' };
    }
    return {
      ok: true,
      session,
      name: typeof body.name === 'string' ? body.name : '',
    };
  }
  return { ok: false, reason: asReason(body.reason) };
}

/** app_heartbeat(p_session) — keeps the session live. Failures are silent by design. */
export async function heartbeat(session: string): Promise<void> {
  if (!isSupabaseConfigured() || session.length === 0) {
    return;
  }
  try {
    await rpc('app_heartbeat', { p_session: session });
  } catch {
    // A missed heartbeat only shortens the operator's "online now" window.
  }
}

/** app_logout(p_session) — ends the session so the next open asks for the password again. */
export async function logout(session: string): Promise<void> {
  if (!isSupabaseConfigured() || session.length === 0) {
    return;
  }
  try {
    await rpc('app_logout', { p_session: session });
  } catch {
    // Offline or already expired: the server's 2-minute liveness window covers it.
  }
}
