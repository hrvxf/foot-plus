import FootPlusLogoMark from "../site/FootPlusLogoMark";

/*
 * A made-up visit summary, laid out like the one a care home gets after a visit: logo, "Visit summary.",
 * seen / declined / not seen, then each resident's name and note. Tilted on a second sheet so it reads as
 * paper on the page. The residents are invented (no real names or details). The sheet is aria-hidden and
 * described once by the caption, so screen readers aren't read a list of fake people. Uses the generic
 * logo because the care homes page serves both locations.
 */

const residents = [
  {
    name: "Margaret Ellis",
    note: "Nails cut and filed, thick nails reduced. Emollient applied. Advice given: moisturise daily, check feet daily. Dry skin on both heels, softening well since last visit. No concerns found.",
  },
  {
    name: "Arthur Penn",
    note: "Nails cut and filed, some nails filed only. Priority was length, thickness next visit. Moisture built up between the toes: please dry carefully after washing to help prevent fungal infection.",
    next: "Full foot care appointment recommended",
  },
  {
    name: "Dorothy Hale",
    note: "Nails cut and filed. Hard skin reduced on the right heel. Apply emollient twice daily. Slight redness on the left little toe, likely from footwear. No concern, staff to check daily.",
    // Only on larger screens, so the sheet still fits one phone screen.
    wide: true,
  },
];

export const sampleCounts = { seen: 8, declined: 2, notSeen: 1 };

export default function VisitSummarySample({
  className = "",
  counts = sampleCounts,
  closeClassName = "",
}: {
  className?: string;
  /** Shown numbers; a parent can pass in-between values while it counts them up. */
  counts?: typeof sampleCounts;
  /** Extra classes for the closing line, e.g. a narrower measure when the sheet runs off the page edge. */
  closeClassName?: string;
}) {
  return (
    <figure className={`relative mx-auto w-full max-w-[19rem] py-3 sm:max-w-[22rem] lg:max-w-[25rem] ${className}`}>
      <figcaption className="sr-only">
        An example of the written summary we leave after each visit, with a note for every resident. The residents shown are invented.
      </figcaption>
      <div aria-hidden="true" className="relative">
        <div className="absolute inset-0 translate-x-1 translate-y-1.5 rotate-[3.2deg] rounded-[3px] bg-white shadow-[0_0_0_1px_#d6dcd7,0_14px_26px_-16px_rgba(36,48,40,0.45)]" />
        <div className="relative -rotate-[2.4deg] rounded-[3px] bg-white px-4 pb-5 pt-4 text-left shadow-[0_0_0_1px_#cdd5cf,0_26px_44px_-24px_rgba(36,48,40,0.6)] sm:px-5 sm:pt-5 lg:px-6 lg:pb-6 lg:pt-6">
          <div className="flex items-start justify-between border-b-[2px] border-brand-sage pb-3">
            <FootPlusLogoMark className="h-[34px] w-auto text-brand-sage lg:h-[42px]" title="" />
            <span className="pt-1 text-[0.5625rem] text-[#7a847d] lg:text-[0.625rem]">foot-plus.co.uk</span>
          </div>

          <p className="mt-3 font-heading text-[1.375rem] font-bold leading-none tracking-[-0.02em] text-brand-sage lg:mt-4 lg:text-[1.75rem]">
            Visit summary.
          </p>

          <div className="mt-3 flex gap-4 border-y border-[#e2e6e2] py-2 text-[0.625rem] text-[#6a746d] lg:text-[0.6875rem]">
            <span><b className="text-[0.8125rem] font-semibold text-brand-sageDeep lg:text-[0.9375rem] tabular-nums">{counts.seen}</b> seen</span>
            <span><b className="text-[0.8125rem] font-semibold text-brand-sageDeep lg:text-[0.9375rem] tabular-nums">{counts.declined}</b> declined</span>
            <span><b className="text-[0.8125rem] font-semibold text-brand-sageDeep lg:text-[0.9375rem] tabular-nums">{counts.notSeen}</b> not seen</span>
          </div>

          <p className="mt-3 text-[0.6875rem] font-semibold text-[#1f2a25] lg:text-[0.75rem]">Residents</p>
          <ul>
            {residents.map((resident) => (
              <li key={resident.name} className={`border-b border-[#e9ece9] py-2 ${resident.wide ? "hidden lg:block" : ""}`}>
                <p className="text-[0.6875rem] font-semibold text-[#1f2a25] lg:text-[0.75rem]">{resident.name}</p>
                <p className="mt-0.5 text-[0.625rem] leading-[1.45] text-[#4c5650] lg:text-[0.6875rem]">{resident.note}</p>
                {resident.next ? <p className="mt-1 text-[0.5625rem] text-brand-sageDark lg:text-[0.625rem]">Next: {resident.next}</p> : null}
              </li>
            ))}
          </ul>

          <div className="mt-3 border-t-[2px] border-brand-sage pt-3">
            <p className={`font-heading text-[0.9375rem] font-semibold leading-[1.25] text-brand-sageDeep lg:text-[1.0625rem] ${closeClassName}`}>
              Nothing to chase. Every resident written up and left with you.
            </p>
          </div>
        </div>
      </div>
    </figure>
  );
}
