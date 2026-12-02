-- Disposable local-test helpers only.
-- This file is applied by `supabase db reset` and is never a production migration.

create schema if not exists tests;

create or replace function tests.create_supabase_user(p_email text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  created_user_id uuid := extensions.gen_random_uuid();
  now_utc timestamptz := pg_catalog.clock_timestamp();
begin
  insert into auth.users (
    id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  )
  values (
    created_user_id, 'authenticated', 'authenticated', p_email,
    'local-test-password', now_utc,
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{}'::jsonb, now_utc, now_utc
  );
  return created_user_id;
end;
$$;

create or replace function tests.get_supabase_uid(p_email text)
returns uuid
language sql
security definer
set search_path = ''
as $$
  select id from auth.users where email = p_email limit 1;
$$;

create or replace function tests.authenticate_as_service_role()
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  -- These helpers are intentionally invoker-security: the SQL test session
  -- starts as postgres, and only that privileged session may switch roles.
  perform pg_catalog.set_config('request.jwt.claims', '{"role":"service_role"}', true);
  perform pg_catalog.set_config('request.jwt.claim.role', 'service_role', true);
  perform pg_catalog.set_config('role', 'service_role', true);
end;
$$;

create or replace function tests.authenticate_as(p_email text)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  authenticated_user_id uuid;
begin
  -- Keep the role-switching function invoker-secure. The privileged lookup is
  -- isolated in the SECURITY DEFINER helper above, so authenticated never
  -- receives direct access to auth.users.
  select tests.get_supabase_uid(p_email) into authenticated_user_id;
  if authenticated_user_id is null then
    raise exception 'No local test user exists for %', p_email;
  end if;
  perform pg_catalog.set_config(
    'request.jwt.claims',
    pg_catalog.jsonb_build_object('role', 'authenticated', 'sub', authenticated_user_id::text)::text,
    true
  );
  perform pg_catalog.set_config('request.jwt.claim.sub', authenticated_user_id::text, true);
  perform pg_catalog.set_config('request.jwt.claim.role', 'authenticated', true);
  perform pg_catalog.set_config('role', 'authenticated', true);
end;
$$;

create or replace function tests.clear_authentication()
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  perform pg_catalog.set_config('request.jwt.claims', '{}', true);
  perform pg_catalog.set_config('request.jwt.claim.sub', '', true);
  perform pg_catalog.set_config('request.jwt.claim.role', '', true);
  perform pg_catalog.set_config('role', 'postgres', true);
end;
$$;

revoke all on schema tests from public;
revoke all on all functions in schema tests from public, anon, authenticated;
grant usage on schema tests to postgres, service_role, authenticated;
grant execute on all functions in schema tests to postgres, service_role, authenticated;
