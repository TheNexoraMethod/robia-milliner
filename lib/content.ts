// ─── Site-wide config ────────────────────────────────────────────────────────
// Update paymentUrl when you wire up Stripe / another payment tool.
export const SITE_CONFIG = {
  siteName: "Robia Milliner",
  title: "Robia Milliner — Seasonal Dance Programme",
  description:
    "A seasonal three-phase dance programme for serious movers, guided by choreographer Robia Milliner.",
  contactEmail: "robia@example.com",
  instagramHandle: "@robiamilliner",
  instagramUrl: "#",
  paymentUrl: "#",
} as const;

// ─── Programme constants ──────────────────────────────────────────────────────
export const PROGRAMME_CONFIG = {
  seasonalCap: 10,
  price: 200,
  currency: "£",
  priceLabel: "£200",
  pricePeriod: "per dancer, per season",
} as const;

// ─── Section content ──────────────────────────────────────────────────────────

export const HERO_CONTENT = {
  eyebrow: "By choreographer Robia Milliner",
  headline: "Seasonal\nThree-Phase\nProgramme",
  subheading:
    "A structured, intimate programme for serious dancers — exploring improvisation, hip hop and contemporary fusion, and one-to-one integration across three connected phases each season.",
  primaryCta: "Apply for this season",
  secondaryCta: "How the three phases work",
} as const;

export const ABOUT_CONTENT = {
  heading: "About Robia",
  bio: [
    "Robia Milliner is a choreographer and movement artist with deep roots in hip hop, contemporary dance, and embodied practice. Her work centres on presence, musicality, and the intelligence of the moving body.",
    "Drawing on years of performance and teaching, Robia created this seasonal programme to offer dancers a focused, recurring structure for serious artistic development — one that balances individual exploration with guided feedback and live connection.",
    "Each season, Robia works with a small cohort of ten dancers, ensuring genuine depth of attention and a space where real growth can happen.",
  ],
  imageAlt: "Portrait of Robia Milliner",
} as const;

export const PHASES_CONTENT = {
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
  heading: "How It Works",
  subheading:
    "Each season follows a simple, clear sequence. Video access is granted after successful payment.",
  steps: [
    {
      number: "1",
      title: "Apply and pay",
      description:
        "Submit your application and complete payment for the current season. Places are limited to ten dancers — once the cohort is full, the season closes.",
    },
    {
      number: "2",
      title: "Receive Phase 1",
      description:
        "Before the season begins (or at its opening), you'll receive access to the Guided Improvisation video for this season's theme.",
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
        "Carry the material forward into your own practice. When the next season opens, you're welcome to apply again.",
    },
  ],
} as const;

export const PRICING_CONTENT = {
  heading: "Pricing & Access",
  subheading: "One seasonal investment. Everything included.",
  card: {
    title: "Seasonal Three-Phase Programme",
    price: "£200",
    period: "per dancer, per season",
    includes: [
      "Phase 1 — Guided Improvisation video",
      "Phase 2 — Hip Hop / Contemporary Fusion video",
      "One live 1:1 online session with Robia",
    ],
    cap: "Limited to 10 dancers per season",
    cta: "Apply and pay for this season",
  },
} as const;

export const FAQ_CONTENT = {
  heading: "Frequently Asked Questions",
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
        "This programme is designed for dancers and movers who are serious about their practice — not necessarily professional, but genuinely curious and committed. If you're unsure whether it's right for you, reach out before applying.",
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
  note: "Seasonal dates, session formats, and programme details may evolve. Check back for updates or get in touch directly.",
  copyrightName: "Robia Milliner",
} as const;
