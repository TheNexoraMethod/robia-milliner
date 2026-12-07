# Robia Milliner — Online Dance Course

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 3.

## Getting started

Requires **Node.js 20 LTS or newer** (https://nodejs.org).

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Editing content

All copy, pricing and programme details live in [`lib/content.ts`](lib/content.ts).

| What | Where in `lib/content.ts` |
|---|---|
| Photos (hero / about) | `IMAGES.hero`, `IMAGES.about` (put files in `public/images/`) |
| Bundle price (all four modules) | `COURSE_BUNDLE.pricePence` / `priceLabel` |
| Module names, descriptions, prices | Admin → Modules & lessons (stored in the database) |
| Contact email / Instagram | `SITE_CONFIG` |
| Hero headline (one entry per line, `italic: true` for the accent line) | `HERO_CONTENT.headlineLines` |
| About bio, pull-quote, stats | `ABOUT_CONTENT` |
| Scrolling word ribbon | `MARQUEE_WORDS` |
| Phases, steps, pricing card, FAQ | `PHASES_CONTENT`, `HOW_IT_WORKS_CONTENT`, `PRICING_CONTENT`, `FAQ_CONTENT` |

Section headings automatically set their **last word** in italic.

## Design system

- Colours: `forest`, `wood`, `cream`, `stone` in `tailwind.config.ts`.
- Shared classes in `app/globals.css`: `.eyebrow`, `.btn-primary`, `.btn-forest`, `.btn-ghost-light`, `.btn-ghost-dark`, `.grain`.
- UI primitives in `components/ui/`: `Reveal` (scroll animation), `ArchPortrait` (arched photo frame), `MovementLine`, `AccentHeading`.
- All motion respects the visitor's "reduce motion" setting.

## Deployment

Push to GitHub and import the repo in Vercel.

## Accounts, admin & database (Supabase)

There is **no public sign-up**. Client accounts are created by the admin (or, later, automatically after payment). Everyone logs in with an emailed one-time link: no passwords.

### Setup
1. Copy `.env.example` to `.env.local` and fill in the three Supabase values.
2. In Supabase → SQL Editor, run each file in [`supabase/migrations/`](supabase/migrations/) once, in order (`0001`, `0002`, `0003`).
3. Supabase → Authentication → **Sign In / Providers**: turn **off** "Allow new users to sign up".
4. Supabase → Authentication → **URL Configuration**: Site URL = your site (e.g. `http://localhost:3000`); add `http://localhost:3000/**` and your live domain to Redirect URLs.
5. Supabase → Authentication → **Emails → Magic Link** template: set the link to
   `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/dashboard`
6. Create the admin: Authentication → Users → Add user (tick auto-confirm), then in SQL Editor:
   ```sql
   update public.profiles set role = 'admin', full_name = 'Robia Milliner' where email = 'robia@…';
   ```

### Routes
| Route | Who | Purpose |
|---|---|---|
| `/login` | Everyone | Email me a login link |
| `/auth/finish` | — | Where login links land (works with the default Supabase email) |
| `/auth/confirm` | — | Alternative landing point if a custom email template is used |
| `/dashboard` | Signed-in clients | Student area: lessons, progress, 1:1s |
| `/dashboard/lessons/[id]` | Paid students (and admins, to preview) | Watch a lesson |
| `/admin` | Admins only | Overview, clients, seasons & lessons |

### Security model
- Access rules are enforced by the database (Row Level Security): lessons are readable only by clients with a **paid** place in that season.
- The admin area uses the secret service-role key **only on the server**, and every admin page and action checks the user is an admin first. Non-admins get a 404.
- Private admin notes are hidden from clients at the column level.

## Payments (Stripe)

Paying **is** signing up: the "Apply and pay" button opens Stripe Checkout for the currently **open** season (price and capacity come from the database). When Stripe confirms payment, `/api/stripe/webhook` creates the client's account, grants access, and emails them a login link.

| Env var | Where to find it |
|---|---|
| `STRIPE_SECRET_KEY` | Stripe → Developers → API keys (`sk_test_…` while testing) |
| `STRIPE_WEBHOOK_SECRET` | From `stripe listen` locally, or the webhook endpoint in production |

**Local testing:** install the [Stripe CLI](https://docs.stripe.com/stripe-cli), then run
`stripe listen --forward-to localhost:3000/api/stripe/webhook` and copy the `whsec_…` it prints. Pay with card `4242 4242 4242 4242`, any future date, any CVC.

**Production webhook:** Stripe → Developers → Webhooks → Add endpoint `https://YOUR-DOMAIN/api/stripe/webhook` with events
`checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded`.

Full refunds made in Stripe automatically remove the client's access.

## Private 1:1 sessions & booking

- Packages and prices (GBP) live in `PRIVATE_SESSIONS` in `lib/content.ts`, and that's what Stripe charges. Robia's time zone is set there too (`Europe/London`).
- Anyone can buy (homepage section and `/private-sessions`). Payment creates their account and emails a login link.
- Clients book at `/dashboard/sessions`: they pick from Robia's open times, shown in their own time zone. Bookings need 12h notice; clients can cancel online up to 24h before (the credit is returned).
- Robia manages everything at `/admin/sessions`: add free times (several per day, repeat weekly), add meeting links, mark sessions done, cancel bookings, and give sessions for cash or free.
- Double-booking is prevented by the database (one active booking per time slot, checked in a single transaction).
- Optional emails (booking confirmations, alerts to Robia) need `RESEND_API_KEY`, `EMAIL_FROM` and `ADMIN_NOTIFY_EMAIL`.

Note: in the database, the course is stored in the `seasons` table (a leftover name). The site and admin call it "course".

## Course videos (Bunny Stream)
1. bunny.net → **Stream → Add Video Library**, then upload the videos.
2. Library → **Security**: turn on **Token Authentication**, add the site's domain under **Allowed domains**, turn **off** "Allow direct play" and "MP4 fallback".
3. In Vercel, add `BUNNY_LIBRARY_ID` (API tab) and `BUNNY_TOKEN_KEY` (Security tab, secret), then redeploy.
4. Admin → **Course & lessons** → add a lesson per video, paste its **Video ID**, tick **Published**.

How it is protected: the player link for a video is signed on the server only after checking the student has a paid place (database rules plus an extra check), and it expires after 6 hours. Without a valid signature, Bunny refuses to play the video. No host can prevent screen recording.

## Modules & bundle
- The course is four modules. Each module is a row in the `seasons` table, managed at Admin → **Modules & lessons** (name, description, price, order, status). Buying a module unlocks only that module.
- The bundle ("all four") price is `COURSE_BUNDLE` in `lib/content.ts`. Buying it unlocks every **open** module and adds one 20-minute course consultation credit (`bundle_consultation`), separate from the 30-minute standalone consultation.
- No upgrade discount: modules bought separately don't reduce the bundle price.
