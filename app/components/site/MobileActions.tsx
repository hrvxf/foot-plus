"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Phone } from "lucide-react";

import { phoneHref } from "../../lib/site";
import { mobileBarCall, mobileBarPrimary, mobileBarRow, mobileBarShell } from "./mobileBar";

/**
 * Sticky Request / Call bar on small screens, styled like the home page bar. The footer makes room for it (see globals.css).
 *
 * If the page has a <MobileBarDock> (a copy of the bar's row placed in the page), the bar hands over to it: once the
 * dock has scrolled up to where the bar sits, the bar hides and the dock shows, so the bar looks as if it settles
 * into the page. Scrolling back up reverses it. Flags live on <html> (data-bar-armed, data-bar-docked; styles in
 * globals.css). Without JS the dock simply shows as an ordinary row.
 */
export default function MobileActions({
  analyticsId,
  bookingHref = "/book",
  callHref = phoneHref,
}: {
  analyticsId: string;
  bookingHref?: string;
  /** Defaults to the general Foot+ number; Southampton pages pass theirs. */
  callHref?: string;
}) {
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const dock = document.querySelector<HTMLElement>("[data-bar-dock]");
    const bar = row.current;
    if (!dock || !bar) return;

    root.dataset.barArmed = "true";
    let frame = 0;
    const update = () => {
      frame = 0;
      // The bar is display:none from md up, so its rect is all zeros there: never docked.
      const barTop = bar.getBoundingClientRect().top;
      const docked = barTop > 0 && dock.getBoundingClientRect().top <= barTop + 0.5;
      if (docked) root.dataset.barDocked = "true";
      else delete root.dataset.barDocked;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      delete root.dataset.barArmed;
      delete root.dataset.barDocked;
    };
  }, []);

  return (
    <div data-mobile-actions className={mobileBarShell}>
      <div ref={row} className={`${mobileBarRow} pointer-events-auto`}>
        <Link href={bookingHref} className={mobileBarPrimary} data-analytics-id={`${analyticsId}-mobile-book`}>
          Request a visit
        </Link>
        <a href={callHref} className={mobileBarCall} aria-label="Call Foot+" data-analytics-id={`${analyticsId}-mobile-phone`}>
          <Phone className="h-5 w-5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

/**
 * The in-page twin of the sticky bar's row, for the end of a page (phones only). Same sizes and the same 14px side
 * inset as the bar, so the hand-over is seamless. `className` should cancel the section's own side padding down to
 * 14px (e.g. -mx-2 for a 22px section).
 */
export function MobileBarDock({
  analyticsId,
  bookingHref = "/book",
  callHref = phoneHref,
  className = "",
}: {
  analyticsId: string;
  bookingHref?: string;
  callHref?: string;
  className?: string;
}) {
  return (
    <div className={`${className} md:hidden`}>
      <div data-bar-dock className={mobileBarRow}>
        <Link href={bookingHref} className={mobileBarPrimary} data-analytics-id={`${analyticsId}-dock-book`}>
          Request a visit
        </Link>
        <a href={callHref} className={mobileBarCall} aria-label="Call Foot+" data-analytics-id={`${analyticsId}-dock-phone`}>
          <Phone className="h-5 w-5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
