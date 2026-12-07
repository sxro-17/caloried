-- Synchronize databases where the personal status RPC migration was already applied.
-- The status endpoint is intentionally available only to authenticated clients.

revoke all on function public.get_my_founding_membership_status() from public, anon, authenticated, service_role;
grant execute on function public.get_my_founding_membership_status() to authenticated;
