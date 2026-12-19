// ─── Site-wide config ────────────────────────────────────────────────────────
export const SITE_CONFIG = {
  siteName: "Robia Milliner",
  title: "The Space In-Between — Online dance course by Robia Milliner",
  description:
    "The Space In-Between is an online dance course for serious movers, guided by choreographer Robia Milliner. Private 1:1 sessions available.",
  contactEmail: "robia.brown@gmail.com",
  instagramHandle: "@robiamilliner",
  instagramUrl: "https://www.instagram.com/robiamilliner/",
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
  // Faded background behind "How It Works". Landscape, about 2400 × 1400 px.
  howItWorks: string | null;
} = {
  hero: "https://srybqwzjwarmavgifwcb.supabase.co/storage/v1/object/public/site-images/hero.jpg",
  heroAlt: "Robia Milliner dancing",
  about: "https://srybqwzjwarmavgifwcb.supabase.co/storage/v1/object/public/site-images/about.jpeg",
  howItWorks: "https://srybqwzjwarmavgifwcb.supabase.co/storage/v1/object/public/site-images/how-it-works.jpg",
};

// ─── Navigation ───────────────────────────────────────────────────────────────
export const NAV_CONTENT = {
  applyButton: "Join",
  loginLink: "Student login",
  mobileApplyButton: "Join the course",
} as const;

// ─── Course: four modules + a bundle ─────────────────────────────────────────
// Each module's name, description and price are set in the admin area
// (Admin → Modules & lessons): the homepage and checkout read them from there.
// The bundle price below IS what Stripe charges for "all four" (in pence).
export const COURSE_BUNDLE = {
  courseName: "The Space In-Between",
  name: "All four modules",
  pricePence: 10000,
  priceLabel: "£100",
  currency: "gbp",
  // Included with the bundle only (separate from the 30-minute standalone consultation).
  consultationMinutes: 20,
} as const;

// ─── Private 1:1 sessions ─────────────────────────────────────────────────────
// Prices here ARE what Stripe charges (in pence). Change them here to update
// both the website and checkout.
export const PRIVATE_SESSIONS = {
  currency: "gbp",
  // Robia's time zone: the times she enters in the admin area are in this zone.
  // Students see every time converted to their own time zone automatically.
  timezone: "Europe/London",
  packages: [
    {
      id: "consultation",
      name: "Consultation",
      priceCents: 700,
      priceLabel: "£7",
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
      priceLabel: "£20",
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
      priceLabel: "£65",
      unit: "4 × 1 hour",
      creditKind: "session",
      credits: 4,
      description:
        "Four one-hour sessions paid upfront — book them whenever suits you. Ideal for steady, guided progress.",
      badge: "Save £15",
    },
  ],
} as const;

export type SessionPackage = (typeof PRIVATE_SESSIONS.packages)[number];

// ─── Section content ──────────────────────────────────────────────────────────

export const HERO_CONTENT = {
  eyebrow: "An online movement course by Robia Milliner",
  // Each line renders on its own row; italic lines get the accent style.
  headlineLines: [
    { text: "The Space", italic: false },
    { text: "In-Between", italic: true },
  ],
  subheading:
    "A short, sweet course for humans that are curious to move their body. Open to all, for self development.",
  primaryCta: "Join the course",
  secondaryCta: "Inside the course",
  // Text that circles the round badge on the hero image (keep it short, ~30 characters).
  badgeText: "Deeper than dance · Open to all · ",
} as const;

export const ABOUT_CONTENT = {
  eyebrow: "Choreographer & movement artist",
  heading: "About Robia",
  bio: [
    "Robia Milliner is a professionally trained dancer, choreographer and movement director who studied at The BRIT School in London and has taught masterclasses worldwide. She works across commercial and theatre spaces with artists such as Beyoncé and RAYE, as well as brands including Apple and Dove.",
    "Her Jamaican and Peruvian heritage deeply shapes her movement practice.",
  ],
  instagramLabel: "Follow Robia on Instagram",
  imageAlt: "Portrait of Robia Milliner",
  quote: "Finding the space in between you & the movement.",
  stats: [
    { value: "Video", label: "Learn at home" },
    { value: "24/7", label: "Learn at your own pace" },
    { value: "1:1", label: "Private sessions available" },
  ],
} as const;

// ─── Photos with a line underneath ────────────────────────────────────────────
// Each appears in a different section of the homepage, with its line in a
// small card overlapping the photo (like the About section). Change the
// photo (full Supabase URL), the line, or add who said it (by: "Robia Milliner").
// Set portrait: true for photos taller than wide.
const SITE_IMAGES = "https://srybqwzjwarmavgifwcb.supabase.co/storage/v1/object/public/site-images";

export type PhotoQuote = { src: string; alt: string; line: string; by?: string; portrait?: boolean };

export const PHOTO_QUOTES: Record<"course" | "howItWorks" | "pricing" | "privateSessions" | "faq", PhotoQuote> = {
  // Inside the Course, beside the modules
  course: {
    src: `${SITE_IMAGES}/WhatsApp%20Image%202026-12-07%20at%2016.32.08.jpeg`,
    alt: "Robia dancing in front of a workshop group",
    line: "Masterclasses taught around the world, now a course you can move through at home.",
  },
  // How It Works, under the steps
  howItWorks: {
    src: `${SITE_IMAGES}/WhatsApp%20Image%202026-12-07%20at%2016.32.42.jpeg`,
    alt: "Robia leading dancers through a movement in the studio",
    line: "Let the guided improv move you. There’s no wrong way in.",
  },
  // Pricing & Access, under the highlights
  pricing: {
    src: `${SITE_IMAGES}/WhatsApp%20Image%202026-11-24%20at%2010.33.15%20(1).jpeg`,
    alt: "Robia and a student dancing together, smiling",
    line: "Open to all humans who are curious to move their body.",
    portrait: true,
  },
  // Private 1:1 Sessions, under the options
  privateSessions: {
    src: `${SITE_IMAGES}/WhatsApp%20Image%202026-12-07%20at%2016.31.15.jpeg`,
    alt: "Robia talking with a group of students in the studio",
    line: "It’s not just steps. It’s seeing and feeling yourself through movement.",
  },
  // FAQ, under the intro
  faq: {
    src: `${SITE_IMAGES}/WhatsApp%20Image%202026-12-07%20at%2016.31.56.jpeg`,
    alt: "Robia moving in the middle of a circle of dancers",
    line: "The space in between Contemporary & Hip Hop. Deeper than dance.",
  },
};

// Words that scroll across the ribbon under the hero.
export const MARQUEE_WORDS = [
  "Guided Improv",
  "Choreography",
  "Contemporary",
  "Hip Hop",
  "Feel",
  "Inner-standing",
  "Self Development",
  "Deeper than Dance",
] as const;

export const PHASES_CONTENT = {
  eyebrow: "Course structure",
  heading: "Inside the Course",
  // Robia's course description. Each item is its own paragraph.
  intro: [
    "A short, sweet course for humans that are curious to move their body. Open to all, for self development.",
    "Let the guided improv move you, or get deeper into picking up choreography and finding the space in between you & the movement. The space in between Contemporary & Hip Hop. Deeper than dance.",
    "Unlock seeing and feeling yourself through movement, and finding more inner-standing within the soul.",
  ],
  // The module cards come from the admin area (name, description, price).
  moduleLabel: "Module",
  buyButton: "Unlock this module",
  ownedLabel: "You have this module",
  comingSoon: "Modules are coming soon. Check back shortly.",
  // Last card: the optional extra (not included in any module).
  addon: {
    label: "Optional extra",
    title: "Private 1:1 Sessions",
    description:
      "Want personal guidance? Book a live online session with Robia, separate from the course, whenever you’re ready.",
    bullets: [
      "Consultation (30 min) £7",
      "1-hour session £20",
      "4 sessions for £65",
      "Pick a time that suits you",
    ],
    cta: "See private sessions",
  },
} as const;

export const HOW_IT_WORKS_CONTENT = {
  eyebrow: "Step by step",
  heading: "How It Works",
  subheading:
    "Simple. Pay, log in and start moving. Your videos unlock the moment your payment goes through.",
  steps: [
    {
      number: "1",
      title: "Choose your modules",
      description:
        "Unlock one module, a few, or all four with a 20-minute 1:1 consultation included. Pay securely online, no waiting.",
    },
    {
      number: "2",
      title: "Let the movement move you",
      description:
        "A login link lands in your inbox, no password needed. Your videos are waiting in your private student area.",
    },
    {
      number: "3",
      title: "Move at your own pace",
      description:
        "From guided improv to choreography, pause anytime and come back to it whenever you like.",
    },
    {
      number: "4",
      title: "Go deeper with Robia (optional)",
      description: "Book a private 1:1 for personal guidance.",
    },
    {
      number: "5",
      title: "Keep coming back",
      description:
        "Return whenever you like. Every season comes with a new set of videos.",
    },
  ],
} as const;

export const PRICING_CONTENT = {
  eyebrow: "Join the course",
  heading: "Pricing & Access",
  subheading: "All four modules. One payment.",
  intro:
    "Your videos unlock in your private student area the moment payment goes through.",
  highlights: ["Secure card payment", "Instant private access", "Learn at your own pace"],
  card: {
    eyebrow: "", // small line above the card title (leave empty to hide)
    tag: "Best value",
    title: "The Space In-Between — all four modules",
    // The price comes from COURSE_BUNDLE above.
    price: COURSE_BUNDLE.priceLabel,
    period: "one-off payment",
    // The four module names are listed automatically, then these extras.
    extras: [
      `A ${COURSE_BUNDLE.consultationMinutes}-minute 1:1 consultation with Robia`,
      "Your own private student area",
    ],
    note: "Bundle price applies when all four are bought together. Prefer one at a time? Each module can be unlocked on its own.",
    cta: "Unlock all four",
    singlesHeading: "Or unlock one module at a time",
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
      question: "What does the course include?",
      answer:
        "Four modules: Guided Improv (£40), Hip Hop Freestyle Tools (£40), Beginner / Intermediate Choreography (£30) and Advanced Choreography (£30). Unlock them one at a time, or get all four for £100 with a 20-minute 1:1 consultation with Robia included. Your videos live in your own private student area.",
    },
    {
      question: "Can I buy one module first and the rest later?",
      answer:
        "Yes, every module can be unlocked on its own. The £100 bundle price only applies when all four are bought together, so if you’d like the full course, the bundle is the best deal.",
    },
    {
      question: "How long do I have access to the videos?",
      answer:
        "Work through the course at your own pace and return to the videos whenever you like to keep developing the material.",
    },
    {
      question: "Will there be new videos?",
      answer: "Yes. Every season comes with a new set of videos.",
    },
    {
      question: "Can I pause the videos?",
      answer: "Yes, pause anytime, especially when you're learning choreo.",
    },
    {
      question: "What should I wear?",
      answer:
        "Comfortable clothing. Keep water beside you, and a journal is welcome for any thoughts and feels that come up.",
    },
    {
      question: "Do I need a certain level of experience?",
      answer:
        "None needed. This course is open to all, for any human who's curious to move their body. Come as you are.",
    },
    {
      question: "How do private 1:1 sessions work?",
      answer:
        "Choose a 30-minute consultation (£7), a single 1-hour session (£20) or a bundle of four (£65). After paying, you'll get a login link by email — then pick a time from Robia's available slots. Sessions take place online.",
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
  ctaHeading: "Ready to find the space in-between?",
  ctaButton: "Join the course",
  note: "Course content and session formats may evolve. Check back for updates or get in touch directly.",
  copyrightName: "Robia Milliner",
  credit: "Website by The Nexora Method",
} as const;
