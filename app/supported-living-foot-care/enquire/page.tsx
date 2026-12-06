import type { Metadata } from "next";

import { SITE_URL } from "../../lib/site";
import CareHomeEnquiry from "./CareHomeEnquiry";

// A form, not a search landing page: /supported-living-foot-care is the page that should rank.
export const metadata: Metadata = {
  title: "Care home enquiry | Foot+ Bristol",
  description: "Tell Adam about your care home and the residents who need foot care.",
  alternates: { canonical: `${SITE_URL}/supported-living-foot-care/enquire` },
  robots: { index: false, follow: true },
};

export default function CareHomeEnquiryPage() {
  return (
    <section className="bg-brand-offwhite">
      <div className="mx-auto w-full max-w-md px-6 pb-16 pt-8 md:pb-24 md:pt-14">
        <CareHomeEnquiry />
      </div>
    </section>
  );
}
