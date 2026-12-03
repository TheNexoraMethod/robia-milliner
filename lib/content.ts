// ─── Site-wide config ────────────────────────────────────────────────────────
export const SITE_CONFIG = {
  siteName: "Robia Milliner",
  title: "Robia Milliner — Seasonal Dance Programme",
  description:
    "A seasonal three-phase dance programme for serious movers, guided by choreographer Robia Milliner.",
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
  mobileApplyButton: "Join this season",
} as const;

// ─── Programme constants ──────────────────────────────────────────────────────
export const PROGRAMME_CONFIG = {
  seasonalCap: 10,
  price: 200,
  currency: "£",
  priceLabel: "£200",
  pricePeriod: "per dancer, per season",
  // Shown in the hero badge and on the pricing ticket. Update each season.
  currentSeasonName: "Spring 2027",
} as const;

// ─── Section content ──────────────────────────────────────────────────────────

export const HERO_CONTENT = {
  eyebrow: "By choreographer Robia Milliner",
  // Each line renders on its own row; italic lines get the accent style.
  headlineLines: [
    { text: "Seasonal", italic: false },
    { text: "Three-Phase", italic: true },
    { text: "Programme", italic: false },
  ],
  subheading:
    "A structured, intimate programme for serious dancers — exploring improvisation, hip hop and contemporary fusion, and one-to-one integration across three connected phases each season.",
  primaryCta: "Join this season",
  secondaryCta: "How the three phases work",
} as const;

export const ABOUT_CONTENT = {
  eyebrow: "Choreographer & movement artist",
  heading: "About Robia",
  bio: [
    "Robia Milliner is a choreographer and movement artist with deep roots in hip hop, contemporary dance, and embodied practice. Her work centres on presence, musicality, and the intelligence of the moving body.",
    "Drawing on years of performance and teaching, Robia created this seasonal programme to offer dancers a focused, recurring structure for serious artistic development — one that balances individual exploration with guided feedback and live connection.",
    "Each season, Robia works with a small cohort of ten dancers, ensuring genuine depth of attention and a space where real growth can happen.",
  ],
  imageAlt: "Portrait of Robia Milliner",
  quote: "The body already knows. My job is to help you listen to it.",
  stats: [
    { value: "3", label: "Connected phases" },
    { value: "10", label: "Dancers per season" },
    { value: "1:1", label: "Live time with Robia" },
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
  eyebrow: "Programme structure",
  heading: "The Three Phases",
  subheading:
    "Each season follows the same three-phase structure. The creative theme shifts season to season — the framework stays consistent, so dancers can deepen into it over time.",
  phases: [
    {
      number: "01",
      label: "Phase 1",
      title: "Guided Improvisation",
      description:
        "A pre-recorded video session guiding you through a structured improvisation practice curated for this season's theme.",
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
    {
      number: "03",
      label: "Phase 3",
      title: "1:1 Online Session",
      description:
        "A live one-to-one session with Robia via Zoom, focused entirely on your experience of this season's material.",
      bullets: [
        "Integrating what you discovered in Phases 1 & 2",
        "Direct feedback tailored to your practice",
        "Questions, reflection, and next steps",
        "Deepening your artistic direction",
      ],
    },
  ],
} as const;

export const HOW_IT_WORKS_CONTENT = {
  eyebrow: "The seasonal sequence",
  heading: "How It Works",
  subheading:
    "Each season follows a simple, clear sequence. Your private student area unlocks the moment your payment is confirmed.",
  steps: [
    {
      number: "1",
      title: "Secure your place",
      description:
        "Pay securely online to join the current season. Places are limited to ten dancers — once the cohort is full, the season closes.",
    },
    {
      number: "2",
      title: "Log in & start Phase 1",
      description:
        "We'll email you a login link straight away — no password needed. Your Guided Improvisation video for this season's theme unlocks in your private student area.",
    },
    {
      number: "3",
      title: "Receive Phase 2",
      description:
        "Your Hip Hop / Contemporary Fusion video follows — building on and extending the Phase 1 material, with fresh vocabulary and compositional tools.",
    },
    {
      number: "4",
      title: "Book your 1:1 session",
      description:
        "Schedule your live one-to-one session with Robia at a time that works for both of you within the season window.",
    },
    {
      number: "5",
      title: "Continue and return",
      description:
        "Carry the material forward into your own practice. When the next season opens, you're welcome to join again.",
    },
  ],
} as const;

export const PRICING_CONTENT = {
  eyebrow: "Join the current season",
  heading: "Pricing & Access",
  subheading: "One seasonal investment. Everything included.",
  intro:
    "Your videos unlock in your private student area the moment payment is confirmed.",
  highlights: ["Secure card payment", "Instant private access", "Small, capped cohort"],
  card: {
    eyebrow: "Admit one dancer",
    title: "Seasonal Three-Phase Programme",
    // Change the price in PROGRAMME_CONFIG above; it is copied here automatically.
    price: PROGRAMME_CONFIG.priceLabel,
    period: "per dancer, per season",
    includes: [
      "Phase 1 — Guided Improvisation video",
      "Phase 2 — Hip Hop / Contemporary Fusion video",
      "One live 1:1 online session with Robia",
    ],
    cap: "Limited to 10 dancers per season",
    cta: "Pay & join this season",
    fullCta: "Season full — join the waiting list",
  },
} as const;

export const FAQ_CONTENT = {
  eyebrow: "Questions",
  heading: "Frequently Asked Questions",
  intro:
    "Can’t find what you’re looking for? Robia is happy to answer questions before you join.",
  contactButton: "Ask a question",
  items: [
    {
      question: "How many dancers are in each season?",
      answer:
        "Each seasonal cohort is capped at 10 dancers. This is a deliberate choice — it protects the depth of attention and ensures that Robia can offer genuine, tailored feedback in every 1:1 session.",
    },
    {
      question: "What does the £200 include?",
      answer:
        "The £200 covers everything in that season: access to both pre-recorded video phases (Guided Improvisation and Hip Hop / Contemporary Fusion), plus one live 1:1 online session with Robia. There are no hidden fees.",
    },
    {
      question: "How long do I have access to the videos?",
      answer:
        "Access details are confirmed when each season opens. The aim is to give dancers enough time to return to the videos within the season window and continue working with the material at their own pace.",
    },
    {
      question: "Do I need a certain level of experience?",
      answer:
        "This programme is designed for dancers and movers who are serious about their practice — not necessarily professional, but genuinely curious and committed. If you're unsure whether it's right for you, reach out before joining.",
    },
    {
      question: "What if I can't make my 1:1 session?",
      answer:
        "Life happens. If you need to reschedule, get in touch as early as possible. Robia will do her best to find an alternative time within the season window.",
    },
    {
      question: "When does the next season open?",
      answer:
        "Season dates and themes are announced via email and social media. The best way to stay informed is to follow along on Instagram or get in touch directly.",
    },
  ],
} as const;

export const FOOTER_CONTENT = {
  // The last word of ctaHeading is shown in italic.
  ctaHeading: "Ready to move with us this season?",
  ctaButton: "Claim your place",
  note: "Seasonal dates, session formats, and programme details may evolve. Check back for updates or get in touch directly.",
  copyrightName: "Robia Milliner",
} as const;
