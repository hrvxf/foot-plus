import "server-only";

import {
  FREE_UP_TO_MILES,
  STANDARD_UP_TO_MILES,
  travelBandFor,
  type TravelBaseKey,
  type TravelEstimate,
} from "./travel";

/**
 * SERVER ONLY. The practitioners' bases are home addresses, so their coordinates must
 * never reach the browser. Client code gets estimates through `/api/travel`, which
 * rounds the distance so the base can't be worked out from a few lookups.
 *
 * Driving distance is estimated as straight-line distance × ROAD_FACTOR. Measured routes
 * from the Bristol base came out at 1.28–1.57× the straight line, so 1.4 is a fair middle.
 * Adam confirmed in Nov 2026 that the resulting Southampton distances are correct too.
 */
function readBase(value: string | undefined): { lat: number; lng: number } | null {
  const [lat, lng] = (value ?? "").split(",").map((part) => Number(part.trim()));
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
}

/** "lat,lng" for each base, set in Vercel's environment variables (never committed). */
const bases: Record<TravelBaseKey, { lat: number; lng: number } | null> = {
  bristol: readBase(process.env.TRAVEL_BASE_BRISTOL),
  southampton: readBase(process.env.TRAVEL_BASE_SOUTHAMPTON),
};

const ROAD_FACTOR = 1.4;
const BORDERLINE_MARGIN_MILES = 0.3;

function straightLineMiles(lat: number, lng: number, base: { lat: number; lng: number }) {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat - base.lat);
  const dLng = toRad(lng - base.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(base.lat)) * Math.cos(toRad(lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 3958.8 * Math.asin(Math.sqrt(h));
}

/** Band and borderline use the exact distance; the returned miles are rounded to 0.5. */
export function estimateTravel(lat: number, lng: number, base: TravelBaseKey = "bristol"): TravelEstimate | null {
  const from = bases[base];
  if (!from) return null;
  const exact = straightLineMiles(lat, lng, from) * ROAD_FACTOR;
  const borderline = [FREE_UP_TO_MILES, STANDARD_UP_TO_MILES].some(
    (threshold) => Math.abs(exact - threshold) <= BORDERLINE_MARGIN_MILES
  );
  return { roadMiles: Math.round(exact * 2) / 2, band: travelBandFor(exact), borderline };
}

/** Looks up a full postcode's coordinates via the free postcodes.io API. */
export async function lookupPostcode(postcode: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const response = await fetch(
      `https://api.postcodes.io/postcodes/${encodeURIComponent(postcode.replace(/\s+/g, ""))}`,
      { next: { revalidate: 86400 } }
    );
    if (!response.ok) return null;
    const data = (await response.json()) as {
      result?: { latitude: number | null; longitude: number | null };
    };
    const { latitude, longitude } = data.result ?? {};
    return typeof latitude === "number" && typeof longitude === "number"
      ? { lat: latitude, lng: longitude }
      : null;
  } catch {
    return null;
  }
}
