export const SITE_URL = "https://foot-plus.co.uk";
export const BUSINESS_ID = `${SITE_URL}/#organization`;
export const BRISTOL_BUSINESS_ID = `${SITE_URL}/locations/bristol#medicalbusiness`;
export const ADAM_ID = `${SITE_URL}/locations/bristol#adam-james`;
export const SOUTHAMPTON_BUSINESS_ID = `${SITE_URL}/locations/southampton#medicalbusiness`;
export const KATIE_ID = `${SITE_URL}/locations/southampton#katie-preston`;

/**
 * The default link-preview image. Next.js replaces the whole openGraph object when a page sets its own,
 * so every page that sets openGraph must include this, or Facebook picks a random photo from the page.
 */
export const DEFAULT_SOCIAL_IMAGE = {
  url: `${SITE_URL}/images/foot-plus-share.jpg`,
  width: 1200,
  height: 630,
  alt: "Foot+: foot care in your chair, in Bristol and Southampton",
};

/**
 * Square pictures offered to Google as each page's search thumbnail (see PreferredImage). Text-free
 * practitioner portraits, as Google advises against logos or text here. Source: docs/04-brand-and-promo/templates/share/.
 */
export const searchImages = {
  both: `${SITE_URL}/images/foot-plus-practitioners.jpg`,
  bristol: `${SITE_URL}/images/adam-james-square.jpg`,
  southampton: `${SITE_URL}/images/katie-preston-square.jpg`,
};

/** Square logo for structured data (Google shows it on white, so not the white master SVG). */
export const LOGO_IMAGE = `${SITE_URL}/images/foot-plus-logo.png`;

// Advice pages share one stable, absolute social image so link unfurls are consistent.
export const ADVICE_SOCIAL_IMAGE = `${SITE_URL}/images/foot-plus-advice-share.jpg`;
export const ADVICE_SOCIAL_IMAGE_ALT = "Foot+ Advice";
export const ADVICE_SOCIAL_IMAGE_METADATA = {
  url: ADVICE_SOCIAL_IMAGE,
  width: 1200,
  height: 630,
  alt: ADVICE_SOCIAL_IMAGE_ALT,
};

export const bookingHref = "/book";
export const phoneDisplay = "07380 301555";
export const phoneHref = "tel:+447380301555";

/** Each location has its own number. Bristol's is also the general Foot+ number above. */
export const locationPhones = {
  bristol: { display: phoneDisplay, href: phoneHref, e164: "+447380301555" },
  southampton: { display: "07564 614967", href: "tel:+447564614967", e164: "+447564614967" },
} as const;

/** Southampton pages (location pages and town-specific service pages) get Katie's number; everything else gets the general one. */
export type PhoneLocation = keyof typeof locationPhones;

/** Which location a page belongs to, or null for shared pages (home, services, prices…) that serve both. */
export function phoneLocationForPath(pathname: string | null): PhoneLocation | null {
  for (const slug of ["bristol", "southampton"] as const) {
    if (pathname?.startsWith(`/locations/${slug}`) || pathname?.endsWith(`-${slug}`) || pathname === `/card/${slug}`) return slug;
  }
  return null;
}

export function phoneForPath(pathname: string | null) {
  if (pathname?.startsWith("/locations/southampton") || pathname?.endsWith("-southampton") || pathname === "/card/southampton") {
    return locationPhones.southampton;
  }
  return locationPhones.bristol;
}
export const emailDisplay = "hello@foot-plus.co.uk";
export const emailHref = `mailto:${emailDisplay}`;

/** Each location has its own inbox. Its location pages and town-specific service pages use it instead of the general one. */
/** Foot+ Bristol referral forms in Splose (Adam's account). Referrals land in his waitlist; Southampton keeps /book. */
export const bristolReferralForms = {
  professional: "https://foot-plus.splose.com/public-form/bad9fd9f-76fd-463a-92e7-73089ebe4433",
  careHome: "https://foot-plus.splose.com/public-form/74e52abb-30b7-4853-8e5a-b058b2a85e2b",
  // Patient document for one care home resident. Has no phone or email question, so Splose has nowhere to send reminders.
  careHomeResident: "https://foot-plus.splose.com/public-form/6573a955-2750-43e4-bd13-25bf032bda5f",
} as const;

export const locationEmails = {
  bristol: { display: "bristol@foot-plus.co.uk", href: "mailto:bristol@foot-plus.co.uk", label: "Email Foot+ Bristol", heading: "Bristol enquiries" },
  southampton: { display: "southampton@foot-plus.co.uk", href: "mailto:southampton@foot-plus.co.uk", label: "Email Foot+ Southampton", heading: "Southampton enquiries" },
} as const;

export function emailForPath(pathname: string | null) {
  // Location pages, plus town-specific service pages such as /toenail-cutting-bristol.
  if (pathname?.startsWith("/locations/bristol") || pathname?.endsWith("-bristol")) return locationEmails.bristol;
  if (pathname?.startsWith("/locations/southampton") || pathname?.endsWith("-southampton")) return locationEmails.southampton;
  return { display: emailDisplay, href: emailHref, label: "Email Foot+", heading: "General enquiries" };
}
export const bristolWhatsAppHref = `https://wa.me/447380301555?text=${encodeURIComponent("Hi Adam, I’d like to enquire about a Foot+ Bristol home visit. My postcode is")}`;
export const southamptonWhatsAppHref = `https://wa.me/447564614967?text=${encodeURIComponent("Hi Katie, I’d like to enquire about a Foot+ Southampton home visit. My postcode is")}`;

/** Place names shown on the location pages' coverage wall. */
/**
 * Public profiles of the same business elsewhere. Used as schema.org `sameAs`, which tells
 * search engines and AI assistants that these listings and this site are one business.
 * Add Bing Places and Apple Maps links here once those listings are live.
 */
export const facebookUrl = "https://www.facebook.com/profile.php?id=61586341484139";
export const businessProfiles = {
  bristol: [
    "https://maps.google.com/maps?cid=6111773793229409736",
    "https://share.google/MinQI5l61up6bKj7H",
    "https://bcpasw.co.uk/directory/foot-bristol/",
    // HousingCare directory (published 2 Dec 2026).
    "https://housingcare.org/service/ser-info-foot-bristol-foot-care-at-home-16773",
  ],
  southampton: [
    "https://share.google/u2rQi70oqemsMhsK1",
    // Southampton City Council directory of support services (live 2 Dec 2026).
    "https://www.southampton.gov.uk/directory/service/9619",
    // HousingCare directory (published 3 Dec 2026).
    "https://housingcare.org/service/ser-info-foot-southampton-foot-care-at-home-16776",
  ],
};

export const coveragePlaces = {
  bristol: [
    "City Centre", "Harbourside", "Clifton", "Hotwells", "Redland", "Cotham", "Stokes Croft", "Bishopston", "Horfield",
    "Ashley Down", "Filton", "Henleaze", "Westbury-on-Trym", "Bedminster", "Southville", "Knowle", "Brislington",
    "Totterdown", "Fishponds", "Stoke Gifford", "Kingswood", "Keynsham",
  ],
  // From the Foot+ Southampton Google Business Profile service area.
  southampton: [
    "Bassett", "Shirley", "Bitterne", "Lordshill", "Lordswood", "Maybush", "Millbrook", "Portswood", "Swaythling",
    "Nursling", "Rownhams", "Chilworth", "North Baddesley", "Romsey", "Chandler’s Ford", "Totton", "Eling",
  ],
};

export const serviceAreas = [
  {
    region: "Central Bristol",
    places:
      "City Centre, Harbourside, Clifton, Hotwells, Redland, Cotham, and Stokes Croft.",
  },
  {
    region: "North Bristol",
    places:
      "Bishopston, Horfield, Ashley Down, Filton, Henleaze, and Westbury-on-Trym.",
  },
  {
    region: "South Bristol",
    places: "Bedminster, Southville, Knowle, Brislington, and Totterdown.",
  },
  {
    region: "Surrounding areas",
    places:
      "Fishponds, Stoke Gifford, Kingswood, Keynsham, and nearby towns by request.",
  },
];

export const prices = [
  {
    name: "New Patient Appointment",
    price: "£60",
    description:
      "An initial appointment covering relevant health information, foot-health observations and appropriate routine treatment.",
  },
  {
    name: "Routine Appointment (45 minutes)",
    price: "£55",
    description:
      "An ongoing treatment appointment focused on maintaining foot health, comfort, and mobility.",
  },
];

export const paymentMethods = ["cash", "card", "cheque", "bank transfer"];
