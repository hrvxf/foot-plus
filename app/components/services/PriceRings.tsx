"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { appointmentTypes } from "../../lib/services";

/**
 * /foot-care-services "Time to do it properly." (Dec 2026, canvas page "Price and time", option C).
 * Two clock rings: the first visit (a full hour) and every visit after (45 minutes), with the price beside
 * each. When the section scrolls into view the first ring fills, its dot travels round and the clock ticks
 * light; the second follows. Without JS, or with reduced motion, the rings show finished and still.
 */
const RADIUS = 90;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const SWEEP_SECONDS = 1.6;

const rings = [
  { type: appointmentTypes[0], label: "First visit", note: "About an hour", colour: "var(--color-brand-sageDark)", delay: 0.2 },
  { type: appointmentTypes[1], label: "Every visit after", note: "Suggested every 6 to 8 weeks", colour: "var(--color-brand-sageLight)", delay: 1 },
];

export default function PriceRings() {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"still" | "armed" | "go">("still");

  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    setState("armed");
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setState("go");
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      aria-labelledby="time-heading"
      className={`svc-rings ${state === "still" ? "" : `is-${state}`} mx-auto max-w-[1200px] px-[22px] pt-16 lg:px-8 lg:pt-28`}
    >
      <div className="grid gap-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-[72px]">
        <div>
          <h2
            id="time-heading"
            className="font-heading text-[2.125rem] font-bold leading-[1.02] tracking-[-0.035em] text-brand-charcoal lg:text-[3.75rem]"
          >
            Time to do it
            <br />
            <span className="text-brand-sage">properly.</span>
          </h2>
          <p className="mt-4 text-[1.0625rem] leading-[1.55] text-brand-muted lg:mt-5 lg:text-lg">
            One price covers your nails and any suitable skin care.
          </p>
        </div>
        <div className="svc-rings-pair grid grid-cols-2 gap-[18px] lg:gap-10">
          {rings.map((ring) => (
            <Ring key={ring.label} {...ring} />
          ))}
        </div>
      </div>
      <div className="mt-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5 border-t border-brand-line pt-5 text-[0.9375rem] leading-[1.55] text-brand-muted lg:mt-11">
        <p>Travel is free under 2 miles, and any fee is confirmed before you book. Two of you? No travel charge.</p>
        <Link href="/prices" className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-lg font-semibold text-brand-sageDeep">
          See prices <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}

function Ring({ type, label, note, colour, delay }: (typeof rings)[number]) {
  const degrees = (360 * type.minutes) / 60;
  const style = {
    "--ring-colour": colour,
    "--ring-delay": `${delay}s`,
    "--ring-len": `${((CIRCUMFERENCE * type.minutes) / 60).toFixed(1)}`,
    "--ring-deg": `${degrees}deg`,
    "--ring-number-delay": `${delay + SWEEP_SECONDS - 0.3}s`,
  } as CSSProperties;

  return (
    <figure className="svc-ring-figure" style={style}>
      <div className="relative mx-auto aspect-square w-full max-w-[260px]">
        <svg viewBox="0 0 200 200" aria-hidden="true" className="block h-full w-full -rotate-90">
          {Array.from({ length: 12 }, (_, i) => {
            const angle = (Math.PI / 6) * i;
            const lit = 30 * i < degrees;
            return (
              <line
                key={i}
                className={lit ? "svc-ring-tick is-lit" : "svc-ring-tick"}
                x1={(100 + 78 * Math.cos(angle)).toFixed(1)}
                y1={(100 + 78 * Math.sin(angle)).toFixed(1)}
                x2={(100 + 70 * Math.cos(angle)).toFixed(1)}
                y2={(100 + 70 * Math.sin(angle)).toFixed(1)}
                strokeWidth="2"
                strokeLinecap="round"
                style={{ "--tick-delay": `${(delay + SWEEP_SECONDS * ((30 * i) / degrees)).toFixed(2)}s` } as CSSProperties}
              />
            );
          })}
          <circle cx="100" cy="100" r={RADIUS} fill="none" stroke="#E3EAE5" strokeWidth="10" />
          <circle className="svc-ring-arc" cx="100" cy="100" r={RADIUS} fill="none" strokeWidth="10" strokeLinecap="round" />
          <g className="svc-ring-hand">
            <circle cx="190" cy="100" r="9" fill="#FFFFFF" strokeWidth="3" />
          </g>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="svc-ring-number font-heading text-[2.125rem] font-bold leading-none tracking-[-0.04em] text-brand-charcoal lg:text-[3.5rem]">
            {type.minutes}
          </span>
          <span className="mt-1 text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-brand-muted lg:text-[0.8125rem]">
            minutes
          </span>
        </div>
      </div>
      <figcaption className="mt-3 text-center lg:mt-[18px]">
        <span className="block font-heading text-[1.0625rem] font-semibold text-brand-charcoal lg:text-xl">
          {label} <span className="block text-brand-sageDark lg:inline">{type.price}</span>
        </span>
        <span className="mt-0.5 block text-[0.8125rem] leading-snug text-brand-muted lg:text-sm">{note}</span>
      </figcaption>
    </figure>
  );
}
