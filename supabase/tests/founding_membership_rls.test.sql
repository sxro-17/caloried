-- Read-only membership security checks. Run in an isolated Supabase test database:
--   supabase test db

begin;

select plan(41);

select is(
  (select relrowsecurity from pg_catalog.pg_class where oid = 'public.founding_program_config'::regclass),
  true,
  'RLS is enabled on founding_program_config'
);
select is(
  (select relrowsecurity from pg_catalog.pg_class where oid = 'public.founding_verification_events'::regclass),
  true,
  'RLS is enabled on founding_verification_events'
);
select is(
  (select relrowsecurity from pg_catalog.pg_class where oid = 'public.founding_slot_allocations'::regclass),
  true,
  'RLS is enabled on founding_slot_allocations'
);
select is(
  (select relrowsecurity from pg_catalog.pg_class where oid = 'public.founding_entitlements'::regclass),
  true,
  'RLS is enabled on founding_entitlements'
);
select is(
  (select relrowsecurity from pg_catalog.pg_class where oid = 'public.founding_exclusions'::regclass),
  true,
  'RLS is enabled on founding_exclusions'
);

select is((select enrollment_open from public.founding_program_config where program_key = 'founding_100'), false, 'Enrollment is closed by default');
select is((select max_slots from public.founding_program_config where program_key = 'founding_100'), 100::smallint, 'Maximum founding slots is 100');
select is((select count(*)::integer from public.founding_slot_allocations), 100, 'Exactly 100 slots exist');
select is((select count(*)::integer from public.founding_slot_allocations where verification_event_id is null), 100, 'All slots start unallocated');

select is(has_table_privilege('anon', 'public.founding_entitlements', 'SELECT'), false, 'PUBLIC and anonymous users cannot read entitlements');
select is(has_table_privilege('anon', 'public.founding_entitlements', 'SELECT'), false, 'Anonymous users cannot read entitlements');
select is(has_table_privilege('authenticated', 'public.founding_entitlements', 'SELECT'), true, 'Authenticated users may read entitlements');
select is(has_table_privilege('authenticated', 'public.founding_entitlements', 'INSERT'), false, 'Authenticated users cannot insert entitlements');
select is(has_table_privilege('authenticated', 'public.founding_entitlements', 'UPDATE'), false, 'Authenticated users cannot update entitlements');
select is(has_table_privilege('authenticated', 'public.founding_entitlements', 'DELETE'), false, 'Authenticated users cannot delete entitlements');

select is(has_table_privilege('authenticated', 'public.founding_program_config', 'SELECT'), false, 'Authenticated users cannot read program configuration');
select is(has_table_privilege('authenticated', 'public.founding_verification_events', 'SELECT'), false, 'Authenticated users cannot read verification events');
select is(has_table_privilege('authenticated', 'public.founding_slot_allocations', 'SELECT'), false, 'Authenticated users cannot read slot allocations');
select is(has_table_privilege('authenticated', 'public.founding_exclusions', 'SELECT'), false, 'Authenticated users cannot read exclusions');

select is(has_function_privilege('anon', 'public.open_founding_enrollment()', 'EXECUTE'), false, 'PUBLIC and anonymous users cannot open enrollment');
select is(has_function_privilege('authenticated', 'public.open_founding_enrollment()', 'EXECUTE'), false, 'Authenticated users cannot open enrollment');
select is(has_function_privilege('service_role', 'public.open_founding_enrollment()', 'EXECUTE'), true, 'Service role can open enrollment');
select is(has_function_privilege('anon', 'public.close_founding_enrollment()', 'EXECUTE'), false, 'PUBLIC and anonymous users cannot close enrollment');
select is(has_function_privilege('authenticated', 'public.close_founding_enrollment()', 'EXECUTE'), false, 'Authenticated users cannot close enrollment');
select is(has_function_privilege('service_role', 'public.close_founding_enrollment()', 'EXECUTE'), true, 'Service role can close enrollment');
select is(has_function_privilege('anon', 'public.process_founding_verification_events(integer)', 'EXECUTE'), false, 'PUBLIC and anonymous users cannot process membership events');
select is(has_function_privilege('authenticated', 'public.process_founding_verification_events(integer)', 'EXECUTE'), false, 'Authenticated users cannot process membership events');
select is(has_function_privilege('service_role', 'public.process_founding_verification_events(integer)', 'EXECUTE'), true, 'Service role can process membership events');
select is(has_function_privilege('anon', 'public.run_founding_membership_worker()', 'EXECUTE'), false, 'Anonymous users cannot run membership worker');
select is(has_function_privilege('authenticated', 'public.run_founding_membership_worker()', 'EXECUTE'), false, 'Authenticated users cannot run membership worker');
select is(has_function_privilege('service_role', 'public.run_founding_membership_worker()', 'EXECUTE'), true, 'Service role can run membership worker');
select is(has_function_privilege('anon', 'public.get_founding_program_status()', 'EXECUTE'), true, 'Anonymous users may read aggregate status');
select is(has_function_privilege('anon', 'public.get_my_founding_membership_status()', 'EXECUTE'), false, 'Anonymous users cannot read personal membership status');
select is(has_function_privilege('authenticated', 'public.get_my_founding_membership_status()', 'EXECUTE'), true, 'Authenticated users may read only their personal membership status');
select is((select count(*)::integer from pg_catalog.pg_proc where oid = 'public.get_my_founding_membership_status()'::regprocedure and pronargs = 0), 1, 'Personal membership status has no client-supplied user id');
select is(has_function_privilege('service_role', 'public.get_my_founding_membership_status()', 'EXECUTE'), false, 'Personal membership status is not granted to service role by this migration');

-- The SQL fixture creates users with confirmed email timestamps by default.
-- Create a separate account and explicitly clear its confirmation fields in
-- this isolated transaction so the unresolved branch is deterministic without
-- trying to unconfirm an already-authenticated API user.
update public.founding_program_config
set enrollment_open = true,
    opened_at = pg_catalog.clock_timestamp(),
    closed_at = null
where program_key = 'founding_100';
select tests.create_supabase_user('membership-unverified@test.com');
update auth.users
set email_confirmed_at = null
where email = 'membership-unverified@test.com';
select is(
  (select email_confirmed_at from auth.users where email = 'membership-unverified@test.com'),
  null::timestamptz,
  'The unverified fixture has a null email_confirmed_at'
);
select tests.authenticate_as('membership-unverified@test.com');
select is(
  (select status from public.get_my_founding_membership_status()),
  'unresolved',
  'An authenticated unverified fixture returns unresolved status'
);
select is(
  (select reason from public.get_my_founding_membership_status()),
  'email_not_verified',
  'An authenticated unverified fixture reports email_not_verified'
);
select tests.clear_authentication();

select is(
  (select count(*)::integer from pg_catalog.pg_constraint where conname = 'founding_slot_consistency'),
  1,
  'Slot consistency constraint exists'
);
select is(
  (select count(*)::integer from pg_catalog.pg_constraint where conname = 'founding_verification_events_user_id_key'),
  1,
  'Verification events are unique per user'
);

select * from finish();
rollback;
