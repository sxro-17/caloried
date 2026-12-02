-- Calorie'd Founding 100 membership system.
-- Enrollment is intentionally closed by default in every environment.

create table if not exists public.founding_program_config (
  program_key text primary key,
  enrollment_open boolean not null default false,
  opened_at timestamptz,
  closed_at timestamptz,
  max_slots smallint not null default 100,
  processing_delay_seconds integer not null default 30,
  updated_at timestamptz not null default pg_catalog.now(),
  constraint founding_program_key_valid check (program_key = 'founding_100'),
  constraint founding_program_max_slots_valid check (max_slots between 1 and 100),
  constraint founding_program_delay_valid check (processing_delay_seconds between 0 and 3600),
  constraint founding_program_times_valid check (closed_at is null or opened_at is null or closed_at >= opened_at)
);

insert into public.founding_program_config (program_key)
values ('founding_100')
on conflict (program_key) do nothing;

create table if not exists public.founding_verification_events (
  event_id bigint generated always as identity primary key,
  user_id uuid unique references auth.users (id) on delete set null,
  registered_at timestamptz not null,
  verified_at timestamptz not null,
  status text not null default 'pending',
  status_reason text,
  attempts integer not null default 0,
  processed_at timestamptz,
  created_at timestamptz not null default pg_catalog.now(),
  constraint founding_verification_status_valid check (status in ('pending', 'allocated', 'skipped')),
  constraint founding_verification_attempts_valid check (attempts >= 0),
  constraint founding_verification_times_valid check (verified_at >= registered_at)
);

create index if not exists founding_verification_events_pending_order_idx
  on public.founding_verification_events (verified_at, event_id)
  where status = 'pending';

create table if not exists public.founding_slot_allocations (
  slot_number smallint primary key,
  user_id uuid references auth.users (id) on delete set null,
  verification_event_id bigint unique references public.founding_verification_events (event_id),
  allocated_at timestamptz,
  allocation_token text unique,
  constraint founding_slot_number_valid check (slot_number between 1 and 100),
  constraint founding_slot_consistency check (
    (verification_event_id is null and allocated_at is null and allocation_token is null)
    or
    (verification_event_id is not null and allocated_at is not null and allocation_token is not null)
  )
);

create unique index if not exists founding_slot_allocations_user_idx
  on public.founding_slot_allocations (user_id)
  where user_id is not null;

insert into public.founding_slot_allocations (slot_number)
select slot_number::smallint
from pg_catalog.generate_series(1, 100) as slots(slot_number)
on conflict (slot_number) do nothing;

create table if not exists public.founding_entitlements (
  user_id uuid primary key references auth.users (id) on delete cascade,
  entitlement_type text not null default 'founding_lifetime',
  verification_event_id bigint not null unique references public.founding_verification_events (event_id),
  granted_at timestamptz not null default pg_catalog.now(),
  constraint founding_entitlement_type_valid check (entitlement_type = 'founding_lifetime')
);

create table if not exists public.founding_exclusions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  reason text not null,
  created_by text not null,
  created_at timestamptz not null default pg_catalog.now()
);

alter table public.founding_program_config enable row level security;
alter table public.founding_verification_events enable row level security;
alter table public.founding_slot_allocations enable row level security;
alter table public.founding_entitlements enable row level security;
alter table public.founding_exclusions enable row level security;

revoke all on table public.founding_program_config from public, anon, authenticated;
revoke all on table public.founding_verification_events from public, anon, authenticated;
revoke all on table public.founding_slot_allocations from public, anon, authenticated;
revoke all on table public.founding_entitlements from public, anon, authenticated;
revoke all on table public.founding_exclusions from public, anon, authenticated;

grant select on table public.founding_entitlements to authenticated;

drop policy if exists founding_entitlements_select_own on public.founding_entitlements;
create policy founding_entitlements_select_own
on public.founding_entitlements
for select
to authenticated
using ((select auth.uid()) = user_id);

create or replace function public.record_founding_verification_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.email_confirmed_at is null and new.email_confirmed_at is not null then
    insert into public.founding_verification_events (user_id, registered_at, verified_at)
    values (new.id, new.created_at, new.email_confirmed_at)
    on conflict (user_id) do nothing;
  end if;

  return new;
exception when others then
  -- Email verification must not fail because the membership outbox is unavailable.
  raise warning 'Founding verification event enqueue failed for auth user %: %', new.id, sqlerrm;
  return new;
end;
$$;

revoke all on function public.record_founding_verification_event() from public, anon, authenticated;
grant execute on function public.record_founding_verification_event() to postgres, supabase_auth_admin;

drop trigger if exists on_auth_user_email_confirmed_founding on auth.users;
create trigger on_auth_user_email_confirmed_founding
after update of email_confirmed_at on auth.users
for each row
when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
execute function public.record_founding_verification_event();

create or replace function public.open_founding_enrollment()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.founding_program_config
  set enrollment_open = true,
      opened_at = pg_catalog.clock_timestamp(),
      closed_at = null,
      updated_at = pg_catalog.clock_timestamp()
  where program_key = 'founding_100'
    and opened_at is null
    and enrollment_open = false;

  if not found then
    raise exception 'Founding enrollment has already been opened or is unavailable';
  end if;
end;
$$;

create or replace function public.close_founding_enrollment()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.founding_program_config
  set enrollment_open = false,
      closed_at = pg_catalog.clock_timestamp(),
      updated_at = pg_catalog.clock_timestamp()
  where program_key = 'founding_100'
    and enrollment_open = true;

  if not found then
    raise exception 'Founding enrollment is not open';
  end if;
end;
$$;

revoke all on function public.open_founding_enrollment() from public, anon, authenticated;
revoke all on function public.close_founding_enrollment() from public, anon, authenticated;
grant execute on function public.open_founding_enrollment() to service_role;
grant execute on function public.close_founding_enrollment() to service_role;

create or replace function public.process_founding_verification_events(p_limit integer default 100)
returns table (processed_event_id bigint, outcome text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  program public.founding_program_config%rowtype;
  event_row public.founding_verification_events%rowtype;
  slot_row public.founding_slot_allocations%rowtype;
  existing_entitlement public.founding_entitlements%rowtype;
  now_utc timestamptz;
begin
  if p_limit is null or p_limit < 1 or p_limit > 1000 then
    raise exception 'Invalid founding event batch size';
  end if;

  -- One lock serializes all workers. SKIP LOCKED is intentionally avoided so
  -- concurrent workers cannot overtake the verification-order queue.
  select * into program
  from public.founding_program_config
  where program_key = 'founding_100'
  for update;

  if not found then
    raise exception 'Founding program configuration is missing';
  end if;

  -- Do not reconcile or process anything before the one-time opening event.
  if program.opened_at is null then
    return;
  end if;

  -- Reconciliation covers a rare trigger enqueue failure. It is idempotent
  -- because each user has at most one verification event.
  insert into public.founding_verification_events (user_id, registered_at, verified_at)
  select users.id, users.created_at, users.email_confirmed_at
  from auth.users as users
  where users.email_confirmed_at is not null
    and users.created_at > program.opened_at
    and users.email_confirmed_at > program.opened_at
    and (program.closed_at is null or users.email_confirmed_at <= program.closed_at)
    and not exists (
      select 1
      from public.founding_verification_events as events
      where events.user_id = users.id
    )
  on conflict (user_id) do nothing;

  now_utc := pg_catalog.clock_timestamp();

  for event_row in
    select events.*
    from public.founding_verification_events as events
    where events.status = 'pending'
      and events.verified_at <= now_utc - pg_catalog.make_interval(secs => program.processing_delay_seconds)
    order by events.verified_at, events.event_id
    limit p_limit
    for update
  loop
    update public.founding_verification_events
    set attempts = attempts + 1
    where event_id = event_row.event_id;

    if program.opened_at is null
       or event_row.registered_at <= program.opened_at
       or event_row.verified_at <= program.opened_at then
      update public.founding_verification_events
      set status = 'skipped', status_reason = 'not_eligible_at_open', processed_at = pg_catalog.clock_timestamp()
      where event_id = event_row.event_id;
      processed_event_id := event_row.event_id;
      outcome := 'skipped';
      return next;
      continue;
    end if;

    if program.closed_at is not null and event_row.verified_at > program.closed_at then
      update public.founding_verification_events
      set status = 'skipped', status_reason = 'verified_after_close', processed_at = pg_catalog.clock_timestamp()
      where event_id = event_row.event_id;
      processed_event_id := event_row.event_id;
      outcome := 'skipped';
      return next;
      continue;
    end if;

    if event_row.user_id is null then
      update public.founding_verification_events
      set status = 'skipped', status_reason = 'account_deleted', processed_at = pg_catalog.clock_timestamp()
      where event_id = event_row.event_id;
      processed_event_id := event_row.event_id;
      outcome := 'skipped';
      return next;
      continue;
    end if;

    if exists (select 1 from public.founding_exclusions where user_id = event_row.user_id) then
      update public.founding_verification_events
      set status = 'skipped', status_reason = 'excluded_account', processed_at = pg_catalog.clock_timestamp()
      where event_id = event_row.event_id;
      processed_event_id := event_row.event_id;
      outcome := 'skipped';
      return next;
      continue;
    end if;

    select * into existing_entitlement
    from public.founding_entitlements
    where user_id = event_row.user_id;

    if found then
      update public.founding_verification_events
      set status = 'allocated', status_reason = 'already_allocated', processed_at = pg_catalog.clock_timestamp()
      where event_id = event_row.event_id;
      processed_event_id := event_row.event_id;
      outcome := 'already_allocated';
      return next;
      continue;
    end if;

    select * into slot_row
    from public.founding_slot_allocations
    where verification_event_id is null
      and slot_number <= program.max_slots
    order by slot_number
    limit 1
    for update;

    if not found then
      update public.founding_verification_events
      set status = 'skipped', status_reason = 'program_full', processed_at = pg_catalog.clock_timestamp()
      where event_id = event_row.event_id;
      processed_event_id := event_row.event_id;
      outcome := 'full';
      return next;
      continue;
    end if;

    update public.founding_slot_allocations
    set user_id = event_row.user_id,
        verification_event_id = event_row.event_id,
        allocated_at = pg_catalog.clock_timestamp(),
        allocation_token = 'founding_100:' || event_row.event_id::text
    where slot_number = slot_row.slot_number;

    insert into public.founding_entitlements (user_id, verification_event_id)
    values (event_row.user_id, event_row.event_id);

    update public.founding_verification_events
    set status = 'allocated', status_reason = 'allocated', processed_at = pg_catalog.clock_timestamp()
    where event_id = event_row.event_id;

    processed_event_id := event_row.event_id;
    outcome := 'allocated';
    return next;
  end loop;
end;
$$;

revoke all on function public.process_founding_verification_events(integer) from public, anon, authenticated;
grant execute on function public.process_founding_verification_events(integer) to service_role;

create or replace function public.run_founding_membership_worker()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  program public.founding_program_config%rowtype;
  has_work boolean;
begin
  select * into program
  from public.founding_program_config
  where program_key = 'founding_100';

  if not found or program.opened_at is null then
    return;
  end if;

  select exists (
    select 1
    from public.founding_verification_events as events
    where events.status = 'pending'
      and events.user_id is not null
      and events.registered_at > program.opened_at
      and events.verified_at > program.opened_at
      and (program.closed_at is null or events.verified_at <= program.closed_at)
    union all
    select 1
    from auth.users as users
    where users.email_confirmed_at is not null
      and users.created_at > program.opened_at
      and users.email_confirmed_at > program.opened_at
      and (program.closed_at is null or users.email_confirmed_at <= program.closed_at)
      and not exists (
        select 1
        from public.founding_verification_events as events
        where events.user_id = users.id
      )
  ) into has_work;

  if has_work then
    perform public.process_founding_verification_events(100);
  end if;
end;
$$;

revoke all on function public.run_founding_membership_worker() from public, anon, authenticated;
grant execute on function public.run_founding_membership_worker() to service_role;

create or replace function public.get_founding_program_status()
returns table (enrollment_open boolean, remaining_slots integer)
language sql
security definer
set search_path = ''
as $$
  with program as (
    select enrollment_open, opened_at, closed_at, max_slots
    from public.founding_program_config
    where program_key = 'founding_100'
  ),
  allocated as (
    select count(*)::integer as total
    from public.founding_slot_allocations
    where verification_event_id is not null
  ),
  pending as (
    select count(*)::integer as total
    from public.founding_verification_events as events
    cross join program
    where events.status = 'pending'
      and events.user_id is not null
      and program.opened_at is not null
      and events.registered_at > program.opened_at
      and events.verified_at > program.opened_at
      and (program.closed_at is null or events.verified_at <= program.closed_at)
      and not exists (
        select 1 from public.founding_exclusions as exclusions
        where exclusions.user_id = events.user_id
      )
  )
  select program.enrollment_open,
    case when program.enrollment_open then greatest(0, program.max_slots - allocated.total - pending.total) else 0 end
  from program, allocated, pending;
$$;

revoke all on function public.get_founding_program_status() from public;
grant execute on function public.get_founding_program_status() to anon, authenticated;
