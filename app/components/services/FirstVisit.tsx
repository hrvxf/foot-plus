"use client";

import { useEffect, useRef, useState } from "react";
import { firstVisitPromise, firstVisitSteps } from "../../lib/firstVisit";

const eyebrow = "text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-brand-sageDark lg:text-xs lg:tracking-[0.24em]";
const heading = "font-heading font-bold tracking-[-0.03em] text-brand-charcoal";

/**
 * "Your first visit" on /foot-care-services.
 * Desktop (lg+): the section holds in place while a line draws across the five steps, lighting each in turn,
 * then "No pressure, ever." fades in and the page carries on.
 * Phones: no pin. A vertical line draws down as you scroll and each step lights as it passes the middle.
 * Reduced motion: everything is shown at once.
 */
export default function FirstVisit() {
  const pin = useRef<HTMLDivElement>(null);
  const stuck = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const [progress, setProgress] = useState(0);
  const [lit, setLit] = useState(-1);
  const [fill, setFill] = useState(0);
  // Phones: length of the line from the first dot to the last.
  const [span, setSpan] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 1024px)");
    let frame = 0;
    const measure = () => {
      frame = 0;
      const viewport = window.innerHeight;
      if (desktop.matches && pin.current && stuck.current) {
        // Measure across the stretch where the content is actually held: from when it sticks (its sticky top)
        // to when it lets go, so every pixel of held scroll moves the line.
        const rect = pin.current.getBoundingClientRect();
        const top = parseFloat(getComputedStyle(stuck.current).top) || 0;
        const travel = rect.height - stuck.current.offsetHeight;
        setProgress(travel > 0 ? Math.max(0, Math.min(1, (top - rect.top) / travel)) : 1);
      }
      if (!desktop.matches && list.current) {
        const rect = list.current.getBoundingClientRect();
        const line = viewport * 0.6;
        const last = items.current[items.current.length - 1];
        const length = last ? last.offsetTop + 16 - 14 : rect.height - 44;
        setSpan(length);
        setFill(Math.max(0, Math.min(length, line - rect.top - 14)));
        let index = -1;
        items.current.forEach((item, i) => {
          if (item && item.getBoundingClientRect().top + 14 < line) index = i;
        });
        setLit(index);
      }
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    const sync = () => {
      setStill(motion.matches);
      measure();
    };
    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    motion.addEventListener("change", sync);
    desktop.addEventListener("change", sync);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      motion.removeEventListener("change", sync);
      desktop.removeEventListener("change", sync);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const lineP = still ? 1 : Math.min(1, progress / 0.82);
  // A step lights only once the line has reached its dot.
  const current = still ? -1 : Math.min(4, Math.floor(lineP * 4 + 0.001));
  const deskNote = still || progress > 0.86;
  const phoneNote = still || lit >= firstVisitSteps.length - 1;

  return (
    <section id="foot-health-checks" aria-label="Your first visit" className="scroll-mt-24">
      {/* Desktop: pinned while the steps light in turn. */}
      <div ref={pin} className={`relative hidden lg:block ${still ? "" : "h-[260vh]"}`}>
        {/* Pin the content block itself, near the middle of the screen, rather than a full-height box: a box
            leaves empty screen above and below the steps when the pin starts and ends. */}
        <div ref={stuck} className={still ? "" : "sticky top-[max(7.5rem,calc(50vh_-_17.5rem))]"}>
          <div className="mx-auto w-full max-w-[1200px] px-8">
            <h2 className={`${heading} text-[3.5rem] leading-[1.02]`}>
              No surprises.
              <br />
              <span className="text-brand-sage">Here&rsquo;s how it goes.</span>
            </h2>
            <div className="relative mt-14">
              <span aria-hidden="true" className="absolute left-1.5 right-0 top-[15px] h-px bg-[#C9D6CD]" />
              {/* No CSS transition here: the line is set every scroll frame, and a transition restarted each frame
                  never gets going, so the line stalls behind the dots. Scrolling itself is the animation. */}
              <span
                aria-hidden="true"
                className="absolute left-1.5 top-[14.5px] h-0.5 w-[calc(80%+1.6rem)] origin-left rounded-sm bg-brand-sageDark will-change-transform"
                // Dots sit at the start of each of 5 columns with 2rem gaps: the 5th dot is 80% + 1.6rem along.
                style={{ transform: `scaleX(${lineP.toFixed(4)})` }}
              />
              <ol className="relative grid grid-cols-5 gap-8">
                {firstVisitSteps.map((step, index) => {
                  const reached = still || lineP >= index / 4 - 0.001;
                  const opacity = still || index === current ? 1 : index < current ? 0.5 : 0.32;
                  return (
                    <li key={step.title} className="relative min-w-0 pt-[34px] transition-opacity duration-500" style={{ opacity }}>
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-[9px] h-3 w-3 rounded-full shadow-[inset_0_0_0_2px_var(--color-brand-sageDark)] transition-[background-color,transform] duration-300"
                        style={{
                          backgroundColor: reached ? "var(--color-brand-sageDark)" : "var(--color-brand-offwhite)",
                          transform: `scale(${index === current ? 1.35 : 1})`,
                        }}
                      />
                      <span className="block font-heading text-[0.8125rem] font-semibold tracking-[0.14em] text-brand-sage">
                        0{index + 1}
                      </span>
                      <h3 className="mt-2 min-h-[2.4em] font-heading text-[1.3125rem] font-semibold leading-[1.2] tracking-[-0.01em] text-brand-charcoal">
                        {step.title}
                      </h3>
                      <p className="mt-2.5 text-[0.96875rem] leading-[1.55] text-brand-muted">{step.text}</p>
                    </li>
                  );
                })}
              </ol>
            </div>
            <p
              className="mt-14 border-t border-brand-line pt-7 font-heading text-[1.375rem] font-semibold tracking-[-0.01em] text-brand-charcoal transition-[opacity,transform] duration-700"
              style={{ opacity: deskNote ? 1 : 0, transform: `translateY(${deskNote ? 0 : 10}px)` }}
            >
              <span className="text-brand-sage">+</span> {firstVisitPromise}
            </p>
          </div>
        </div>
      </div>

      {/* Phones and tablets: scroll-lit timeline. */}
      <div className="mx-auto max-w-xl px-[22px] pb-10 pt-6 lg:hidden">
        <p className={eyebrow}>Your first visit</p>
        <h2 className={`${heading} mt-3 text-[2.25rem] leading-[1.04]`}>
          No surprises.
          <br />
          <span className="text-brand-sage">Here&rsquo;s how it goes.</span>
        </h2>
        <div ref={list} className="relative mt-[30px]">
          <span aria-hidden="true" className="absolute left-[12.5px] top-3.5 w-px bg-[#C9D6CD]" style={{ height: span || "calc(100% - 44px)" }} />
          <span
            aria-hidden="true"
            className="absolute left-3 top-3.5 w-0.5 rounded-sm bg-brand-sageDark"
            style={{ height: still ? span || "calc(100% - 44px)" : fill }}
          />
          <ol className="relative">
            {firstVisitSteps.map((step, index) => {
              const on = still || index <= lit;
              return (
                <li
                  key={step.title}
                  ref={(el) => {
                    items.current[index] = el;
                  }}
                  className={`relative pl-10 transition-opacity duration-500 ${index === firstVisitSteps.length - 1 ? "" : "pb-7"}`}
                  style={{ opacity: on ? 1 : 0.35 }}
                >
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-[3px] flex h-[26px] w-[26px] items-center justify-center rounded-full font-heading text-[0.71875rem] font-semibold shadow-[inset_0_0_0_1.5px_var(--color-brand-sageDark)] transition-colors duration-300"
                    style={{
                      backgroundColor: on ? "var(--color-brand-sageDark)" : "var(--color-brand-offwhite)",
                      color: on ? "#FFFFFF" : "var(--color-brand-sageDeep)",
                    }}
                  >
                    {index + 1}
                  </span>
                  <h3 className="font-heading text-lg font-semibold leading-[1.25] text-brand-charcoal">{step.title}</h3>
                  <p className="mt-1.5 text-[0.9375rem] leading-[1.55] text-brand-muted">{step.text}</p>
                </li>
              );
            })}
          </ol>
        </div>
        <p
          className="mt-8 border-t border-brand-line pt-[22px] font-heading text-lg font-semibold leading-[1.35] text-brand-charcoal transition-[opacity,transform] duration-700"
          style={{ opacity: phoneNote ? 1 : 0, transform: `translateY(${phoneNote ? 0 : 10}px)` }}
        >
          <span className="text-brand-sage">+</span> {firstVisitPromise}
        </p>
      </div>
    </section>
  );
}
