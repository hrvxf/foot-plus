/**
 * Foot+ travel fees, by driving distance from each location's base.
 *
 * Fee rule (from Adam, same for both locations): up to 2 road miles free,
 * 2–7 road miles £5, 7+ road miles £10+.
 *
 * PRIVACY: this file is imported by client components, so everything here ships to
 * visitors' browsers. The bases' coordinates and the distance maths live in
 * `travel-geo.ts` (server only) and are reached through `/api/travel`. Never put a
 * base postcode or coordinates in this file. Only the outward-code labels are public.
 */

export type TravelBaseKey = "bristol" | "southampton";

export const travelBases: Record<TravelBaseKey, { label: string }> = {
  bristol: { label: "BS2" },
  southampton: { label: "SO16" },
};

/** Bristol base label. Kept for the Bristol-only pages that import it. */
export const TRAVEL_BASE = travelBases.bristol;
export const FREE_UP_TO_MILES = 2;
export const STANDARD_UP_TO_MILES = 7;

export type TravelBand = "free" | "standard" | "extended";

export const travelBands: Record<
  TravelBand,
  { fee: string; label: string; range: string }
> = {
  free: { fee: "Free", label: "Free travel", range: `Under ${FREE_UP_TO_MILES} miles` },
  standard: {
    fee: "£5",
    label: "£5 travel",
    range: `${FREE_UP_TO_MILES}–${STANDARD_UP_TO_MILES} miles`,
  },
  extended: {
    fee: "£10+",
    label: "£10+ travel",
    range: `${STANDARD_UP_TO_MILES}+ miles, by arrangement`,
  },
};

/** Which travel band a driving distance falls in (the /prices slider and price builder). */
export function travelBandFor(miles: number): TravelBand {
  if (miles < FREE_UP_TO_MILES) return "free";
  if (miles < STANDARD_UP_TO_MILES) return "standard";
  return "extended";
}

/** One-line summary for copy across the site. */
export const travelSummary = `Travel is free within ${FREE_UP_TO_MILES} miles of our ${TRAVEL_BASE.label} base, £5 up to ${STANDARD_UP_TO_MILES} miles, and £10+ beyond that. Any travel fee is confirmed before you book.`;

/** One-line summary covering both locations, for shared pages such as the home page. */
export const travelSummaryAllLocations = `Travel is free within ${FREE_UP_TO_MILES} miles of your practitioner's base (${travelBases.bristol.label} in Bristol, ${travelBases.southampton.label} in Southampton), £5 up to ${STANDARD_UP_TO_MILES} miles and from £10 beyond.`;

/** Southampton equivalent of `travelSummary`. */
export const southamptonTravelSummary = `Travel is free within ${FREE_UP_TO_MILES} miles of our ${travelBases.southampton.label} base, £5 up to ${STANDARD_UP_TO_MILES} miles, and £10+ beyond that. Any travel fee is confirmed before you book.`;

export type TravelEstimate = {
  /** Road miles, rounded to the nearest half mile before leaving the server. */
  roadMiles: number;
  band: TravelBand;
  /** Close enough to a threshold that the fee could go either way. */
  borderline: boolean;
};

/**
 * Asks the server for a postcode's travel estimate from a location's base.
 * Returns null when the postcode can't be found or the lookup fails.
 */
export async function fetchTravelEstimate(
  postcode: string,
  base: TravelBaseKey,
  signal?: AbortSignal
): Promise<TravelEstimate | null> {
  try {
    const params = new URLSearchParams({ postcode, base });
    const response = await fetch(`/api/travel?${params}`, { signal });
    if (!response.ok) return null;
    return (await response.json()) as TravelEstimate;
  } catch {
    return null;
  }
}
