import { callRpc } from './supabase';

/**
 * The in-app administrator dashboard's data layer.
 *
 * Every call carries the administrator's own session id and nothing else that could be mistaken
 * for authority: the server maps that session to its user and refuses anything that is not an
 * active administrator (see app_admin_caller in fork/openrung_supabase.sql). Hiding the dashboard
 * from ordinary users is convenience; the server check is what actually holds, so a patched client
 * that opens this screen still gets 'not_admin' back.
 */

export type AdminFailure =
  | 'not_admin'
  | 'missing'
  | 'exists'
  | 'invalid'
  | 'self'
  | 'network';

export interface AdminUser {
  id: string;
  name: string;
  status: string;
  isAdmin: boolean;
  deviceModel: string | null;
  lastSeenAt: string | null;
  boundAt: string | null;
  online: boolean;
  idleSeconds: number | null;
}

export interface AdminOnline {
  id: string;
  name: string;
  deviceModel: string | null;
  lastSeenAt: string | null;
  idleSeconds: number | null;
}

export interface AdminOverview {
  me: string;
  users: AdminUser[];
  online: AdminOnline[];
}

export type AdminResult<T> = { ok: true; value: T } | { ok: false; reason: AdminFailure };

function asFailure(reason: unknown): AdminFailure {
  switch (reason) {
    case 'not_admin':
    case 'missing':
    case 'exists':
    case 'invalid':
    case 'self':
      return reason;
    default:
      return 'invalid';
  }
}

function str(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function num(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function nullableStr(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

async function call<T>(
  path: string,
  body: Record<string, unknown>,
  map: (payload: Record<string, unknown>) => T,
): Promise<AdminResult<T>> {
  let raw: unknown;
  try {
    raw = await callRpc(path, body);
  } catch {
    return { ok: false, reason: 'network' };
  }
  if (raw === null || typeof raw !== 'object') {
    return { ok: false, reason: 'network' };
  }
  const payload = raw as Record<string, unknown>;
  if (payload.ok !== true) {
    return { ok: false, reason: asFailure(payload.reason) };
  }
  return { ok: true, value: map(payload) };
}

/** Reads the whole dashboard in one round trip. */
export async function adminOverview(session: string): Promise<AdminResult<AdminOverview>> {
  return call('app_admin_overview', { p_session: session }, payload => {
    const users = Array.isArray(payload.users) ? payload.users : [];
    const online = Array.isArray(payload.online) ? payload.online : [];
    return {
      me: str(payload.me),
      users: users.map((entry): AdminUser => {
        const row = entry as Record<string, unknown>;
        return {
          id: str(row.id),
          name: str(row.name),
          status: str(row.status),
          isAdmin: row.is_admin === true,
          deviceModel: nullableStr(row.device_model),
          lastSeenAt: nullableStr(row.last_seen_at),
          boundAt: nullableStr(row.bound_at),
          online: row.online === true,
          idleSeconds: num(row.idle_seconds),
        };
      }),
      online: online.map((entry): AdminOnline => {
        const row = entry as Record<string, unknown>;
        return {
          id: str(row.id),
          name: str(row.name),
          deviceModel: nullableStr(row.device_model),
          lastSeenAt: nullableStr(row.last_seen_at),
          idleSeconds: num(row.idle_seconds),
        };
      }),
    };
  });
}

/** Cheap check used right after login, to decide whether Settings shows the entry point. */
export async function adminPing(session: string): Promise<boolean> {
  const result = await call('app_admin_ping', { p_session: session }, () => true);
  return result.ok;
}

export async function adminAddUser(
  session: string,
  name: string,
  password: string,
): Promise<AdminResult<null>> {
  return call('app_admin_add_user', { p_session: session, p_name: name, p_password: password }, () => null);
}

export async function adminSetPassword(
  session: string,
  userId: string,
  password: string,
): Promise<AdminResult<null>> {
  return call(
    'app_admin_set_password',
    { p_session: session, p_user_id: userId, p_password: password },
    () => null,
  );
}

export async function adminRevokePassword(
  session: string,
  userId: string,
): Promise<AdminResult<null>> {
  return call('app_admin_revoke_password', { p_session: session, p_user_id: userId }, () => null);
}

export async function adminBlock(
  session: string,
  userId: string,
  reason: string,
): Promise<AdminResult<null>> {
  return call(
    'app_admin_block',
    { p_session: session, p_user_id: userId, p_reason: reason },
    () => null,
  );
}

export async function adminUnblock(
  session: string,
  userId: string,
): Promise<AdminResult<null>> {
  return call('app_admin_unblock', { p_session: session, p_user_id: userId }, () => null);
}

export async function adminDelete(
  session: string,
  userId: string,
): Promise<AdminResult<null>> {
  return call('app_admin_delete', { p_session: session, p_user_id: userId }, () => null);
}

export async function adminKick(session: string, userId: string): Promise<AdminResult<null>> {
  return call('app_admin_kick', { p_session: session, p_user_id: userId }, () => null);
}

export async function adminSetAdmin(
  session: string,
  userId: string,
  isAdmin: boolean,
): Promise<AdminResult<null>> {
  return call(
    'app_admin_set_admin',
    { p_session: session, p_user_id: userId, p_is_admin: isAdmin },
    () => null,
  );
}
