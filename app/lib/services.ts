// Content for /foot-care-services. Wording is drawn from approved copy on the treatment
// and location pages, summarised for this hub. House style: no em dashes.
//
// Kept deliberately short: the detail for each treatment lives on its own page,
// and safety, pricing and adapted-visit information each appear once on this page.

import { paymentMethods, prices } from "./site";

const payment = paymentMethods.join(", ").replace(/, ([^,]*)$/, " or $1");

export type ServiceIconKey = "nail" | "thick" | "ingrown" | "fungal" | "corn" | "callus" | "skin" | "heel" | "verruca" | "athlete" | "check";

export type ServiceGroup = "nails" | "skin" | "check";

export type ServiceDetail = {
  id: string;
  /** /foot-care-services shows nails and skin as two swipeable sets; checks get their own card. */
  group: ServiceGroup;
  icon: ServiceIconKey;
  title: string;
  /** The name in the "What we help with" index line. */
  short: string;
  summary: string;
  /** Only a page about this condition. Without one, the index offers "Request a visit". */
  link?: { label: string; href: string };
};

export const serviceDetails: ServiceDetail[] = [
  {
    id: "toenail-cutting",
    group: "nails",
    icon: "nail",
    title: "Toenail cutting and routine nail care",
    short: "Toenails",
    summary: "Trimmed and filed to a comfortable length, when reaching or cutting them yourself is hard.",
    link: { label: "Toenail cutting", href: "/toenail-cutting" },
  },
  {
    id: "thickened-nails",
    group: "nails",
    icon: "thick",
    title: "Thickened or difficult nails",
    short: "Thick nails",
    summary: "Thick or ridged nails carefully reduced, so they’re easier to manage and more comfortable in shoes.",
    link: { label: "Thick nails guide", href: "/advice/thickened-toenails-causes-treatment-and-when-to-worry" },
  },
  {
    id: "ingrown-toenails",
    group: "nails",
    icon: "ingrown",
    title: "Ingrown toenails",
    short: "Ingrown nails",
    summary: "The edge pressing into the skin is cut back gently to ease the pain, without surgery. If the toe looks infected, we’ll point you to your GP.",
  },
  {
    id: "fungal-nails",
    group: "nails",
    icon: "fungal",
    title: "Fungal nails",
    short: "Fungal nails",
    summary: "Thick, discoloured nails kept short and comfortable, with advice on treatments to use between visits.",
  },
  {
    id: "corns",
    group: "skin",
    icon: "corn",
    title: "Corns",
    short: "Corns",
    summary: "Small, sharp, tender spots reduced, with advice on easing the pressure behind them.",
    link: { label: "Corn treatment", href: "/corn-treatment" },
  },
  {
    id: "hard-skin",
    group: "skin",
    icon: "skin",
    title: "Hard skin and callus",
    short: "Hard skin",
    summary: "Rough, thick skin on heels and pressure points safely smoothed, with simple tips to slow it coming back.",
    link: { label: "Hard skin and callus removal", href: "/hard-skin-and-callus" },
  },
  {
    id: "cracked-heels",
    group: "skin",
    icon: "heel",
    title: "Cracked heels",
    short: "Cracked heels",
    summary: "Dry, split skin treated, plus an easy moisturising routine to keep heels comfortable.",
    link: { label: "Cracked heel care", href: "/cracked-heels" },
  },
  {
    id: "verrucas",
    group: "skin",
    icon: "verruca",
    title: "Verrucas",
    short: "Verrucas",
    summary: "Easy to mix up with a corn, so we take a proper look, treat it and give advice on stopping it spreading.",
    link: { label: "Corn or verruca?", href: "/advice/corn-callus-or-verruca" },
  },
  {
    id: "athletes-foot",
    group: "skin",
    icon: "athlete",
    title: "Athlete’s foot",
    short: "Athlete’s foot",
    summary: "Itchy, peeling skin between the toes checked, with advice on treating it and keeping it away.",
  },
  {
    id: "fingernails",
    group: "nails",
    icon: "nail",
    title: "Fingernail cutting",
    short: "Fingernails",
    summary: "Cut and filed in the same visit, at no extra cost. Just ask.",
  },
  {
    id: "foot-health-checks",
    group: "check",
    icon: "check",
    title: "Foot-health checks",
    short: "Foot checks",
    summary: "Skin and nails looked at every visit. Circulation and sensation checked at your first visit and at routine reviews.",
    link: { label: "Keeping feet healthy", href: "/advice/maintain-good-foot-health" },
  },
];

export const appointmentTypes = [
  {
    tag: "New to Foot+",
    title: "New patient appointment",
    price: prices[0].price,
    duration: "About 60 minutes",
    minutes: 60,
    points: [
      "Medical and foot-health history",
      "Neurovascular assessment",
      "Treatment of nail and skin concerns",
      "Personalised aftercare advice",
    ],
    href: "/book",
    featured: true,
  },
  {
    tag: "Returning patients",
    title: "Routine appointment",
    price: prices[1].price,
    duration: "About 45 minutes",
    minutes: 45,
    points: ["Routine nail and skin care", "Ongoing foot-health review", "Advice between appointments"],
    href: "/book",
    featured: false,
  },
];

export const whoWeHelp = [
  "Older adults and people with reduced mobility",
  "Anyone who finds reaching their feet difficult",
  "Relatives, carers and support workers arranging care",
];

export const referOnSigns = [
  "Wounds, ulcers or broken skin that is not healing",
  "Signs of infection, such as heat, spreading redness or discharge",
  "Sudden colour change, swelling or severe pain",
  "Acute diabetic foot concerns",
];

/**
 * /foot-care-services "Good to know" (Dec 2026). Answers reuse approved wording from the location FAQs,
 * the advice guides and Adam (couples visits, 6 Dec). Also published as FAQPage structured data.
 */
export const servicesFaqs: { question: string; answer: string; link?: { label: string; href: string } }[] = [
  {
    question: "Can I book just for nail cutting?",
    answer: "Yes. Nail cutting on its own is a perfectly good reason for a visit.",
  },
  {
    question: "What if my problem isn’t listed?",
    answer: "Tell us in your request. We’ll say honestly if it’s one for us.",
  },
  {
    question: "Can someone book for me?",
    answer: "Yes. A relative, carer or support worker can send the request, with the agreement of the person having care.",
  },
  {
    question: "Can the visit go at my own pace?",
    answer: "Yes. Tell us about anxiety, mobility or other needs and we’ll plan around them. Someone can sit with you, too.",
    link: { label: "Accessible foot care guide", href: "/advice/foot-care-visits-learning-disabilities-carers-guide" },
  },
  {
    question: "Can two of us be seen together?",
    answer: "Yes. Couples visits have no travel charge.",
  },
  {
    question: "Do you charge for travel?",
    answer: "Travel is free under 2 miles. Further away there’s a small fee, which we confirm before you book.",
  },
  {
    question: "Do you help with diabetic feet?",
    answer: "Yes. Circulation and sensation are checked at your first visit and reviews. Urgent problems need your GP.",
  },
  {
    question: "How do I pay?",
    answer: `${payment.charAt(0).toUpperCase()}${payment.slice(1)}.`,
  },
];
