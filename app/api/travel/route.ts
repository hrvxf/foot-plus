import { NextResponse } from "next/server";
import { estimateTravel, lookupPostcode } from "../../lib/travel-geo";
import type { TravelBaseKey } from "../../lib/travel";

const BASES: TravelBaseKey[] = ["bristol", "southampton"];
const POSTCODE = /^[A-Z]{1,2}[0-9][A-Z0-9]?\s?[0-9][A-Z]{2}$/i;

/** Travel estimate for a postcode from a location's base. The base itself never leaves the server. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const postcode = (searchParams.get("postcode") ?? "").trim();
  const base = searchParams.get("base") as TravelBaseKey;
  if (!POSTCODE.test(postcode) || !BASES.includes(base)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const point = await lookupPostcode(postcode);
  if (!point) return NextResponse.json({ error: "Postcode not found" }, { status: 404 });
  const estimate = estimateTravel(point.lat, point.lng, base);
  if (!estimate) return NextResponse.json({ error: "Travel base not configured" }, { status: 503 });
  return NextResponse.json(estimate, {
    headers: { "Cache-Control": "public, s-maxage=86400" },
  });
}
