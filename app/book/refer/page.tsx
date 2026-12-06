import type { Metadata } from "next";
import { Suspense } from "react";

import { SITE_URL } from "../../lib/site";
import ReferralEnquiry from "./ReferralEnquiry";

// A form, not a landing page: /book is the page people find. Kept out of search.
export const metadata: Metadata = {
  title: "Let Adam know | Foot+ Bristol",
  description: "Tell Adam that someone in Bristol needs foot care. You don't need all the details.",
  alternates: { canonical: `${SITE_URL}/book/refer` },
  robots: { index: false, follow: true },
};

export default function ReferPage() {
  return (
    <section className="bg-brand-offwhite">
      <div className="mx-auto w-full max-w-md px-6 pb-16 pt-8 md:pb-24 md:pt-14">
        <Suspense fallback={<p className="text-sm text-brand-muted">Loading…</p>}>
          <ReferralEnquiry />
        </Suspense>
      </div>
    </section>
  );
}
