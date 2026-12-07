-- ════════════════════════════════════════════════════════════════════════════
-- 0005 — The course becomes four modules (+ a bundle of all four)
-- Run AFTER 0001–0004, once, in Supabase → SQL Editor.
--
-- Each module is one row in public.seasons (the table's old name). Buying a
-- module unlocks only that module. The bundle unlocks all open modules and
-- includes a 20-minute 1:1 consultation (a separate credit from the 30-minute
-- standalone consultation).
-- ════════════════════════════════════════════════════════════════════════════

-- ─── Modules: display order ─────────────────────────────────────────────────
alter table public.seasons add column if not exists position smallint not null default 0;

-- One bundle payment now creates several enrollments, so the Stripe ids can repeat.
alter table public.enrollments drop constraint if exists enrollments_stripe_checkout_session_id_key;
alter table public.enrollments drop constraint if exists enrollments_stripe_payment_intent_id_key;
create index if not exists enrollments_checkout_idx on public.enrollments (stripe_checkout_session_id);
create index if not exists enrollments_payment_intent_idx on public.enrollments (stripe_payment_intent_id);

-- Turn the existing course into Module 1 (keeps anyone already enrolled)…
update public.seasons
set name = 'Guided Improv',
    slug = 'guided-improv',
    description = 'Let the guided improv move you. Drop in, listen and let your body lead. No steps to get right, just you and the movement.',
    price_pence = 4000,
    currency = 'gbp',
    capacity = null,
    position = 1,
    status = 'open'
where slug in ('online-course', 'spring-2027');

-- …and add the other three.
insert into public.seasons (slug, name, description, price_pence, currency, capacity, status, position) values
  ('hip-hop-freestyle-tools', 'Hip Hop Freestyle Tools',
   'Tools to free up your hip hop freestyle. Find your groove, play with rhythm and texture, and trust what comes through.',
   4000, 'gbp', null, 'open', 2),
  ('beginner-intermediate-choreography', 'Beginner / Intermediate Choreography',
   'Pick up choreography at a pace that feels good. Build your memory, musicality and confidence, step by step.',
   3000, 'gbp', null, 'open', 3),
  ('advanced-choreography', 'Advanced Choreography',
   'Get deeper into choreography and the space in between Contemporary & Hip Hop. Detail, dynamics and full-out expression.',
   3000, 'gbp', null, 'open', 4)
on conflict (slug) do nothing;

-- ─── New credit kind: the bundle's 20-minute consultation ───────────────────
alter table public.session_purchases drop constraint if exists session_purchases_credit_kind_check;
alter table public.session_purchases add constraint session_purchases_credit_kind_check
  check (credit_kind in ('consultation', 'session', 'bundle_consultation'));

alter table public.bookings drop constraint if exists bookings_kind_check;
alter table public.bookings add constraint bookings_kind_check
  check (kind in ('consultation', 'session', 'bundle_consultation'));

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
  if p_kind not in ('consultation', 'session', 'bundle_consultation') then raise exception 'invalid_kind'; end if;
  v_minutes := case p_kind when 'session' then 60 when 'consultation' then 30 else 20 end;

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

revoke execute on function public.book_session(uuid, text, text) from public, anon;
grant execute on function public.book_session(uuid, text, text) to authenticated;
