"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { portraits } from "../site/blocks";

const YEARS = 8;

/**
 * Care settings page "Our experience": the practitioners' combined years in health and social care. The
 * number counts up to 8 and the two portraits slide in from either side to overlap ("between us"): on load
 * in the hero (portraits by CSS, globals.css), as it scrolls into view in the band. Reduced motion, and the server render, show the finished state. The real number is
 * always in the text for screen readers and search.
 */
export default function SharedExperience({
  id,
  variant = "band",
  className = "",
}: {
  id: string;
  /** band: the pale panel (phones and tablets). hero: white on the dark hero, portraits first (desktop). */
  variant?: "band" | "hero";
  className?: string;
}) {
  const box = useRef<HTMLElement>(null);
  const [count, setCount] = useState(YEARS);
  const [met, setMet] = useState(true);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // The hero is on screen at load: count up straight away, once the portraits have met (CSS slides them in).
    if (variant === "hero") {
      let n = 0;
      let timer = 0;
      // Reset in a callback, not the effect body, so the 8 the server drew goes straight to 0.
      const reset = window.requestAnimationFrame(() => setCount(0));
      const start = window.setTimeout(() => {
        timer = window.setInterval(() => {
          n += 1;
          setCount(n);
          if (n >= YEARS) window.clearInterval(timer);
        }, 110);
      }, 700);
      return () => {
        window.cancelAnimationFrame(reset);
        window.clearTimeout(start);
        window.clearInterval(timer);
      };
    }
    // Elsewhere, only animate if the section starts out of view; otherwise leave it finished.
    if (el.getBoundingClientRect().top < window.innerHeight * 0.8) return;
    setCount(0);
    setMet(false);
    let timer = 0;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        setMet(true);
        let n = 0;
        timer = window.setInterval(() => {
          n += 1;
          setCount(n);
          if (n >= YEARS) window.clearInterval(timer);
        }, 110);
      },
      { rootMargin: "0px 0px -25% 0px" },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      window.clearInterval(timer);
    };
  }, [variant]);

  const slide = "transition-[transform,opacity] duration-1000 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none";

  if (variant === "hero") {
    return (
      <section ref={box} id={id} aria-labelledby={`${id}-heading`} className={`text-center ${className}`}>
        <h2 id={`${id}-heading`} className="sr-only">
          Our experience
        </h2>
        <div className="flex justify-center">
          {(["bristol", "southampton"] as const).map((slug, index) => (
            <span
              key={slug}
              className={`relative h-[150px] w-[150px] overflow-hidden rounded-full border-[5px] border-care-deep bg-care-line ${
                index === 0 ? "care-avatar-left z-[1]" : "care-avatar-right -ml-[26px]"
              }`}
            >
              {/* Zoomed a little so the photo fills the circle with no hard edge at the bottom. */}
              <Image src={portraits[slug]} alt="" fill sizes="180px" className="origin-[50%_20%] scale-[1.2] object-cover object-[center_15%]" />
            </span>
          ))}
        </div>
        <p className="mt-7 font-heading text-[6.5rem] font-bold leading-[0.95] tracking-[-0.04em] tabular-nums">
          <span aria-hidden="true" data-nosnippet>{count}</span>
          <span className="sr-only">{YEARS}</span>
          <span className="text-[2.375rem] tracking-[-0.02em] text-care-soft"> years</span>
        </p>
        <p className="mx-auto mt-3 max-w-[28ch] text-[1.0625rem] leading-[1.5] text-white/85">
          Between us, in health and social care. We know when to slow down, explain and wait.
        </p>
      </section>
    );
  }

  return (
    <section
      ref={box}
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`mt-14 bg-care-mist px-6 py-10 text-center md:mt-20 md:px-[max(1.5rem,calc((100%-48rem)/2+1.5rem))] md:py-14 ${className}`}
    >
      <h2 id={`${id}-heading`} className="text-[0.6875rem] font-semibold uppercase tracking-[0.24em] text-care-deep">
        Our experience
      </h2>
      <p className="mt-3.5 font-heading text-[4.75rem] font-bold leading-[0.95] tracking-[-0.04em] text-care-deep tabular-nums md:text-8xl">
        <span aria-hidden="true" data-nosnippet>{count}</span>
        <span className="sr-only">{YEARS}</span>
        <span className="text-[1.875rem] tracking-[-0.02em] md:text-[2.5rem]"> years</span>
      </p>
      <p className="mx-auto mt-3.5 max-w-[30ch] text-[1.0625rem] leading-[1.5]">
        Between us, in health and social care. We know when to slow down, explain and wait.
      </p>
      <div className="mt-6 flex justify-center">
        {(["bristol", "southampton"] as const).map((slug, index) => (
          <span
            key={slug}
            className={`relative h-14 w-14 overflow-hidden rounded-full border-[3px] border-care-mist bg-care-line ${slide} ${
              index === 0 ? "z-[1]" : "-ml-3"
            } ${met ? "translate-x-0 opacity-100" : `opacity-0 ${index === 0 ? "-translate-x-[70px]" : "translate-x-[70px]"}`}`}
          >
            <Image src={portraits[slug]} alt="" fill sizes="56px" className="object-cover object-[center_15%]" />
          </span>
        ))}
      </div>
    </section>
  );
}
