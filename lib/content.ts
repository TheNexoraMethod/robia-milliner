// ─── Site-wide config ────────────────────────────────────────────────────────
export const SITE_CONFIG = {
  siteName: "Robia Milliner",
  title: "The Space In-Between — Online dance course by Robia Milliner",
  description:
    "The Space In-Between is an online dance course for serious movers, guided by choreographer Robia Milliner. Private 1:1 sessions available.",
  contactEmail: "robia@example.com",
  instagramHandle: "@robiamilliner",
  instagramUrl: "#",
} as const;

// ─── Images ───────────────────────────────────────────────────────────────────
// Paste the full public URL from Supabase Storage, in quotes, e.g.
//   hero: "https://abcd1234.supabase.co/storage/v1/object/public/site-images/hero.jpg",
// (or a local file in /public/images, e.g. "/images/hero.jpg").
// Leave as null to show the styled placeholder.
// Best results: portrait photos (taller than wide, roughly 3:4), at least 1200px tall.
export const IMAGES: {
  hero: string | null;
  heroAlt: string;
  about: string | null;
} = {
  hero: null,
  heroAlt: "Robia Milliner dancing",
  about: null,
};

// ─── Navigation ───────────────────────────────────────────────────────────────
export const NAV_CONTENT = {
  applyButton: "Join",
  loginLink: "Student login",
  mobileApplyButton: "Join the course",
} as const;

// ─── Course constants ─────────────────────────────────────────────────────────
// The real checkout price comes from the course record in the admin area.
// Keep priceLabel here in sync with it.
export const PROGRAMME_CONFIG = {
  price: 200,
  currency: "£",
  priceLabel: "£200",
  pricePeriod: "one-off payment",
  courseName: "The Space In-Between",
} as const;

// ─── Private 1:1 sessions ─────────────────────────────────────────────────────
// Prices here ARE what Stripe charges (in cents). Change them here to update
// both the website and checkout.
export const PRIVATE_SESSIONS = {
  currency: "usd",
  // Robia's time zone: the times she enters in the admin area are in this zone.
  // Students see every time converted to their own time zone automatically.
  timezone: "Europe/London",
  packages: [
    {
      id: "consultation",
      name: "Consultation",
      priceCents: 700,
      priceLabel: "$7",
      unit: "30 minutes",
      creditKind: "consultation",
      credits: 1,
      description:
        "A short call to talk through your goals, ask questions, and find out whether private sessions are right for you.",
      badge: null,
    },
    {
      id: "single",
      name: "1:1 Session",
      priceCents: 2000,
      priceLabel: "$20",
      unit: "1 hour",
      creditKind: "session",
      credits: 1,
      description:
        "A live one-to-one online session with Robia, focused entirely on your movement, your questions and your goals.",
      badge: null,
    },
    {
      id: "bundle_4",
      name: "4-Session Bundle",
      priceCents: 6500,
      priceLabel: "$65",
      unit: "4 × 1 hour",
      creditKind: "session",
      credits: 4,
      description:
        "Four one-hour sessions paid upfront — book them whenever suits you. Ideal for steady, guided progress.",
      badge: "Save $15",
    },
  ],
} as const;

export type SessionPackage = (typeof PRIVATE_SESSIONS.packages)[number];

// ─── Section content ──────────────────────────────────────────────────────────

export const HERO_CONTENT = {
  eyebrow: "An online dance course by Robia Milliner",
  // Each line renders on its own row; italic lines get the accent style.
  headlineLines: [
    { text: "The Space", italic: false },
    { text: "In-Between", italic: true },
  ],
  subheading:
    "A structured course for serious dancers — exploring guided improvisation and hip hop / contemporary fusion through pre-recorded video sessions, at your own pace.",
  primaryCta: "Join the course",
  secondaryCta: "Inside the course",
  // Text that circles the round badge on the hero image (keep it short, ~30 characters).
  badgeText: "Online course · Your own pace · ",
} as const;

export const ABOUT_CONTENT = {
  eyebrow: "Choreographer & movement artist",
  heading: "About Robia",
  bio: [
    "Robia Milliner is a choreographer and movement artist with deep roots in hip hop, contemporary dance, and embodied practice. Her work centres on presence, musicality, and the intelligence of the moving body.",
    "Drawing on years of performance and teaching, Robia created The Space In-Between to offer dancers a focused structure for serious artistic development — one that balances individual exploration with clear, guided practice.",
    "For dancers who want more personal attention, Robia also offers private 1:1 sessions online, tailored entirely to you.",
  ],
  imageAlt: "Portrait of Robia Milliner",
  quote: "The body already knows. My job is to help you listen to it.",
  stats: [
    { value: "Video", label: "Learn at home" },
    { value: "24/7", label: "Learn at your own pace" },
    { value: "1:1", label: "Private sessions available" },
  ],
} as const;

// Words that scroll across the ribbon under the hero.
export const MARQUEE_WORDS = [
  "Improvisation",
  "Musicality",
  "Hip Hop",
  "Contemporary",
  "Presence",
  "Fusion",
  "Embodiment",
  "Rhythm",
  "Texture",
] as const;

export const PHASES_CONTENT = {
  eyebrow: "Course structure",
  heading: "Inside the Course",
  subheading:
    "The Space In-Between moves through connected phases. Work through them at your own pace and return to the material as often as you like — the framework stays consistent, so you can keep deepening into it over time.",
  phases: [
    {
      number: "01",
      label: "Phase 1",
      title: "Guided Improvisation",
      description:
        "A pre-recorded video session guiding you through a structured improvisation practice.",
      bullets: [
        "Embodiment and physical presence",
        "Musicality and response to sound",
        "Personal movement exploration",
        "Releasing habitual patterns",
      ],
    },
    {
      number: "02",
      label: "Phase 2",
      title: "Hip Hop / Contemporary Fusion",
      description:
        "A second pre-recorded video developing the material further through a hip hop and contemporary lens.",
      bullets: [
        "Blending contemporary and hip hop vocabulary",
        "Texture, rhythm, and transitions",
        "Fusion as a compositional tool",
        "Articulation and spatial awareness",
      ],
    },
  ],
  // Third card: the optional extra (not included in the course price).
  addon: {
    label: "Optional extra",
    title: "Private 1:1 Sessions",
    description:
      "Want personal feedback? Book a live online session with Robia — separate from the course, whenever you’re ready.",
    bullets: [
      "Consultation from $7",
      "1-hour session $20",
      "4 sessions for $65",
      "Pick a time that suits you",
    ],
    cta: "See private sessions",
  },
} as const;

export const HOW_IT_WORKS_CONTENT = {
  eyebrow: "Step by step",
  heading: "How It Works",
  subheading:
    "A simple, clear sequence. Your private student area unlocks the moment your payment is confirmed.",
  steps: [
    {
      number: "1",
      title: "Join the course",
      description: "Pay securely online. There are no application forms and nothing to wait for.",
    },
    {
      number: "2",
      title: "Log in & start Phase 1",
      description:
        "We'll email you a login link straight away — no password needed. Your Guided Improvisation video is waiting in your private student area.",
    },
    {
      number: "3",
      title: "Move into Phase 2",
      description:
        "Your Hip Hop / Contemporary Fusion video builds on and extends the Phase 1 material, with fresh vocabulary and compositional tools.",
    },
    {
      number: "4",
      title: "Go deeper (optional)",
      description:
        "Want personal feedback? Book a private 1:1 session with Robia at a time that suits you.",
    },
    {
      number: "5",
      title: "Keep practising",
      description:
        "Return to the videos whenever you like and carry the material forward into your own practice.",
    },
  ],
} as const;

export const PRICING_CONTENT = {
  eyebrow: "Join the course",
  heading: "Pricing & Access",
  subheading: "One payment. Instant access.",
  intro:
    "Your videos unlock in your private student area the moment payment is confirmed.",
  highlights: ["Secure card payment", "Instant private access", "Learn at your own pace"],
  card: {
    eyebrow: "Admit one dancer",
    tag: "Online course",
    title: "The Space In-Between",
    // Change the price in PROGRAMME_CONFIG above; it is copied here automatically.
    price: PROGRAMME_CONFIG.priceLabel,
    period: "one-off payment",
    includes: [
      "Phase 1 — Guided Improvisation video",
      "Phase 2 — Hip Hop / Contemporary Fusion video",
      "Your own private student area",
    ],
    note: "Private 1:1 sessions are not included — they can be booked separately.",
    cta: "Pay & join the course",
  },
} as const;

export const PRIVATE_SESSIONS_CONTENT = {
  eyebrow: "Optional extra",
  heading: "Private 1:1 Sessions",
  subheading:
    "Live online sessions with Robia, tailored entirely to you. Open to everyone — you don’t need to be on the course.",
  steps: ["Choose an option", "Pay securely", "Pick a time from Robia’s calendar"],
  buyButton: "Buy",
  availabilityLink: "See Robia’s available times",
} as const;

export const FAQ_CONTENT = {
  eyebrow: "Questions",
  heading: "Frequently Asked Questions",
  intro:
    "Can’t find what you’re looking for? Robia is happy to answer questions before you join.",
  contactButton: "Ask a question",
  items: [
    {
      question: "What does the £200 include?",
      answer:
        "The £200 gives you access to both pre-recorded video phases — Guided Improvisation and Hip Hop / Contemporary Fusion — in your own private student area. There are no hidden fees. Private 1:1 sessions are optional and booked separately.",
    },
    {
      question: "How long do I have access to the videos?",
      answer:
        "Work through the course at your own pace and return to the videos whenever you like to keep developing the material.",
    },
    {
      question: "Do I need a certain level of experience?",
      answer:
        "The Space In-Between is designed for dancers and movers who are serious about their practice — not necessarily professional, but genuinely curious and committed. If you're unsure whether it's right for you, book a consultation or reach out before joining.",
    },
    {
      question: "How do private 1:1 sessions work?",
      answer:
        "Choose a consultation ($7), a single 1-hour session ($20) or a bundle of four ($65). After paying, you'll get a login link by email — then pick a time from Robia's available slots. Sessions take place online.",
    },
    {
      question: "Can I reschedule a private session?",
      answer:
        "Yes. You can cancel a booking from your student area up to 24 hours before it starts, and the session goes back into your account so you can pick a new time. For anything closer than that, get in touch with Robia directly.",
    },
    {
      question: "Do I need to buy the course to book a private session?",
      answer:
        "No — private sessions are open to everyone. Many dancers start with a consultation to see whether the course or 1:1 work is the right fit.",
    },
  ],
} as const;

export const FOOTER_CONTENT = {
  // The last word of ctaHeading is shown in italic.
  ctaHeading: "Ready to start moving with Robia?",
  ctaButton: "Join the course",
  note: "Course content and session formats may evolve. Check back for updates or get in touch directly.",
  copyrightName: "Robia Milliner",
} as const;
