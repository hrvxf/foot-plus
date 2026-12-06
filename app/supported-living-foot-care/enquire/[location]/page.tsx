import type { Metadata } from "next";
import { notFound } from "next/navigation";

import CareEnquiryForm, { type CareLocation } from "../../../components/care/CareEnquiryForm";
import { SITE_URL } from "../../../lib/site";

// The same enquiry as the sheet on the care page, as a page of its own: the link behind each card, so it works
// without JavaScript. A form, not a search landing page: /supported-living-foot-care is the page that should rank.
const areas: Record<CareLocation, { area: string; who: string }> = {
  bristol: { area: "Bristol", who: "Adam" },
  southampton: { area: "Southampton", who: "Katie" },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return (Object.keys(areas) as CareLocation[]).map((location) => ({ location }));
}

export async function generateMetadata({ params }: { params: Promise<{ location: string }> }): Promise<Metadata> {
  const { location } = await params;
  const entry = areas[location as CareLocation];
  if (!entry) return {};
  return {
    title: `Care home enquiry | Foot+ ${entry.area}`,
    description: `Tell ${entry.who} about your care home and the residents who need foot care.`,
    alternates: { canonical: `${SITE_URL}/supported-living-foot-care/enquire/${location}` },
    robots: { index: false, follow: true },
  };
}

export default async function CareHomeEnquiryPage({ params }: { params: Promise<{ location: string }> }) {
  const { location } = await params;
  if (!(location in areas)) notFound();
  return (
    <section data-care-page className="bg-care-bg text-care-ink">
      <div className="mx-auto w-full max-w-md px-6 pb-16 pt-8 md:pb-24 md:pt-14">
        <CareEnquiryForm location={location as CareLocation} layout="page" />
      </div>
    </section>
  );
}
