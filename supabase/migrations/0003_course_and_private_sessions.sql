-- ════════════════════════════════════════════════════════════════════════════
-- 0003 — Always-open course + private 1:1 session booking
-- Run AFTER 0001 and 0002, once, in Supabase → SQL Editor.
--
-- Note: the database still calls a course a "season" internally (table
-- public.seasons). The website and admin area call it a "course".
-- ════════════════════════════════════════════════════════════════════════════

-- ─── Course: capacity becomes optional (null = unlimited) ───────────────────
alter table public.seasons alter column capacity drop not null;
alter table public.seasons alter column capacity drop default;
alter table public.seasons drop constraint if exists seasons_capacity_check;
alter table public.seasons add constraint seasons_capacity_check check (capacity is null or capacity > 0);

-- Turn the starter "Spring 2027" row into the always-open course.
update public.seasons
set name = 'Two-Phase Online Dance Course',
    slug = 'online-course',
    capacity = null
where slug = 'spring-2027';

-- ─── Availability: times Robia is free ──────────────────────────────────────
create table public.availability_slots (
  id                uuid primary key default gen_random_uuid(),
  starts_at         timestamptz not null,
  duration_minutes  integer not null default 60 check (duration_minutes between 15 and 240),
  created_at        timestamptz not null default now(),
  unique (starts_at)
);

create index availability_slots_starts_idx on public.availability_slots (starts_at);

-- ─── Purchases: what someone has paid for (gives them credits) ──────────────
create table public.session_purchases (
  id                          uuid primary key default gen_random_uuid(),
  user_id                     uuid not null references public.profiles (id) on delete cascade,
  package                     text not null,                        -- 'consultation' | 'single' | 'bundle_4'
  credit_kind                 text not null check (credit_kind in ('consultation', 'session')),
  credits_total               integer not null check (credits_total > 0),
  status                      text not null default 'paid' check (status in ('paid', 'refunded')),
  source                      text not null default 'stripe' check (source in ('stripe', 'manual', 'complimentary')),
  amount_cents                integer,
  currency                    text,
  stripe_checkout_session_id  text unique,
  stripe_payment_intent_id    text unique,
  created_at                  timestamptz not null default now()
);

create index session_purchases_user_idx on public.session_purchases (user_id);

-- ─── Bookings: a credit used on a slot ──────────────────────────────────────
create table public.bookings (
  id            uuid primary key default gen_random_uuid(),
  slot_id       uuid not null references public.availability_slots (id) on delete restrict,
  purchase_id   uuid not null references public.session_purchases (id) on delete cascade,
  user_id       uuid not null references public.profiles (id) on delete cascade,
  kind          text not null check (kind in ('consultation', 'session')),
  status        text not null default 'booked' check (status in ('booked', 'completed', 'cancelled')),
  meeting_link  text,
  student_note  text,
  cancelled_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- A slot can only ever have one active booking (prevents double-booking).
create unique index bookings_one_active_per_slot
  on public.bookings (slot_id) where status <> 'cancelled';
create index bookings_user_idx on public.bookings (user_id);
create index bookings_purchase_idx on public.bookings (purchase_id);

create trigger bookings_updated_at
  before update on public.bookings
  for each row execute function public.set_updated_at();

-- ─── Functions ──────────────────────────────────────────────────────────────

-- Open, bookable slots in a date range (public: shows times, never who booked).
create or replace function public.open_slots(p_from timestamptz, p_to timestamptz)
returns table (id uuid, starts_at timestamptz, duration_minutes integer)
language sql
stable
security definer
set search_path = ''
as $$
  select s.id, s.starts_at, s.duration_minutes
  from public.availability_slots s
  where s.starts_at >= greatest(p_from, now() + interval '12 hours')
    and s.starts_at < p_to
    and not exists (
      select 1 from public.bookings b
      where b.slot_id = s.id and b.status <> 'cancelled'
    )
  order by s.starts_at;
$$;

-- Credits remaining for the current user, per kind.
create or replace function public.my_session_credits()
returns table (credit_kind text, remaining integer)
language sql
stable
security definer
set search_path = ''
as $$
  select p.credit_kind,
         sum(p.credits_total - (
           select count(*) from public.bookings b
           where b.purchase_id = p.id and b.status <> 'cancelled'
         ))::integer
  from public.session_purchases p
  where p.user_id = (select auth.uid()) and p.status = 'paid'
  group by p.credit_kind;
$$;

-- Book a slot using one of the current user's credits. All checks happen
-- here, inside one transaction, so two people can't grab the same slot.
create or replace function public.book_session(p_slot_id uuid, p_kind text, p_note text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user     uuid := auth.uid();
  v_slot     public.availability_slots%rowtype;
  v_minutes  integer;
  v_purchase uuid;
  v_booking  uuid;
begin
  if v_user is null then raise exception 'not_authenticated'; end if;
  if p_kind not in ('consultation', 'session') then raise exception 'invalid_kind'; end if;
  v_minutes := case p_kind when 'consultation' then 30 else 60 end;

  select * into v_slot from public.availability_slots where id = p_slot_id for update;
  if not found then raise exception 'slot_not_found'; end if;
  if v_slot.starts_at < now() + interval '12 hours' then raise exception 'too_soon'; end if;
  if v_slot.duration_minutes < v_minutes then raise exception 'slot_too_short'; end if;
  if exists (select 1 from public.bookings where slot_id = p_slot_id and status <> 'cancelled') then
    raise exception 'slot_taken';
  end if;

  select p.id into v_purchase
  from public.session_purchases p
  where p.user_id = v_user
    and p.credit_kind = p_kind
    and p.status = 'paid'
    and p.credits_total > (
      select count(*) from public.bookings b
      where b.purchase_id = p.id and b.status <> 'cancelled'
    )
  order by p.created_at
  limit 1
  for update;
  if v_purchase is null then raise exception 'no_credits'; end if;

  insert into public.bookings (slot_id, purchase_id, user_id, kind, student_note)
  values (p_slot_id, v_purchase, v_user, p_kind, nullif(left(trim(p_note), 500), ''))
  returning id into v_booking;

  return v_booking;
end;
$$;

-- Cancel your own booking (24h+ before it starts). The credit is returned.
create or replace function public.cancel_my_booking(p_booking_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_starts timestamptz;
begin
  select s.starts_at into v_starts
  from public.bookings b
  join public.availability_slots s on s.id = b.slot_id
  where b.id = p_booking_id and b.user_id = (select auth.uid()) and b.status = 'booked'
  for update of b;

  if v_starts is null then raise exception 'booking_not_found'; end if;
  if v_starts < now() + interval '24 hours' then raise exception 'too_late_to_cancel'; end if;

  update public.bookings
  set status = 'cancelled', cancelled_at = now()
  where id = p_booking_id;
end;
$$;

revoke execute on function public.book_session(uuid, text, text) from public, anon;
revoke execute on function public.cancel_my_booking(uuid) from public, anon;
revoke execute on function public.my_session_credits() from public, anon;
grant execute on function public.book_session(uuid, text, text) to authenticated;
grant execute on function public.cancel_my_booking(uuid) to authenticated;
grant execute on function public.my_session_credits() to authenticated;
grant execute on function public.open_slots(timestamptz, timestamptz) to anon, authenticated;

-- ─── Row Level Security ─────────────────────────────────────────────────────
alter table public.availability_slots enable row level security;
alter table public.session_purchases  enable row level security;
alter table public.bookings           enable row level security;

-- Slots: read via open_slots() only (admins can read the table directly).
create policy "slots: admin read" on public.availability_slots
  for select to authenticated using (public.is_admin());

-- Purchases & bookings: read your own. All writes go through the functions
-- above or the server (service role).
create policy "purchases: read own or admin" on public.session_purchases
  for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());

create policy "bookings: read own or admin" on public.bookings
  for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());

revoke all on public.availability_slots, public.session_purchases, public.bookings from anon;
revoke insert, update, delete on public.availability_slots, public.session_purchases, public.bookings from authenticated;

-- Students can see the time of their own booked slots.
create policy "slots: read own booked" on public.availability_slots
  for select to authenticated using (
    exists (
      select 1 from public.bookings b
      where b.slot_id = availability_slots.id and b.user_id = (select auth.uid())
    )
  );
