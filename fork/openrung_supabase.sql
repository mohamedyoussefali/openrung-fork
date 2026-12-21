-- ============================================================
-- OpenNet access gate — Supabase schema
-- SQL Editor -> New query -> paste -> Run
--
-- Safe to run again on an existing project: every statement is idempotent.
-- Running this file is what turns on the tunnel-based presence model and the
-- administrator controls described at the bottom.
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- users ----------
create table if not exists public.app_users (
  id            uuid primary key default gen_random_uuid(),
  full_name     text not null,
  password_hash text not null,
  status        text not null default 'active',   -- active | blocked
  device_id     text,                              -- set on first login, never changes
  device_model  text,
  bound_at      timestamptz,
  last_ip       text,
  last_seen_at  timestamptz,
  created_at    timestamptz not null default now()
);

-- Administrator state. password_epoch is bumped automatically whenever the password
-- changes, which is how a password change or revoke kills the sessions that used the old one.
alter table public.app_users add column if not exists status         text not null default 'active';
alter table public.app_users add column if not exists password_epoch integer not null default 0;
alter table public.app_users add column if not exists blocked_reason text;
alter table public.app_users add column if not exists blocked_at     timestamptz;
alter table public.app_users add column if not exists is_admin       boolean not null default false;

-- ---------- sessions ----------
create table if not exists public.app_sessions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.app_users(id) on delete cascade,
  device_id    text not null,
  device_model text,
  ip           text,
  started_at   timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  ended_at     timestamptz
);

-- Presence lives here: a session is "online" only while its tunnel is up and its heartbeat
-- is fresh. tunnel_up is written by the app's tunnel service, never by the UI.
alter table public.app_sessions add column if not exists tunnel_up      boolean not null default false;
alter table public.app_sessions add column if not exists tunnel_since   timestamptz;
alter table public.app_sessions add column if not exists password_epoch integer not null default 0;

create index if not exists app_sessions_user_idx   on public.app_sessions(user_id, ended_at);
create index if not exists app_sessions_device_idx on public.app_sessions(device_id);

-- ---------- password changes bump the epoch ----------
create or replace function public.app_users_password_epoch()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.password_hash is distinct from old.password_hash then
    new.password_epoch := old.password_epoch + 1;
  end if;
  return new;
end;
$$;

drop trigger if exists app_users_password_epoch_trg on public.app_users;
create trigger app_users_password_epoch_trg
  before update of password_hash on public.app_users
  for each row execute function public.app_users_password_epoch();

-- ---------- add a user (run this per person) ----------
create or replace function public.add_user(p_name text, p_password text)
returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare v_id uuid;
begin
  insert into public.app_users(full_name, password_hash)
  values (p_name, crypt(p_password, gen_salt('bf')))
  returning id into v_id;
  return v_id;
end;
$$;

-- ---------- change someone's password ----------
-- The trigger bumps password_epoch, so any tunnel still running on the old password is
-- torn down by the app on its next heartbeat.
create or replace function public.set_user_password(p_name text, p_password text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  update public.app_users
     set password_hash = crypt(p_password, gen_salt('bf'))
   where full_name = p_name;
  return found;
end;
$$;

-- ---------- login ----------
-- returns {ok:true, session, name} or {ok:false, reason}
create or replace function public.app_login(
  p_password   text,
  p_device_id  text,
  p_model      text default null,
  p_ip         text default null
) returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare u public.app_users;
        live int;
        s_id uuid;
        s public.app_sessions;
begin
  select * into u from public.app_users
   where password_hash = crypt(p_password, password_hash)
   limit 1;

  if u.id is null then
    return jsonb_build_object('ok', false, 'reason', 'invalid');
  end if;

  if u.status <> 'active' then
    return jsonb_build_object('ok', false, 'reason', 'blocked');
  end if;

  -- first login binds the password to this device, permanently
  if u.device_id is null then
    update public.app_users
       set device_id = p_device_id, device_model = p_model,
           bound_at = now(), last_ip = p_ip, last_seen_at = now()
     where id = u.id;
  elsif u.device_id <> p_device_id then
    return jsonb_build_object('ok', false, 'reason', 'other_device');
  end if;

  -- one live tunnel per user: refuse if another device is still connected
  select count(*) into live
    from public.app_sessions
   where user_id = u.id
     and ended_at is null
     and tunnel_up
     and last_seen_at > now() - interval '2 minutes'
     and device_id <> p_device_id;

  if live > 0 then
    return jsonb_build_object('ok', false, 'reason', 'already_online');
  end if;

  -- Re-use this device's own live session. The tunnel service keeps heartbeating under it
  -- while the app sits in the background, so a fresh password entry on returning to the app
  -- must not invalidate the session the tunnel is still holding.
  select * into s from public.app_sessions
   where user_id = u.id
     and device_id = p_device_id
     and ended_at is null
     and password_epoch = u.password_epoch
   order by started_at desc
   limit 1;

  if s.id is not null then
    update public.app_sessions
       set last_seen_at = now(),
           device_model = coalesce(p_model, device_model),
           ip = coalesce(p_ip, ip)
     where id = s.id;
    update public.app_users set last_ip = p_ip, last_seen_at = now() where id = u.id;
    return jsonb_build_object('ok', true, 'session', s.id, 'name', u.full_name,
                              'is_admin', coalesce(u.is_admin, false));
  end if;

  -- otherwise a fresh session, ending anything older on this device
  update public.app_sessions
     set ended_at = now(), tunnel_up = false
   where user_id = u.id and device_id = p_device_id and ended_at is null;

  insert into public.app_sessions(user_id, device_id, device_model, ip, password_epoch)
  values (u.id, p_device_id, p_model, p_ip, u.password_epoch)
  returning id into s_id;

  update public.app_users
     set last_ip = p_ip, last_seen_at = now()
   where id = u.id;

  return jsonb_build_object('ok', true, 'session', s_id, 'name', u.full_name,
                            'is_admin', coalesce(u.is_admin, false));
end;
$$;

-- ---------- heartbeat (sent by the tunnel service, every 60 s while the tunnel is up) ----------
-- returns {ok:true, state:'online'}
--      or {ok:false, state:'blocked'|'deleted'|'revoked'|'relogin', message}
-- 'blocked' / 'deleted' / 'revoked' / 'relogin' are the app's instruction to tear the tunnel down.
drop function if exists public.app_heartbeat(uuid);

create or replace function public.app_heartbeat(p_session uuid, p_device_id text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare s public.app_sessions;
        u public.app_users;
begin
  select * into s from public.app_sessions where id = p_session;

  if s.id is null then
    -- The session is gone (ended, or cascaded away with a deleted account). The device
    -- handle still tells us which of those it was.
    if p_device_id is not null then
      select * into u from public.app_users where device_id = p_device_id limit 1;
      if u.id is null then
        return jsonb_build_object('ok', false, 'state', 'deleted');
      end if;
      if u.status <> 'active' then
        return jsonb_build_object('ok', false, 'state', 'blocked', 'message', coalesce(u.blocked_reason, ''));
      end if;
    end if;
    return jsonb_build_object('ok', false, 'state', 'relogin');
  end if;

  select * into u from public.app_users where id = s.user_id;

  if u.id is null then
    update public.app_sessions set ended_at = now(), tunnel_up = false where id = s.id;
    return jsonb_build_object('ok', false, 'state', 'deleted');
  end if;

  -- blocked outranks everything else: this is the switch that has to bite
  if u.status <> 'active' then
    update public.app_sessions set ended_at = now(), tunnel_up = false
     where id = s.id and ended_at is null;
    return jsonb_build_object('ok', false, 'state', 'blocked', 'message', coalesce(u.blocked_reason, ''));
  end if;

  if s.ended_at is not null then
    return jsonb_build_object('ok', false, 'state', 'relogin');
  end if;

  if s.password_epoch <> u.password_epoch then
    update public.app_sessions set ended_at = now(), tunnel_up = false where id = s.id;
    return jsonb_build_object('ok', false, 'state', 'revoked');
  end if;

  update public.app_sessions
     set last_seen_at = now(),
         tunnel_up = true,
         tunnel_since = coalesce(tunnel_since, now())
   where id = s.id;

  update public.app_users set last_seen_at = now() where id = u.id;

  return jsonb_build_object('ok', true, 'state', 'online');
end;
$$;

-- ---------- tunnel stopped (the app calls this when the user disconnects) ----------
create or replace function public.app_tunnel_stop(p_session uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.app_sessions
     set tunnel_up = false, tunnel_since = null
   where id = p_session and ended_at is null;
  return found;
end;
$$;

-- ---------- logout ----------
create or replace function public.app_logout(p_session uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.app_sessions set ended_at = now(), tunnel_up = false
   where id = p_session and ended_at is null;
  return found;
end;
$$;

-- ---------- administrator controls ----------
-- Block: the next heartbeat tears the tunnel down and the app shows the block screen.
create or replace function public.block_user(p_name text, p_reason text default null)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare n integer;
begin
  update public.app_users
     set status = 'blocked', blocked_reason = p_reason, blocked_at = now()
   where full_name = p_name;
  get diagnostics n = row_count;

  update public.app_sessions s
     set ended_at = now(), tunnel_up = false
    from public.app_users u
   where u.id = s.user_id and u.full_name = p_name and s.ended_at is null;

  return n;
end;
$$;

create or replace function public.unblock_user(p_name text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare n integer;
begin
  update public.app_users
     set status = 'active', blocked_reason = null, blocked_at = null
   where full_name = p_name;
  get diagnostics n = row_count;
  return n;
end;
$$;

-- Revoke: replaces the password with an unguessable one. The epoch bump ends every live
-- session, and nobody can sign in until you set a new password with set_user_password.
create or replace function public.revoke_user_password(p_name text)
returns integer
language plpgsql
security definer
set search_path = public, extensions
as $$
declare n integer;
begin
  update public.app_users
     set password_hash = crypt(encode(gen_random_bytes(24), 'hex'), gen_salt('bf'))
   where full_name = p_name;
  get diagnostics n = row_count;

  update public.app_sessions s
     set ended_at = now(), tunnel_up = false
    from public.app_users u
   where u.id = s.user_id and u.full_name = p_name and s.ended_at is null;

  return n;
end;
$$;

create or replace function public.delete_user(p_name text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare n integer;
begin
  delete from public.app_users where full_name = p_name;
  get diagnostics n = row_count;
  return n;
end;
$$;

-- ---------- in-app administrator dashboard ----------
-- Every one of these is authorized by the CALLER'S SESSION, never by a flag the app sends.
-- app_admin_caller() maps a session id to its user and returns that row only when the user is
-- active, is an administrator, and the session still matches the current password epoch. A
-- patched client that shows the dashboard still cannot call anything: the check runs here.
create or replace function public.app_admin_caller(p_session uuid)
returns public.app_users
language plpgsql
security definer
set search_path = public
as $$
declare a public.app_users;
        s public.app_sessions;
begin
  if p_session is null then
    return null;
  end if;

  select * into s from public.app_sessions
   where id = p_session and ended_at is null;
  if s.id is null then
    return null;
  end if;

  select * into a from public.app_users where id = s.user_id;
  if a.id is null then
    return null;
  end if;
  if a.status <> 'active' or not coalesce(a.is_admin, false) then
    return null;
  end if;
  if s.password_epoch <> a.password_epoch then
    return null;
  end if;

  return a;
end;
$$;

-- Does this session belong to an administrator? The app asks once after login so it can show
-- or hide the entry point; hiding it is convenience, the enforcement is in every call below.
create or replace function public.app_admin_ping(p_session uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare me public.app_users;
begin
  me := public.app_admin_caller(p_session);
  if me.id is null then
    return jsonb_build_object('ok', false, 'reason', 'not_admin');
  end if;
  return jsonb_build_object('ok', true, 'is_admin', true, 'name', me.full_name);
end;
$$;

-- Who is online right now, and every user with the state the dashboard shows.
create or replace function public.app_admin_overview(p_session uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare me public.app_users;
begin
  me := public.app_admin_caller(p_session);
  if me.id is null then
    return jsonb_build_object('ok', false, 'reason', 'not_admin');
  end if;

  return jsonb_build_object(
    'ok', true,
    'me', me.id,
    'users', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', u.id,
               'name', u.full_name,
               'status', u.status,
               'is_admin', coalesce(u.is_admin, false),
               'device_model', u.device_model,
               'last_seen_at', u.last_seen_at,
               'bound_at', u.bound_at,
               'online', exists (
                 select 1 from public.app_sessions s
                  where s.user_id = u.id and s.ended_at is null and s.tunnel_up
                    and s.last_seen_at > now() - interval '2 minutes'),
               'idle_seconds', (
                 select extract(epoch from (now() - max(s.last_seen_at)))::int
                   from public.app_sessions s where s.user_id = u.id)
             ) order by u.full_name)
        from public.app_users u), '[]'::jsonb),
    'online', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', u.id,
               'name', u.full_name,
               'device_model', s.device_model,
               'last_seen_at', s.last_seen_at,
               'idle_seconds', extract(epoch from (now() - s.last_seen_at))::int
             ) order by s.last_seen_at desc)
        from public.app_sessions s
        join public.app_users u on u.id = s.user_id
       where s.ended_at is null and s.tunnel_up
         and s.last_seen_at > now() - interval '2 minutes'), '[]'::jsonb)
  );
end;
$$;

create or replace function public.app_admin_add_user(
  p_session uuid, p_name text, p_password text
) returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare me public.app_users;
        v_id uuid;
begin
  me := public.app_admin_caller(p_session);
  if me.id is null then
    return jsonb_build_object('ok', false, 'reason', 'not_admin');
  end if;
  if coalesce(trim(p_name), '') = '' or coalesce(p_password, '') = '' then
    return jsonb_build_object('ok', false, 'reason', 'invalid');
  end if;
  if exists (select 1 from public.app_users where full_name = trim(p_name)) then
    return jsonb_build_object('ok', false, 'reason', 'exists');
  end if;

  insert into public.app_users(full_name, password_hash)
  values (trim(p_name), crypt(p_password, gen_salt('bf')))
  returning id into v_id;

  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;

create or replace function public.app_admin_set_password(
  p_session uuid, p_user_id uuid, p_password text
) returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare me public.app_users;
        n integer;
begin
  me := public.app_admin_caller(p_session);
  if me.id is null then
    return jsonb_build_object('ok', false, 'reason', 'not_admin');
  end if;
  if coalesce(p_password, '') = '' then
    return jsonb_build_object('ok', false, 'reason', 'invalid');
  end if;

  -- The password trigger bumps password_epoch, so the target's live tunnel ends on its next beat.
  update public.app_users
     set password_hash = crypt(p_password, gen_salt('bf'))
   where id = p_user_id;
  get diagnostics n = row_count;
  if n = 0 then
    return jsonb_build_object('ok', false, 'reason', 'missing');
  end if;

  update public.app_sessions set ended_at = now(), tunnel_up = false
   where user_id = p_user_id and ended_at is null;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.app_admin_revoke_password(
  p_session uuid, p_user_id uuid
) returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare me public.app_users;
        n integer;
begin
  me := public.app_admin_caller(p_session);
  if me.id is null then
    return jsonb_build_object('ok', false, 'reason', 'not_admin');
  end if;

  update public.app_users
     set password_hash = crypt(encode(gen_random_bytes(24), 'hex'), gen_salt('bf'))
   where id = p_user_id;
  get diagnostics n = row_count;
  if n = 0 then
    return jsonb_build_object('ok', false, 'reason', 'missing');
  end if;

  update public.app_sessions set ended_at = now(), tunnel_up = false
   where user_id = p_user_id and ended_at is null;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.app_admin_block(
  p_session uuid, p_user_id uuid, p_reason text default null
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare me public.app_users;
        n integer;
begin
  me := public.app_admin_caller(p_session);
  if me.id is null then
    return jsonb_build_object('ok', false, 'reason', 'not_admin');
  end if;
  if p_user_id = me.id then
    return jsonb_build_object('ok', false, 'reason', 'self');
  end if;

  update public.app_users
     set status = 'blocked', blocked_reason = p_reason, blocked_at = now()
   where id = p_user_id;
  get diagnostics n = row_count;
  if n = 0 then
    return jsonb_build_object('ok', false, 'reason', 'missing');
  end if;

  update public.app_sessions set ended_at = now(), tunnel_up = false
   where user_id = p_user_id and ended_at is null;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.app_admin_unblock(
  p_session uuid, p_user_id uuid
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare me public.app_users;
        n integer;
begin
  me := public.app_admin_caller(p_session);
  if me.id is null then
    return jsonb_build_object('ok', false, 'reason', 'not_admin');
  end if;

  update public.app_users
     set status = 'active', blocked_reason = null, blocked_at = null
   where id = p_user_id;
  get diagnostics n = row_count;
  if n = 0 then
    return jsonb_build_object('ok', false, 'reason', 'missing');
  end if;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.app_admin_delete(
  p_session uuid, p_user_id uuid
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare me public.app_users;
        n integer;
begin
  me := public.app_admin_caller(p_session);
  if me.id is null then
    return jsonb_build_object('ok', false, 'reason', 'not_admin');
  end if;
  if p_user_id = me.id then
    return jsonb_build_object('ok', false, 'reason', 'self');
  end if;

  delete from public.app_users where id = p_user_id;
  get diagnostics n = row_count;
  if n = 0 then
    return jsonb_build_object('ok', false, 'reason', 'missing');
  end if;

  return jsonb_build_object('ok', true);
end;
$$;

-- End the live sessions but keep the account. The device's next heartbeat answers 'relogin',
-- so its tunnel comes down within about a minute.
create or replace function public.app_admin_kick(
  p_session uuid, p_user_id uuid
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare me public.app_users;
begin
  me := public.app_admin_caller(p_session);
  if me.id is null then
    return jsonb_build_object('ok', false, 'reason', 'not_admin');
  end if;

  update public.app_sessions set ended_at = now(), tunnel_up = false
   where user_id = p_user_id and ended_at is null;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.app_admin_set_admin(
  p_session uuid, p_user_id uuid, p_is_admin boolean
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare me public.app_users;
        n integer;
begin
  me := public.app_admin_caller(p_session);
  if me.id is null then
    return jsonb_build_object('ok', false, 'reason', 'not_admin');
  end if;
  if p_user_id = me.id and not p_is_admin then
    return jsonb_build_object('ok', false, 'reason', 'self');
  end if;

  update public.app_users set is_admin = p_is_admin where id = p_user_id;
  get diagnostics n = row_count;
  if n = 0 then
    return jsonb_build_object('ok', false, 'reason', 'missing');
  end if;

  return jsonb_build_object('ok', true);
end;
$$;

-- ---------- who is online right now ----------
-- Online = signed in with the password AND the tunnel is up AND a heartbeat landed in the
-- last two minutes. A phone in the background with the VPN running is online; a phone with
-- the VPN stopped is not, even while the app is open.
drop view if exists public.online_now;

create view public.online_now as
select u.full_name, u.device_model, u.last_ip, s.started_at, s.last_seen_at,
       now() - s.last_seen_at as idle, s.tunnel_since, s.device_id
  from public.app_sessions s
  join public.app_users u on u.id = s.user_id
 where s.ended_at is null
   and s.tunnel_up
   and s.last_seen_at > now() - interval '2 minutes';

-- ---------- lock the tables down ----------
-- Only the four app functions are callable from the app, and only with the anon key.
alter table public.app_users    enable row level security;
alter table public.app_sessions enable row level security;

revoke all on public.app_users    from anon, authenticated;
revoke all on public.app_sessions from anon, authenticated;
revoke all on public.online_now   from anon, authenticated;

-- Administrator functions must never be reachable with the app's public key. Postgres grants
-- EXECUTE on a new function to PUBLIC by default, which would have published add_user and
-- set_user_password to anyone holding the anon key that ships inside the APK.
revoke execute on function public.add_user(text, text)             from public;
revoke execute on function public.set_user_password(text, text)    from public;
revoke execute on function public.block_user(text, text)           from public;
revoke execute on function public.unblock_user(text)               from public;
revoke execute on function public.revoke_user_password(text)       from public;
revoke execute on function public.delete_user(text)                from public;
revoke execute on function public.app_users_password_epoch()       from public;
revoke execute on function public.app_admin_caller(uuid)           from public;

revoke execute on function public.app_login(text, text, text, text) from public;
revoke execute on function public.app_heartbeat(uuid, text)         from public;
revoke execute on function public.app_tunnel_stop(uuid)             from public;
revoke execute on function public.app_logout(uuid)                  from public;

grant execute on function public.app_login(text, text, text, text) to anon;
grant execute on function public.app_heartbeat(uuid, text)         to anon;
grant execute on function public.app_tunnel_stop(uuid)             to anon;
grant execute on function public.app_logout(uuid)                  to anon;

-- The dashboard functions are callable with the anon key on purpose: the app has no other key.
-- Each one authorizes the caller from its session before doing anything.
revoke execute on function public.app_admin_ping(uuid)                       from public;
revoke execute on function public.app_admin_overview(uuid)                   from public;
revoke execute on function public.app_admin_add_user(uuid, text, text)       from public;
revoke execute on function public.app_admin_set_password(uuid, uuid, text)   from public;
revoke execute on function public.app_admin_revoke_password(uuid, uuid)      from public;
revoke execute on function public.app_admin_block(uuid, uuid, text)          from public;
revoke execute on function public.app_admin_unblock(uuid, uuid)              from public;
revoke execute on function public.app_admin_delete(uuid, uuid)               from public;
revoke execute on function public.app_admin_kick(uuid, uuid)                 from public;
revoke execute on function public.app_admin_set_admin(uuid, uuid, boolean)   from public;

grant execute on function public.app_admin_ping(uuid)                       to anon;
grant execute on function public.app_admin_overview(uuid)                   to anon;
grant execute on function public.app_admin_add_user(uuid, text, text)       to anon;
grant execute on function public.app_admin_set_password(uuid, uuid, text)   to anon;
grant execute on function public.app_admin_revoke_password(uuid, uuid)      to anon;
grant execute on function public.app_admin_block(uuid, uuid, text)          to anon;
grant execute on function public.app_admin_unblock(uuid, uuid)              to anon;
grant execute on function public.app_admin_delete(uuid, uuid)               to anon;
grant execute on function public.app_admin_kick(uuid, uuid)                 to anon;
grant execute on function public.app_admin_set_admin(uuid, uuid, boolean)   to anon;

-- ---------- the administrator ----------
-- The first administrator. Change the name here if the account is named differently; the
-- second statement is the safety net so a project can never end up with no administrator at all.
update public.app_users set is_admin = true where full_name = 'محمد يوسف علي';

update public.app_users set is_admin = true
 where id = (select id from public.app_users order by created_at asc limit 1)
   and not exists (select 1 from public.app_users where is_admin);

-- ============================================================
-- How to use it (run these in the SQL Editor, which is the only place the
-- administrator functions are callable)
-- 1) Add a person:      select add_user('محمد أحمد', 'Pass-1234');
-- 2) Change a password: select set_user_password('محمد أحمد', 'NewPass-99');
-- 3) Revoke a password: select revoke_user_password('محمد أحمد');
-- 4) Block someone:     select block_user('محمد أحمد', 'انتهت الاشتراك');
-- 5) Unblock:           select unblock_user('محمد أحمد');
-- 6) Delete an account: select delete_user('محمد أحمد');
-- 7) Unbind a device (they get a new phone):
--    update app_users set device_id=null, device_model=null, bound_at=null where full_name='...';
-- 8) See who is online: select * from online_now;
-- 9) Full history:      select * from app_users; select * from app_sessions order by started_at desc;
-- 10) Give someone the in-app dashboard:
--     update app_users set is_admin = true where full_name = '...';
--
-- Block, revoke and delete take effect on the app's next heartbeat, i.e. within about a
-- minute, and the app tears the tunnel down when it reads that answer.
-- ============================================================
