-- ============================================================
-- OpenRung access gate — Supabase schema
-- Run this ONCE in Supabase: SQL Editor -> New query -> paste -> Run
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

-- ---------- sessions ----------
create table if not exists public.app_sessions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.app_users(id) on delete cascade,
  device_id   text not null,
  device_model text,
  ip          text,
  started_at  timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  ended_at    timestamptz
);

create index if not exists app_sessions_user_idx on public.app_sessions(user_id, ended_at);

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

  -- one live session per user: refuse if another device is still active
  select count(*) into live
    from public.app_sessions
   where user_id = u.id
     and ended_at is null
     and last_seen_at > now() - interval '2 minutes'
     and device_id <> p_device_id;

  if live > 0 then
    return jsonb_build_object('ok', false, 'reason', 'already_online');
  end if;

  -- the same device can only hold one live session
  update public.app_sessions
     set ended_at = now()
   where user_id = u.id and ended_at is null and device_id = p_device_id;

  insert into public.app_sessions(user_id, device_id, device_model, ip)
  values (u.id, p_device_id, p_model, p_ip)
  returning id into s_id;

  update public.app_users
     set last_ip = p_ip, last_seen_at = now()
   where id = u.id;

  return jsonb_build_object('ok', true, 'session', s_id, 'name', u.full_name);
end;
$$;

-- ---------- heartbeat ----------
create or replace function public.app_heartbeat(p_session uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.app_sessions
     set last_seen_at = now()
   where id = p_session and ended_at is null;

  update public.app_users u
     set last_seen_at = now()
    from public.app_sessions s
   where s.id = p_session and s.user_id = u.id;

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
  update public.app_sessions set ended_at = now()
   where id = p_session and ended_at is null;
  return found;
end;
$$;

-- ---------- who is online right now ----------
create or replace view public.online_now as
select u.full_name, u.device_model, u.last_ip, s.started_at, s.last_seen_at,
       now() - s.last_seen_at as idle
  from public.app_sessions s
  join public.app_users u on u.id = s.user_id
 where s.ended_at is null
   and s.last_seen_at > now() - interval '2 minutes';

-- ---------- lock the tables down ----------
-- Only the functions above are callable from the app.
alter table public.app_users    enable row level security;
alter table public.app_sessions enable row level security;

revoke all on public.app_users    from anon, authenticated;
revoke all on public.app_sessions from anon, authenticated;

grant execute on function public.app_login(text, text, text, text) to anon;
grant execute on function public.app_heartbeat(uuid)               to anon;
grant execute on function public.app_logout(uuid)                  to anon;

-- ============================================================
-- How to use it
-- 1) Add a person:   select add_user('محمد أحمد', 'Pass-1234');
-- 2) Change a password: select set_user_password('محمد أحمد', 'NewPass-99');
-- 3) Block someone:  update app_users set status='blocked' where full_name='محمد أحمد';
-- 4) Unblock:        update app_users set status='active'  where full_name='محمد أحمد';
-- 5) Unbind a device (they get a new phone):
--    update app_users set device_id=null, device_model=null, bound_at=null where full_name='...';
-- 6) See who is online:  select * from online_now;
-- 7) Full history:       select * from app_users; select * from app_sessions order by started_at desc;
-- ============================================================
