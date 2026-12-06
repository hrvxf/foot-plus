// Content for /foot-care-services. Wording is drawn from approved copy on the treatment
// and location pages, summarised for this hub. House style: no em dashes.
//
// Kept deliberately short: the detail for each treatment lives on its own page,
// and safety, pricing and adapted-visit information each appear once on this page.

import { prices } from "./site";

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
  /** "What it is", in plain words. `summary` is "What we do". */
  is: string;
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
    is: "Nails that are hard to reach or cut yourself.",
    summary: "Nails trimmed and filed to a comfortable length, for anyone who finds reaching or cutting them difficult.",
    link: { label: "Toenail cutting", href: "/toenail-cutting" },
  },
  {
    id: "thickened-nails",
    group: "nails",
    icon: "thick",
    title: "Thickened or difficult nails",
    short: "Thick nails",
    is: "Thick or ridged nails that are hard to cut.",
    summary: "Thick or ridged nails carefully reduced so they are easier to manage and more comfortable in shoes.",
    link: { label: "Thick nails guide", href: "/advice/thickened-toenails-causes-treatment-and-when-to-worry" },
  },
  {
    id: "ingrown-toenails",
    group: "nails",
    icon: "ingrown",
    title: "Ingrown toenails",
    short: "Ingrown nails",
    is: "A nail edge pressing into the skin.",
    summary: "Nail edges pressing into the skin carefully cut back to ease the pain, without surgery. If a toe looks infected, we will point you to your GP.",
  },
  {
    id: "fungal-nails",
    group: "nails",
    icon: "fungal",
    title: "Fungal nails",
    short: "Fungal nails",
    is: "Thick, discoloured nails.",
    summary: "Thick, discoloured nails reduced and kept comfortable, with advice on treatments to use between visits.",
  },
  {
    id: "corns",
    group: "skin",
    icon: "corn",
    title: "Corns",
    short: "Corns",
    is: "A small, sharp, tender spot of hard skin.",
    summary: "Sharp, tender spots of hard skin assessed and reduced, with advice on easing the pressure behind them.",
    link: { label: "Corn treatment", href: "/corn-treatment" },
  },
  {
    id: "hard-skin",
    group: "skin",
    icon: "skin",
    title: "Hard skin and callus",
    short: "Hard skin",
    is: "Rough, thick skin on heels and pressure points.",
    summary: "Rough skin and callus on heels and pressure points safely reduced, with simple tips to slow it coming back.",
    link: { label: "Hard skin and callus removal", href: "/hard-skin-and-callus" },
  },
  {
    id: "cracked-heels",
    group: "skin",
    icon: "heel",
    title: "Cracked heels",
    short: "Cracked heels",
    is: "Dry heel skin that splits.",
    summary: "Dry, split heel skin treated, plus an easy moisturising routine to keep heels comfortable.",
    link: { label: "Cracked heel care", href: "/cracked-heels" },
  },
  {
    id: "verrucas",
    group: "skin",
    icon: "verruca",
    title: "Verrucas",
    short: "Verrucas",
    is: "A small growth on the sole, easy to mix up with a corn.",
    summary: "Verrucas on the foot looked at and treated, with advice on stopping them spreading.",
    link: { label: "Corn or verruca?", href: "/advice/corn-callus-or-verruca" },
  },
  {
    id: "athletes-foot",
    group: "skin",
    icon: "athlete",
    title: "Athlete’s foot",
    short: "Athlete’s foot",
    is: "Itchy, peeling skin between the toes.",
    summary: "Itchy, peeling skin between the toes checked, with advice on treating it and keeping it from coming back.",
  },
  {
    id: "fingernails",
    group: "nails",
    icon: "nail",
    title: "Fingernail cutting",
    short: "Fingernails",
    is: "Hard to manage your hands too?",
    summary: "Cut and filed in the same visit, at no extra cost. Just ask.",
  },
  {
    id: "foot-health-checks",
    group: "check",
    icon: "check",
    title: "Foot-health checks",
    short: "Foot checks",
    is: "A look at your skin and nails, and your circulation and sensation.",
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
