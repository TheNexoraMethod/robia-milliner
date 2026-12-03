-- ════════════════════════════════════════════════════════════════════════════
-- Robia Milliner — initial schema
-- Run once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- Safe to read top to bottom; every table has Row Level Security (RLS) on.
-- ════════════════════════════════════════════════════════════════════════════

-- ─── Types ──────────────────────────────────────────────────────────────────
create type public.user_role as enum ('student', 'admin');
create type public.season_status as enum ('draft', 'open', 'closed', 'archived');
create type public.enrollment_status as enum ('pending', 'paid', 'refunded', 'cancelled');

-- ─── Shared trigger: keep updated_at current ────────────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ─── Profiles (one per auth user) ───────────────────────────────────────────
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  full_name   text,
  role        public.user_role not null default 'student',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Create a profile automatically whenever someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep profile email in sync if a user changes their email.
create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();

-- Is the current user an admin? (security definer → no RLS recursion)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- ─── Seasons ────────────────────────────────────────────────────────────────
create table public.seasons (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique,
  name            text not null,                 -- e.g. "Spring 2027"
  theme           text,
  description     text,
  price_pence     integer not null check (price_pence >= 0),
  currency        text not null default 'gbp',
  capacity        integer not null default 10 check (capacity > 0),
  status          public.season_status not null default 'draft',
  starts_on       date,
  ends_on         date,
  access_ends_at  timestamptz,                   -- null = access never expires
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create trigger seasons_updated_at
  before update on public.seasons
  for each row execute function public.set_updated_at();

-- ─── Enrollments (a student's place in a season) ────────────────────────────
-- Only the server (service role, via the Stripe webhook in Stage 3) writes here.
create table public.enrollments (
  id                          uuid primary key default gen_random_uuid(),
  user_id                     uuid not null references public.profiles (id) on delete cascade,
  season_id                   uuid not null references public.seasons (id) on delete restrict,
  status                      public.enrollment_status not null default 'pending',
  amount_pence                integer,
  currency                    text,
  stripe_checkout_session_id  text unique,
  stripe_payment_intent_id    text unique,
  stripe_customer_id          text,
  paid_at                     timestamptz,
  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now(),
  unique (user_id, season_id)
);

create index enrollments_season_status_idx on public.enrollments (season_id, status);

create trigger enrollments_updated_at
  before update on public.enrollments
  for each row execute function public.set_updated_at();

-- Does the current user have a paid, unexpired place in this season?
create or replace function public.has_season_access(p_season_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.enrollments e
    join public.seasons s on s.id = e.season_id
    where e.user_id = (select auth.uid())
      and e.season_id = p_season_id
      and e.status = 'paid'
      and (s.access_ends_at is null or s.access_ends_at > now())
  );
$$;

-- How many places are taken? Public, so the pricing ticket can show it.
-- Returns only a number — never who enrolled.
create or replace function public.places_taken(p_season_id uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from public.enrollments
  where season_id = p_season_id and status = 'paid';
$$;

-- ─── Lessons (the protected course content) ─────────────────────────────────
create table public.lessons (
  id                uuid primary key default gen_random_uuid(),
  season_id         uuid not null references public.seasons (id) on delete cascade,
  phase             smallint not null check (phase between 1 and 3),
  position          smallint not null default 0,
  title             text not null,
  description       text,
  video_provider    text,          -- e.g. 'mux' (set up in Stage 4)
  video_id          text,          -- provider's playback/asset id
  duration_seconds  integer,
  is_published      boolean not null default false,
  available_from    timestamptz,   -- null = available as soon as published
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index lessons_season_order_idx on public.lessons (season_id, phase, position);

create trigger lessons_updated_at
  before update on public.lessons
  for each row execute function public.set_updated_at();

-- ─── Lesson progress ────────────────────────────────────────────────────────
create table public.lesson_progress (
  user_id                uuid not null references public.profiles (id) on delete cascade,
  lesson_id              uuid not null references public.lessons (id) on delete cascade,
  last_position_seconds  integer not null default 0 check (last_position_seconds >= 0),
  completed_at           timestamptz,
  updated_at             timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create trigger lesson_progress_updated_at
  before update on public.lesson_progress
  for each row execute function public.set_updated_at();

-- ════════════════════════════════════════════════════════════════════════════
-- Row Level Security
-- ════════════════════════════════════════════════════════════════════════════
alter table public.profiles        enable row level security;
alter table public.seasons         enable row level security;
alter table public.enrollments     enable row level security;
alter table public.lessons         enable row level security;
alter table public.lesson_progress enable row level security;

-- Profiles: you can see and edit your own; admins can see everyone.
create policy "profiles: read own or admin"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.is_admin());

create policy "profiles: update own"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Students may only change their name — never their role or email.
revoke update on public.profiles from anon, authenticated;
grant update (full_name) on public.profiles to authenticated;

-- Seasons: anyone can see non-draft seasons; only admins can change them.
create policy "seasons: read published"
  on public.seasons for select to anon, authenticated
  using (status <> 'draft' or public.is_admin());

create policy "seasons: admin write"
  on public.seasons for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Enrollments: read your own (admins read all). No client writes at all.
create policy "enrollments: read own or admin"
  on public.enrollments for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

revoke insert, update, delete on public.enrollments from anon, authenticated;

-- Lessons: only paid students of that season (and admins) can read them.
create policy "lessons: paid students or admin"
  on public.lessons for select to authenticated
  using (
    public.is_admin()
    or (
      is_published
      and (available_from is null or available_from <= now())
      and public.has_season_access(season_id)
    )
  );

create policy "lessons: admin write"
  on public.lessons for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

revoke all on public.lessons from anon;

-- Progress: your own rows only, and only for lessons you can access
-- (the subquery runs under the lessons policy above).
create policy "progress: read own"
  on public.lesson_progress for select to authenticated
  using (user_id = (select auth.uid()));

create policy "progress: insert own"
  on public.lesson_progress for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.lessons l where l.id = lesson_id)
  );

create policy "progress: update own"
  on public.lesson_progress for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

revoke all on public.lesson_progress from anon;

-- Function permissions
revoke execute on function public.has_season_access(uuid) from public, anon;
grant execute on function public.has_season_access(uuid) to authenticated;
grant execute on function public.places_taken(uuid) to anon, authenticated;
grant execute on function public.is_admin() to authenticated;

-- ════════════════════════════════════════════════════════════════════════════
-- Starter data: the current season (edit name/price/capacity as needed)
-- ════════════════════════════════════════════════════════════════════════════
insert into public.seasons (slug, name, price_pence, currency, capacity, status)
values ('spring-2027', 'Spring 2027', 20000, 'gbp', 10, 'open')
on conflict (slug) do nothing;
