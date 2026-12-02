-- REVIEW-ONLY SCHEDULER CONFIGURATION.
-- This file is intentionally not included in the migration directory and must
-- not be executed until enrollment operations are approved.
--
-- Run once, as a trusted database role, after verifying the migration, RLS,
-- local concurrency tests, and the closed enrollment state:

select cron.schedule(
  'founding-membership-worker',
  '*/5 * * * *',
  $$select public.run_founding_membership_worker();$$
);

-- The wrapper returns immediately before enrollment opens and after all
-- eligible pending work is resolved. It also continues to process eligible
-- verification events recorded before enrollment closure.
