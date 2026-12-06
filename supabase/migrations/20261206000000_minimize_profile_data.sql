-- Minimize profile data without changing the existing account ownership,
-- trigger, grant, or RLS protections.
--
-- This migration is intentionally not run against a hosted database in this
-- change. Dropping age, height_cm, and weight_kg permanently removes those
-- stored values and they cannot be recovered from the profiles table.

alter table public.profiles
  rename column full_name to display_name;

alter table public.profiles
  rename constraint profiles_full_name_not_blank to profiles_display_name_not_blank;

alter table public.profiles
  drop constraint profiles_age_valid,
  drop constraint profiles_height_valid,
  drop constraint profiles_weight_valid;

alter table public.profiles
  drop column age,
  drop column height_cm,
  drop column weight_kg;
