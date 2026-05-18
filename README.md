# Robia Milliner — Seasonal Dance Programme

Marketing landing page built with Next.js 14, TypeScript, and Tailwind CSS.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Editing content and pricing

All copy, pricing, and programme details live in [`lib/content.ts`](lib/content.ts). You can update:

| What | Where in `lib/content.ts` |
|---|---|
| Dancer cap per season | `PROGRAMME_CONFIG.seasonalCap` |
| Season price | `PROGRAMME_CONFIG.price` / `PROGRAMME_CONFIG.priceLabel` |
| Payment / booking link | `SITE_CONFIG.paymentUrl` |
| Contact email | `SITE_CONFIG.contactEmail` |
| Instagram handle & URL | `SITE_CONFIG.instagramHandle` / `SITE_CONFIG.instagramUrl` |
| Hero headline & subheading | `HERO_CONTENT` |
| About / bio copy | `ABOUT_CONTENT.bio` |
| Phase descriptions & bullets | `PHASES_CONTENT.phases` |
| How It Works steps | `HOW_IT_WORKS_CONTENT.steps` |
| Pricing card text | `PRICING_CONTENT.card` |
| FAQ questions & answers | `FAQ_CONTENT.items` |

No component logic needs to change when updating copy.

## Replacing the portrait placeholder

In [`components/AboutSection.tsx`](components/AboutSection.tsx), swap the placeholder `<div>` for a Next.js `<Image>` pointing to your photo asset.

## Wiring up payment

Set `SITE_CONFIG.paymentUrl` in `lib/content.ts` to your Stripe Checkout URL (or any other payment / booking link). The pricing CTA button reads directly from this value.

## Deployment

Push to GitHub and connect the repo to [Vercel](https://vercel.com). No environment variables are required for the static marketing page.

## Adding Supabase (future)

1. `npm install @supabase/supabase-js`
2. Add to `.env.local` and Vercel project settings:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
3. Uncomment the client in [`lib/supabaseClient.ts`](lib/supabaseClient.ts).
