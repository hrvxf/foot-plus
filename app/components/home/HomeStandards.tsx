import StandardsSpotlight from "../about/StandardsSpotlight";
import { homeStandards } from "../../lib/home";
import StandardsStage from "./StandardsStage";

/** "The Foot+ standard", moved from /about (Nov 2026) when that page folded into the location pages. */
export default function HomeStandards() {
  return (
    <>
      {/* Phones and tablets: the faded list with the nearest line lit. */}
      <section className="mx-auto max-w-2xl px-[22px] pb-10 pt-14 text-center md:pt-20 lg:hidden" aria-labelledby="standard-heading">
        <h2 id="standard-heading" className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-sageDark">
          The Foot+ standard
        </h2>
        <StandardsSpotlight standards={homeStandards} />
      </section>
      {/* Large screens: a pinned green stage, one standard at a time. */}
      <section className="hidden lg:block" aria-label="The Foot+ standard">
        <StandardsStage standards={homeStandards} />
      </section>
    </>
  );
}
