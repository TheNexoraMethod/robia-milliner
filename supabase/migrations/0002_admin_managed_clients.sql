-- ════════════════════════════════════════════════════════════════════════════
-- 0002 — Admin-managed clients
-- Run AFTER 0001, once, in Supabase → SQL Editor.
-- ════════════════════════════════════════════════════════════════════════════

-- How the place was paid for, plus a private note only Robia can see.
alter table public.enrollments
  add column source text not null default 'stripe'
    check (source in ('stripe', 'manual', 'complimentary')),
  add column admin_note text;

-- Students can read their own enrolment rows, but NOT the private note
-- or Stripe internals: grant only the columns the student area needs.
revoke select on public.enrollments from anon, authenticated;
grant select (id, user_id, season_id, status, paid_at, created_at, updated_at)
  on public.enrollments to authenticated;

-- Enrolled students can always see their own season, even if it's not public.
drop policy "seasons: read published" on public.seasons;
create policy "seasons: read published or enrolled"
  on public.seasons for select to anon, authenticated
  using (status <> 'draft' or public.is_admin() or public.has_season_access(id));

-- has_season_access is used by a policy that anon can hit; it simply returns
-- false for visitors who aren't logged in.
grant execute on function public.has_season_access(uuid) to anon;
