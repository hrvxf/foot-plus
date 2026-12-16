// Foot+ Google reviews, kept per location (each location has its own Google profile).
//
// Where they show:
// - Homepage and booking page: "all", one combined Foot+ rating and a mix of
//   reviews, with no location names.
// - Location pages: only that location's reviews.
//
// Adding a review:
// - Copy the wording exactly from Google. Only trim with "…" where the cut
//   doesn't change the meaning. Never reword it.
// - Use first name + last initial, and the month it was posted.
// - Update that location's `rating` (count and average) at the same time.
// - Leave out reviews that share someone else's health details unless they've
//   agreed to it being used here.
//
// Protected titles: reviews that call a practitioner a "chiropodist" or
// "podiatrist" must not be quoted as written, because on our own site it can
// read as though we're using a protected title. The build fails if one slips
// in. Either leave the review out, or trim that part with "…".
//
// Switching a location on: set `enabled: true`. Wait until it has about three
// reviews; "1 Google review" can look weaker than no rating at all.
//
// The rating (count and average) is updated from Google automatically every day
// (.github/workflows/google-reviews.yml), for locations with a `placeId`. Review
// text is still added by hand, as above.

export type Review = {
  name: string;
  /** ISO month, e.g. "2026-10" */
  month: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  /**
   * Optional one-sentence cut of `text` for tight spaces (the rotating home page
   * proof line). Give one to any review longer than a sentence or two. Same
   * rules as `text`: exact wording, "…" where it has been trimmed.
   */
  excerpt?: string;
  /**
   * Optional short phrase to pick out in the review (sage highlight). Must appear
   * word for word in `text` (and in `excerpt`, if it has one); the build fails if not.
   */
  highlight?: string;
};

/**
 * Review shown on /supported-living-foot-care, under "Our experience". Sheena B. agreed
 * to it being used there (it mentions her son's autism; Adam asked her on 23 Nov 2026).
 * Her Google review (Jul 2026), word for word; only the spaces before punctuation and a
 * closing emoji were tidied. The section hides itself if this is set back to null.
 */
export const careSettingsReview: Review | null = {
  name: "Sheena B.",
  month: "2026-07",
  rating: 5,
  text: "I highly recommend Adam James. He came to help my severely autistic adult son who was suffering with very uncomfortable feet! Adam showed patience, kindness, sensitivity and expertise which is exactly what was needed. He helped my son’s feet on to the road to healing in just one session. Amazing skills",
  highlight: "patience, kindness, sensitivity and expertise",
};

export type ReviewLocation = "bristol" | "southampton";
export type ReviewScope = ReviewLocation | "all";

type LocationReviews = {
  label: string;
  enabled: boolean;
  /** Google place ID, used by the daily sync. Empty skips this location. */
  placeId: string;
  /**
   * Exact Google listing name. If `placeId` is empty, the daily sync looks the
   * listing up by this name and fills `placeId` in.
   */
  placeName?: string;
  rating: { average: number; count: number };
  /** When the count and average were last checked against Google. */
  checked: string;
  readUrl: string;
  writeUrl: string;
  /** In display order: the first ones shown are the strongest. */
  reviews: Review[];
};

export const reviewLocations: Record<ReviewLocation, LocationReviews> = {
  bristol: {
    label: "Bristol",
    enabled: true,
    placeId: "ChIJocFh7_g3GqERyA37JOJh0VQ",
    rating: { average: 5.0, count: 13 },
    checked: "2026-12-16",
    readUrl: "https://maps.google.com/maps?cid=6111773793229409736",
    writeUrl: "https://search.google.com/local/writereview?placeid=ChIJocFh7_g3GqERyA37JOJh0VQ",
    // Sheena B. (Jul 2026) is shown on /supported-living-foot-care only (careSettingsReview);
    // she agreed to it being used there.
    reviews: [
      {
        // Posted by Jay on behalf of their mum.
        name: "Jay T.",
        month: "2026-11",
        rating: 5,
        text: "We cannot recommend Adam highly enough! He provides a wonderful home foot care service for my mum, and from the very first visit, his friendly, caring and professional approach has really stood out. Adam is incredibly kind, patient and attentive, always taking the time to make sure Mum feels comfortable, listened to and well looked after. It is clear that her wellbeing is genuinely at the heart of everything he does, and he goes above and beyond to provide a service that is not only professional but also personal and reassuring. Having someone you can trust to care for a loved one is so important, and Adam certainly provides that peace of mind. His warm nature and genuine compassion makes all the difference. We are so grateful for the care he provides and would wholeheartedly recommend his services to anyone looking for friendly, reliable and compassionate foot care in the comfort of their own home. Thank you, Adam, for the wonderful work you do!",
        excerpt: "… Having someone you can trust to care for a loved one is so important, and Adam certainly provides that peace of mind. …",
        highlight: "peace of mind",
      },
      {
        // Posted by Andrea for her mum.
        name: "Andrea W.",
        month: "2026-12",
        rating: 5,
        text: "I found Adam on-line for my mother who is 84 and lives in Clifton, Bristol. She needs care. I live in France but came over the week of the appointment. He cut her complicated nails, gave advice, cleansed and moisturised, all with great care and humour. Highly recommend!",
        excerpt: "… He cut her complicated nails, gave advice, cleansed and moisturised, all with great care and humour. Highly recommend!",
        highlight: "great care and humour",
      },
      {
        // Posted by a parent for their son; Google name shown as given.
        name: "blocky ninja9",
        month: "2026-12",
        rating: 5,
        text: "Adam provided excellent care for my 13-year-old son with ASD during a home visit for ingrown toenails. He was calm, patient, and respectful, which made my son feel comfortable right away. The treatment was done carefully and made a big difference straight away. I’d happily recommend Adam to other families.",
        excerpt: "Adam provided excellent care for my 13-year-old son with ASD during a home visit for ingrown toenails. He was calm, patient, and respectful …",
        highlight: "calm, patient, and respectful",
      },
      {
        name: "Hazel W.",
        month: "2026-12",
        rating: 5,
        text: "I had a lovely visit this morning from Adam to my wee flat in Bishopston in Bristol. At 79 I now find I can't cut my own toe nails. The hour passed so quickly with interesting conversation and now I have toes and feet that feel really fresh and beautifully tidy nails!",
        excerpt: "… The hour passed so quickly with interesting conversation and now I have toes and feet that feel really fresh and beautifully tidy nails!",
        highlight: "beautifully tidy nails",
      },
      {
        name: "Sara C.",
        month: "2026-08",
        rating: 5,
        text: "Adam has been really helpful and dedicated, sorting my elderly Father in Laws feet out. He is very patient and kind and I would highly recommend him.",
        excerpt: "… He is very patient and kind and I would highly recommend him.",
        highlight: "very patient and kind",
      },
      {
        // Posted by Donna on behalf of her dad, a client without a Google account.
        name: "Donna W.",
        month: "2026-11",
        rating: 5,
        text: "This is on behalf of my dad Roger Willcox who is a client of Adam's. (My dad doesn't have a Google account). My dad would like to say he has found Adam to be friendly, helpful, courteous & always up for a chat. He is always on time. He knows his job. Nothing is too much trouble for him. My dad is very happy with the service Adam provides & would highly recommend him to anyone. His feet have never looked so good!",
        excerpt: "… My dad is very happy with the service Adam provides & would highly recommend him to anyone. His feet have never looked so good!",
        highlight: "His feet have never looked so good!",
      },
      {
        name: "Helen R.",
        month: "2026-11",
        rating: 5,
        // Two typos trimmed with "…" ("made me a my neighbour", "Foot+ Bristol annd Adam's").
        text: "Having had difficulties finding a mobile foot care practitioner for my elderly neighbour, I was thrilled to come across Foot+ website. It was incredibly simple to navigate and to find all the information I needed. Having sent a request through the website, I had a message from Foot+ almost immediately to arrange a time and date for an appointment. Adam visited today for the first session and worked wonders on my neighbour’s feet. Adam was professional and friendly, knowledgeable and made … my neighbour feel very comfortable. I would highly recommend Foot+ Bristol …",
        excerpt: "… Adam visited today for the first session and worked wonders on my neighbour’s feet. …",
        highlight: "worked wonders on my neighbour’s feet",
      },
      {
        name: "Martyn H.",
        month: "2026-07",
        rating: 5,
        text: "Adam visited me this morning. I found him very polite and considerate. I was impressed by his expertise and the reassuring manner in which he carried out the treatment. I will definitely contact him again for any further treatment I need. Top marks!!!",
        excerpt: "… I was impressed by his expertise and the reassuring manner in which he carried out the treatment. …",
        highlight: "the reassuring manner",
      },
      {
        name: "Joan K.",
        month: "2026-10",
        rating: 5,
        // Original sentence mentioning "chiropodist" trimmed (protected title).
        text: "Adam was friendly and professional and delivered an excellent service. … Highly recommended.",
        excerpt: "Adam was friendly and professional and delivered an excellent service. …",
        highlight: "an excellent service",
      },
      {
        name: "Harry B.",
        month: "2026-02",
        rating: 5,
        text: "Requested services for callus remove and general foot care. Great and attentive service. Will book again.",
        excerpt: "… Great and attentive service. Will book again.",
        highlight: "Great and attentive service",
      },
      {
        name: "Dunnerz",
        month: "2026-08",
        rating: 5,
        text: "Adam was great and very happy with the finished product! Thanks!",
        highlight: "Adam was great",
      },
    ],
  },
  southampton: {
    label: "Southampton",
    enabled: false,
    // Filled in by the daily sync from `placeName`.
    placeId: "",
    placeName: "Foot+ Southampton",
    rating: { average: 5.0, count: 1 },
    checked: "2026-12-10",
    // Add Foot+ Southampton's Google profile and review links when it has a listing.
    readUrl: "",
    writeUrl: "https://g.page/r/CSxFOLYdDyIoEBM/review",
    // While `enabled` is false, the first review here shows on the Southampton page
    // without a rating or count (FirstReview). It gives way to the full section once switched on.
    reviews: [
      {
        name: "Zoe F.",
        month: "2026-12",
        rating: 5,
        text: "Absolutely incredible service from Katie. She made me feel instantly at ease and answered all questions I had in a professional and knowledgable manner. I will definitely be using this service for all my future foot needs. Thank you Katie!",
        excerpt: "… She made me feel instantly at ease and answered all questions I had in a professional and knowledgable manner. …",
        highlight: "instantly at ease",
      },
    ],
  },
};

const PROTECTED_TITLES = /chiropod|podiatr/i;

for (const [key, location] of Object.entries(reviewLocations)) {
  for (const review of location.reviews) {
    if (PROTECTED_TITLES.test(`${review.text} ${review.excerpt ?? ""}`)) {
      throw new Error(
        `${key} review from ${review.name} mentions a protected title (chiropodist/podiatrist). ` +
          `Leave it out or trim that part with "…" (see app/lib/reviews.ts).`
      );
    }
    if (
      review.highlight &&
      (!review.text.includes(review.highlight) ||
        (review.excerpt && !review.excerpt.includes(review.highlight)))
    ) {
      throw new Error(
        `${key} review from ${review.name}: highlight "${review.highlight}" must appear word for word in its text and excerpt.`
      );
    }
  }
}

function locationsFor(scope: ReviewScope) {
  const keys: ReviewLocation[] = scope === "all" ? ["bristol", "southampton"] : [scope];
  return keys
    .map((key) => ({ key, ...reviewLocations[key] }))
    .filter((location) => location.enabled && location.rating.count > 0);
}

/** Combined rating, weighted by each location's review count. Null if nothing to show. */
export function getRating(scope: ReviewScope) {
  const locations = locationsFor(scope);
  const count = locations.reduce((sum, location) => sum + location.rating.count, 0);
  if (!count) return null;
  const average =
    locations.reduce((sum, location) => sum + location.rating.average * location.rating.count, 0) /
    count;
  return { average: Math.round(average * 10) / 10, count };
}

/** "Rated 5★ on Google. " for search snippets, or "" when there's no strong rating to show. */
export function googleRatingLine(scope: ReviewScope) {
  const rating = getRating(scope);
  if (!rating || rating.average < 4.5) return "";
  const stars = rating.average === 5 ? "5" : rating.average.toFixed(1);
  return `Rated ${stars}★ on Google. `;
}

/** Reviews to show, taking turns between locations so "all" gets a fair mix. */
export function getReviews(scope: ReviewScope, limit = 3) {
  const lists = locationsFor(scope).map((location) => location.reviews);
  const mixed: Review[] = [];
  for (let index = 0; mixed.length < limit && lists.some((list) => index < list.length); index++) {
    for (const list of lists) {
      if (index < list.length && mixed.length < limit) mixed.push(list[index]);
    }
  }
  return mixed;
}

/** A location's first review while it has too few to switch its rating on. Null once it's on. */
export function getFirstReview(location: ReviewLocation) {
  const { enabled, reviews } = reviewLocations[location];
  return enabled ? null : (reviews[0] ?? null);
}

/** Google links for each location in scope (one per location). */
export function getReviewLinks(scope: ReviewScope) {
  return locationsFor(scope)
    .filter((location) => location.readUrl)
    .map(({ key, label, readUrl, writeUrl }) => ({ key, label, readUrl, writeUrl }));
}

/**
 * Where "leave a review" goes for a location: its Google review form, or a Google
 * Maps search for the listing until its `writeUrl` is filled in.
 */
export function getWriteReviewUrl(location: ReviewLocation, displayName: string) {
  const { writeUrl } = reviewLocations[location];
  if (writeUrl) return writeUrl;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(displayName)}`;
}

export function formatReviewMonth(month: string) {
  const [year, m] = month.split("-").map(Number);
  return new Date(Date.UTC(year, m - 1, 1)).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
