-- Secure per-user Founding 100 status read model.
-- This function does not change enrollment, allocation, slots, or entitlements.

create or replace function public.get_my_founding_membership_status()
returns table (status text, reason text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
  program public.founding_program_config%rowtype;
  caller_user auth.users%rowtype;
  event_row public.founding_verification_events%rowtype;
  allocated_count integer;
begin
  if caller_id is null then
    return query select 'unresolved'::text, 'unauthorized'::text;
    return;
  end if;

  select * into program
  from public.founding_program_config
  where program_key = 'founding_100';

  if not found then
    return query select 'unresolved'::text, 'program_unavailable'::text;
    return;
  end if;

  select * into caller_user
  from auth.users
  where id = caller_id;

  if not found then
    return query select 'unresolved'::text, 'account_unavailable'::text;
    return;
  end if;

  if exists (
    select 1 from public.founding_entitlements
    where user_id = caller_id
  ) then
    return query select 'confirmed'::text, 'allocated'::text;
    return;
  end if;

  if program.opened_at is null then
    return query select 'unresolved'::text, 'enrollment_not_opened'::text;
    return;
  end if;

  if caller_user.created_at <= program.opened_at
     or caller_user.email_confirmed_at is not null
        and caller_user.email_confirmed_at <= program.opened_at then
    return query select 'not_member'::text, 'before_open'::text;
    return;
  end if;

  if caller_user.email_confirmed_at is null then
    return query select 'unresolved'::text, 'email_not_verified'::text;
    return;
  end if;

  if program.closed_at is not null
     and caller_user.email_confirmed_at > program.closed_at then
    return query select 'not_member'::text, 'after_close'::text;
    return;
  end if;

  if exists (
    select 1 from public.founding_exclusions
    where user_id = caller_id
  ) then
    return query select 'not_member'::text, 'excluded'::text;
    return;
  end if;

  select * into event_row
  from public.founding_verification_events
  where user_id = caller_id;

  if found then
    if event_row.status = 'pending' then
      return query select 'pending'::text, 'awaiting_allocation'::text;
      return;
    end if;
    if event_row.status = 'skipped' then
      return query select 'not_member'::text,
        case event_row.status_reason
          when 'program_full' then 'program_full'
          when 'verified_after_close' then 'after_close'
          when 'excluded_account' then 'excluded'
          when 'not_eligible_at_open' then 'before_open'
          else 'not_eligible'
        end;
      return;
    end if;
    return query select 'unresolved'::text, 'allocation_incomplete'::text;
    return;
  end if;

  select count(*)::integer into allocated_count
  from public.founding_slot_allocations
  where verification_event_id is not null
    and slot_number <= program.max_slots;

  if allocated_count >= program.max_slots then
    return query select 'not_member'::text, 'program_full'::text;
    return;
  end if;

  -- The worker reconciles an eligible verified account if its trigger event
  -- has not yet been inserted, so this is authoritative pending state.
  return query select 'pending'::text, 'awaiting_allocation'::text;
end;
$$;

revoke all on function public.get_my_founding_membership_status() from public, anon, authenticated, service_role;
grant execute on function public.get_my_founding_membership_status() to authenticated;
