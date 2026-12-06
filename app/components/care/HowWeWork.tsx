"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

import VisitSummarySample, { sampleCounts } from "./VisitSummarySample";

/*
 * Care settings page "How a visit works": what the home does (three steps) and what we do (four), with the
 * sample visit summary laid across the slate band and running off the page edge.
 *
 * Motion (globals.css, .how-*): once JavaScript arms the section, each part waits hidden until it scrolls into
 * view, then plays. The heading lands in two beats; each step's numeral lights up as it is reached; the slate
 * band glides in (from the right on desktop, from below on phones); the + on the seam pops; the sheet drops onto
 * the band, settles, and its counts tick up; our four lines tick off one by one. Without JavaScript, or with
 * reduced motion, everything is simply shown. Text plays in once; the decorative touches replay when the
 * section comes back after leaving the screen.
 */

const yourPart = [
  { title: "Send a short enquiry", text: "Your home, roughly how many residents and a day that suits. You don't need names yet." },
  { title: "Patient documents and a list", text: "A patient document for each new resident, and a list of who we're seeing." },
  {
    title: "A room and a member of staff",
    text: "A quiet, well-lit room with a sink and a chair for each resident, and someone to bring residents to us.",
  },
];

const ourPart = [
  {
    title: "A planned day, from your list",
    text: "Each resident has their own set time. Anyone who needs longer is booked in for a longer visit next time.",
  },
  { title: "A calm visit at their pace", text: "We explain first. If today isn't the day, we stop and offer again next time." },
  { title: "Concerns flagged straight away", text: "Anything worrying, we tell your staff, so the resident can see their GP." },
  { title: "A summary for your records", text: "Every resident written up, with next steps noted." },
];

const ZERO = { seen: 0, declined: 0, notSeen: 0 };

export default function HowWeWork({ id }: { id: string }) {
  const root = useRef<HTMLElement>(null);
  const [armed, setArmed] = useState(false);
  const [counts, setCounts] = useState(sampleCounts);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    // Only animate what starts below the fold; a section already on screen stays as drawn.
    if (el.getBoundingClientRect().top < window.innerHeight * 0.6) return;

    let tick = 0;
    let countStart = 0;
    let firstBand = true;
    const arm = window.requestAnimationFrame(() => {
      setArmed(true);
      setCounts(ZERO);
    });

    const countUp = (delay: number) => {
      window.clearTimeout(countStart);
      window.clearInterval(tick);
      countStart = window.setTimeout(() => {
        let step = 0;
        tick = window.setInterval(() => {
          step += 1;
          setCounts({
            seen: Math.min(step, sampleCounts.seen),
            declined: Math.min(step, sampleCounts.declined),
            notSeen: Math.min(step, sampleCounts.notSeen),
          });
          if (step >= sampleCounts.seen) window.clearInterval(tick);
        }, 90);
      }, delay);
    };

    // Text and layout (data-in) appear once and then stay, so re-reading is never interrupted.
    // The decorative touches (data-deco: numerals, the +, the ticks, the sheet's counts) replay each time a part
    // comes back after leaving the screen completely.
    const enter = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const part = entry.target as HTMLElement;
          if (part.dataset.deco) continue;
          part.dataset.in = "true";
          part.dataset.deco = "true";
          if (part.dataset.how === "band") {
            // First time, the sheet lands about 1.1s after the band; count once it has.
            countUp(firstBand ? 1100 : 450);
            firstBand = false;
          }
        }
      },
      { rootMargin: "0px 0px -22% 0px" },
    );
    const leave = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const part = entry.target as HTMLElement;
        if (entry.isIntersecting || !part.dataset.deco) continue;
        delete part.dataset.deco;
        if (part.dataset.how === "band") {
          window.clearTimeout(countStart);
          window.clearInterval(tick);
          setCounts(ZERO);
        }
      }
    });
    el.querySelectorAll("[data-how]").forEach((part) => {
      enter.observe(part);
      leave.observe(part);
    });
    return () => {
      window.cancelAnimationFrame(arm);
      window.clearTimeout(countStart);
      window.clearInterval(tick);
      enter.disconnect();
      leave.disconnect();
    };
  }, []);

  return (
    <section
      ref={root}
      id={id}
      aria-labelledby={`${id}-heading`}
      data-armed={armed || undefined}
      className="how scroll-mt-24 overflow-x-clip pt-14 md:pt-20 lg:pt-28"
    >
      <h2
        id={`${id}-heading`}
        data-how="heading"
        className="mx-auto max-w-xl px-[22px] text-center font-heading text-[2.25rem] font-bold leading-[1.02] tracking-[-0.03em] md:text-5xl lg:max-w-[1200px] lg:px-8 lg:text-left lg:text-[4rem] lg:leading-[0.98]"
      >
        <span className="how-beat block lg:inline">You do three things. </span>
        <span className="how-beat how-beat-2 block text-care-accent lg:inline">We do the rest.</span>
      </h2>

      <div className="mt-10 lg:mt-16 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        {/* Your part: on the page itself, aligned with the 1200px content column. */}
        <div className="mx-auto max-w-xl px-[22px] lg:mx-0 lg:max-w-none lg:py-14 lg:pl-[max(2rem,calc((100vw-1200px)/2+2rem))] lg:pr-16">
          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.24em] text-care-deep">Your part</p>
          <ol className="mt-6 flex flex-col gap-6 lg:mt-7 lg:gap-9">
            {yourPart.map((step, index) => (
              <li key={step.title} data-how="step" className="how-step grid grid-cols-[3.25rem_minmax(0,1fr)] items-start lg:grid-cols-[4.5rem_minmax(0,1fr)]">
                <span aria-hidden="true" className="how-num font-heading text-5xl font-semibold leading-[0.85] tracking-[-0.04em] lg:text-[4rem]">
                  {index + 1}
                </span>
                <div className="how-rise">
                  <h3 className="font-heading text-lg font-semibold leading-[1.25] lg:text-[1.3125rem]">{step.title}</h3>
                  <p className="mt-1 text-[0.9375rem] leading-[1.55] text-care-muted lg:mt-1.5 lg:text-base">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Our part: a slate band that runs to the page edge, with the sample sheet laid across it. */}
        <div data-how="band" className="how-band relative mt-12 lg:mt-0">
          <span
            aria-hidden="true"
            className="how-plus absolute left-1/2 top-0 z-[2] flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-care-bg font-heading text-[2.25rem] font-bold leading-none text-care-accent lg:left-0 lg:top-16 lg:h-16 lg:w-16 lg:text-[2.75rem]"
          >
            +
          </span>
          <div className="relative overflow-hidden rounded-t-[40px] bg-care-deep px-[22px] pb-12 pt-12 text-white lg:min-h-[46rem] lg:rounded-t-none lg:rounded-tl-[48px] lg:px-0 lg:pb-0 lg:pl-16 lg:pt-14">
            <div className="mx-auto max-w-xl lg:mx-0 lg:max-w-[17rem]">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.24em] text-care-soft">Our part</p>
              <ul className="mt-6 flex flex-col gap-4 lg:mt-7 lg:gap-[1.375rem]">
                {ourPart.map((item, index) => (
                  <li key={item.title} className="how-tick grid grid-cols-[1.5rem_minmax(0,1fr)] gap-2.5" style={{ "--i": index } as CSSProperties}>
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-0.5 h-6 w-6 text-care-soft" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path pathLength={1} d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                    <div>
                      <h3 className="font-heading text-[1.0625rem] font-semibold leading-[1.3] lg:text-[1.1875rem]">{item.title}</h3>
                      <p className="mt-0.5 text-sm leading-[1.5] text-white/80 lg:mt-1 lg:text-[0.9375rem]">{item.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            {/* Desktop: runs off the right edge on purpose, with the closing line kept narrow so it stays in view. Phones and tablets show it whole. */}
            <div className="how-sheet relative mx-auto mt-6 w-full max-w-[20rem] lg:absolute lg:-right-24 lg:top-[5.5rem] lg:mx-0 lg:mt-0 lg:w-[25rem] lg:max-w-none">
              <VisitSummarySample className="!mx-0 !max-w-none rotate-[2deg] lg:rotate-[4deg]" counts={counts} closeClassName="lg:max-w-[14.5rem]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
