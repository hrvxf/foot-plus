"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { beginRouteTransition, viewTransitionsSupported } from "../RouteViewTransition";
// The appointment card's handwriting face, so the care page can fetch it before the trip back.
import "@fontsource/caveat/600.css";

// Two-way switch between /services (families and individuals) and the care settings page,
// /supported-living-foot-care. Each side is a real link, so both pages keep their own
// URL, title and search listing. The thumb slides before the page changes, and
// the colours follow each page's palette (sage for services, slate for care).
//
// Where view transitions work, the change is choreographed (globals.css):
// - Wider screens ("care-in" / "care-out"): going to care settings, the appointment card turns over,
//   drops away, and the care page slides up like a sheet; coming back, the sheet slides down to show
//   the card already sitting face up (AppointmentCard "ready").
// - Phones ("ink-in" / "ink-out"): the other page spills out of the button you tapped, like ink, and
//   floods the screen. No wait for the card.
// Elsewhere (no view transitions, or reduced motion) it's a plain link.
const options = [
  { href: "/foot-care-services", label: "For individuals" },
  { href: "/supported-living-foot-care", label: "For care settings" },
] as const;

/** How long the appointment card gets to turn over before the page change starts. */
const CARD_TURN_MS = 480;
/** How long the thumb takes to slide (matches duration-300 below); the ink waits for it. */
const THUMB_MS = 300;
/** Below this width (Tailwind's md) the switch uses the ink spill instead of the card drop. */
const PHONE_QUERY = "(max-width: 767px)";
export const CARD_TURN_EVENT = "services-card-turn";

export default function AudienceSwitch() {
  const pathname = usePathname();
  const router = useRouter();
  const leaving = useRef<number | null>(null);
  const current = pathname === options[1].href ? 1 : 0;
  const [selected, setSelected] = useState<0 | 1>(current);
  const care = current === 1;

  // Load the other page ahead of time, so the screen isn't held waiting for it mid-transition.
  const other = options[current === 1 ? 0 : 1].href;
  useEffect(() => {
    router.prefetch(other);
    if (current !== 1) return;
    // On the care page, also fetch what the services page's card waits on (its logo, the handwriting
    // and the paper texture), so the screen isn't held on the way back while they load.
    const warm = () => {
      for (const src of ["/images/footplus-generic-logo_MASTER_FINAL.svg", "/images/footplus-texture.png"]) {
        const img = new Image();
        img.src = src;
      }
      document.fonts?.load('600 1em "Caveat"').catch(() => undefined);
    };
    const idle = window.requestIdleCallback?.(warm, { timeout: 2000 });
    const timer = idle === undefined ? window.setTimeout(warm, 1000) : undefined;
    return () => {
      if (idle !== undefined) window.cancelIdleCallback(idle);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [router, other, current]);

  useEffect(
    () => () => {
      if (leaving.current !== null) window.clearTimeout(leaving.current);
    },
    [],
  );

  const choose = (event: MouseEvent<HTMLAnchorElement>, index: 0 | 1, href: string) => {
    setSelected(index);
    if (index === current) return;
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!viewTransitionsSupported()) return; // plain link
    event.preventDefault();
    if (leaving.current !== null) return; // already on its way
    if (window.matchMedia(PHONE_QUERY).matches) {
      // Let the thumb finish sliding first: the browser photographs the screen when the transition
      // starts, and that photo is what shows under the ink.
      const button = event.currentTarget;
      leaving.current = window.setTimeout(() => {
        leaving.current = null;
        const box = button.getBoundingClientRect();
        beginRouteTransition(index === 1 ? "ink-in" : "ink-out", () => router.push(href), {
          x: box.left + box.width / 2,
          y: box.top + box.height / 2,
        });
      }, THUMB_MS);
      return;
    }
    const go = () => {
      leaving.current = null;
      beginRouteTransition(index === 1 ? "care-in" : "care-out", () => router.push(href));
    };
    if (index === 1 && document.querySelector("[data-svc-card]")) {
      window.dispatchEvent(new Event(CARD_TURN_EVENT));
      leaving.current = window.setTimeout(go, CARD_TURN_MS);
    } else go();
  };

  return (
    <nav aria-label="Who the services are for" data-audience-switch="" className="mx-auto w-full max-w-[20rem] px-4 pt-4 md:pt-5">
      <div className={`relative grid grid-cols-2 rounded-full p-1 ${care ? "bg-care-mist" : "bg-brand-wash"}`}>
        <span
          aria-hidden="true"
          className={`absolute bottom-1 left-1 top-1 w-[calc(50%-4px)] rounded-full shadow-[0_2px_8px_rgba(31,44,53,0.16)] transition-transform duration-300 ease-[cubic-bezier(.4,0,.2,1)] motion-reduce:transition-none ${
            care ? "bg-care-deep" : "bg-brand-sageDeep"
          } ${selected === 1 ? "translate-x-full" : "translate-x-0"}`}
        />
        {options.map((option, index) => {
          const active = selected === index;
          const idle = care ? "text-care-muted hover:text-care-ink" : "text-brand-muted hover:text-brand-charcoal";
          const ring = care ? "focus-visible:outline-care-deep" : "focus-visible:outline-brand-sageDark";
          return (
            <Link
              key={option.href}
              href={option.href}
              aria-current={index === current ? "page" : undefined}
              data-vt-manual=""
              onClick={(event) => choose(event, index as 0 | 1, option.href)}
              data-analytics-id={`audience-switch-${index === 1 ? "care" : "individuals"}`}
              className={`relative flex min-h-11 items-center justify-center rounded-full text-[0.8125rem] font-semibold transition-colors duration-300 focus-visible:outline-[3px] focus-visible:outline-offset-2 ${ring} ${
                active ? "text-white" : idle
              }`}
            >
              {option.label}{" "}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
