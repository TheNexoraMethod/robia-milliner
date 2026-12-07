-- ════════════════════════════════════════════════════════════════════════════
-- 0004 — Student feedback
-- Run AFTER 0001–0003, once, in Supabase → SQL Editor.
-- ════════════════════════════════════════════════════════════════════════════

create table public.feedback (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.profiles (id) on delete cascade,
  rating           smallint not null check (rating between 1 and 5),
  moved_you        text check (char_length(moved_you) <= 2000),
  could_be_better  text check (char_length(could_be_better) <= 2000),
  can_share        boolean not null default false,   -- OK to use as a testimonial (first name only)
  created_at       timestamptz not null default now()
);

create index feedback_created_idx on public.feedback (created_at desc);

alter table public.feedback enable row level security;

-- Students can send feedback as themselves and read their own; admins read all.
create policy "feedback: insert own"
  on public.feedback for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "feedback: read own or admin"
  on public.feedback for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

revoke all on public.feedback from anon;
revoke update, delete on public.feedback from authenticated;
