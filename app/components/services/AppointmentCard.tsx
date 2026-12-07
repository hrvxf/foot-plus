"use client";

import Image from "next/image";
import Link from "next/link";
import "@fontsource/caveat/600.css";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type MouseEvent } from "react";
import { appointmentLines, everyVisitIncludes } from "../../lib/firstVisit";
import { focusRing } from "../site/ui";
import { CARD_TURN_EVENT } from "./AudienceSwitch";
import { footMarkPaths, footMarkViewBox } from "./footMark";

// Caveat (self-hosted) is for the handwritten entries only: it reads as a pen, not as brand type.
const HAND_FONT = "Caveat, 'Segoe Print', cursive";

/** Satin silver foil for the printed words on the front. */
const FOIL = "linear-gradient(100deg,#A9B0B2 0%,#C6CCCE 25%,#E2E6E7 45%,#C6CCCE 62%,#ABB2B4 80%,#CDD2D4 100%)";
const INK = "#F3F7F3";
/** Card width at which it uses the larger, desktop type. */
const BIG = 528;
/** When each handwritten line starts, after the card has landed. */
const WRITE_AT = [1500, 2750, 3450];

const plusMarks: { style: CSSProperties; big: number; small: number; opacity: number }[] = [
  { style: { left: "46%", top: 22 }, big: 18, small: 14, opacity: 0.35 },
  { style: { right: 26, top: 70 }, big: 40, small: 28, opacity: 0.22 },
  { style: { right: "38%", bottom: 30 }, big: 22, small: 16, opacity: 0.3 },
  { style: { left: "58%", top: "42%" }, big: 30, small: 20, opacity: 0.16 },
];

/**
 * /foot-care-services hero: a Foot+ appointment card. It rests on the page like a card on a table,
 * lifts and tilts towards the cursor on desktop, and turns over (click, tap or swipe) to show what
 * every visit includes. The front's printed words are silver foil; the entries are handwritten.
 */
export default function AppointmentCard() {
  const wrap = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; moved: boolean } | null>(null);
  const [width, setWidth] = useState(346);
  const [flipped, setFlipped] = useState(false);
  const [turns, setTurns] = useState(0);
  // Turned by the "For care settings" switch: the back's checklist shows at once instead of writing
  // itself in, because the card is about to drop off the page with it.
  const [quick, setQuick] = useState(false);
  // Arrived from the care settings page by the switch: the card is already sitting face up and written
  // out, so the page is ready under the transition instead of the card fading and writing itself in.
  const [ready] = useState(
    () => typeof document !== "undefined" && /^(ink|care)-out$/.test(document.documentElement.dataset.vt ?? ""),
  );
  const [hover, setHover] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [drag, setDrag] = useState<number | null>(null);
  const [canTilt, setCanTilt] = useState(false);
  const [reduce, setReduce] = useState(false);
  const flippedNow = useRef(false);
  useEffect(() => {
    flippedNow.current = flipped;
  }, [flipped]);

  // The "For care settings" switch asks the card to turn over before the page change (AudienceSwitch).
  useEffect(() => {
    const turnOver = () => {
      if (flippedNow.current) return;
      setQuick(true);
      setFlipped(true);
      setTurns((value) => value + 1);
      setTilt({ x: 0, y: 0 });
    };
    window.addEventListener(CARD_TURN_EVENT, turnOver);
    return () => window.removeEventListener(CARD_TURN_EVENT, turnOver);
  }, []);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setCanTilt(fine.matches && !motion.matches);
      setReduce(motion.matches);
    };
    sync();
    fine.addEventListener("change", sync);
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      fine.removeEventListener("change", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  const big = width >= BIG;
  const frontHeight = Math.round((width * 55) / 85);
  // Phones: the back is a little taller than the front so the list fits; the sticky bar carries "Request a visit".
  const backHeight = big ? frontHeight : Math.round(width * 0.76);
  const pad = big ? 30 : 20;

  const turn = () => {
    setQuick(false);
    setFlipped((value) => !value);
    setTurns((value) => value + 1);
    setTilt({ x: 0, y: 0 });
  };
  const onCardClick = () => {
    if (swipe.current?.moved) {
      swipe.current = null;
      return;
    }
    turn();
  };

  const onMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!canTilt || drag !== null) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    setHover(true);
    setTilt({ x: -y * 12, y: x * 14 });
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" || reduce) return;
    swipe.current = { x: event.clientX, moved: false };
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = swipe.current;
    if (!start) return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) > 8) {
      start.moved = true;
      setDrag(Math.max(-180, Math.min(180, dx * 0.9)));
    }
  };
  const onPointerUp = () => {
    const start = swipe.current;
    if (!start) return;
    if (drag !== null) {
      if (Math.abs(drag) > 70) {
        setQuick(false);
        setFlipped((value) => !value);
        setTurns((value) => value + 1);
      }
      setDrag(null);
      // Let the click that follows a swipe know it was a swipe, then forget it.
      window.setTimeout(() => {
        swipe.current = null;
      }, 60);
    } else {
      swipe.current = null;
    }
  };

  // Resting on the "table" until the cursor arrives (desktop); slightly askew on phones until turned.
  const resting = canTilt ? !hover && !flipped : !flipped;
  const lifted = canTilt ? hover || flipped : flipped;
  const turnY = flipped ? 180 : 0;
  let rotate: string;
  if (drag !== null) rotate = `rotateY(${turnY + drag}deg)`;
  else if (canTilt) {
    const k = flipped ? 0.4 : 1;
    rotate = resting
      ? `rotateZ(-4deg) rotateX(10deg) rotateY(${turnY}deg)`
      : `rotateX(${(tilt.x * k).toFixed(2)}deg) rotateY(${(turnY + tilt.y * k).toFixed(2)}deg)`;
  } else rotate = `rotateZ(${resting && !reduce ? -2.5 : 0}deg) rotateY(${turnY}deg)`;

  const cardStyle: CSSProperties = {
    height: flipped ? backHeight : frontHeight,
    transformStyle: "preserve-3d",
    transform: `translateY(${lifted ? -6 : 0}px) ${rotate}`,
    transition:
      drag !== null || reduce
        ? "height .7s cubic-bezier(.2,.8,.2,1)"
        : "transform .9s cubic-bezier(.2,.8,.2,1), height .7s cubic-bezier(.2,.8,.2,1), box-shadow .6s",
    boxShadow: lifted
      ? `${(-tilt.y * 1.4).toFixed(1)}px ${(34 + tilt.x * 1.4).toFixed(1)}px 70px rgb(20 32 26 / 0.24), 0 8px 18px rgb(20 32 26 / 0.12)`
      : "0 10px 24px rgb(20 32 26 / 0.16), 0 2px 6px rgb(20 32 26 / 0.1)",
  };
  const foil: CSSProperties = {
    backgroundImage: FOIL,
    backgroundPosition: `${canTilt ? (50 + tilt.y * 1.8 - tilt.x * 0.8 + (hover ? 0 : -8)).toFixed(1) : 50}% 50%`,
  };

  const hint = flipped
    ? canTilt
      ? "Click the card to turn it back."
      : "Swipe or tap the card to turn it back."
    : canTilt
      ? "Click the card to turn it over."
      : "Swipe or tap the card to turn it over.";

  return (
    <div className={`w-full ${canTilt ? "" : "svc-card-glint"} ${ready ? "svc-card-ready" : ""}`}>
      <div ref={wrap} data-svc-card className="svc-card-in relative mx-auto w-full max-w-[560px]">
        <span
          aria-hidden="true"
          className="svc-card-contact"
          style={{ opacity: lifted ? 0.55 : 1, transform: `scale(${lifted ? 0.9 : 1})` }}
        />
        <div
          onMouseEnter={() => canTilt && setHover(true)}
          onMouseMove={onMouseMove}
          onMouseLeave={() => {
            setHover(false);
            setTilt({ x: 0, y: 0 });
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          style={{ perspective: 1600, touchAction: "pan-y" }}
        >
          <div className="relative w-full rounded-[26px]" style={cardStyle}>
            {/* Front */}
            <button
              type="button"
              onClick={onCardClick}
              aria-label="Your home visit: a day that suits you, no rush, with a familiar face. Turn the card over to see what every visit includes."
              aria-hidden={flipped}
              tabIndex={flipped ? -1 : 0}
              className={`svc-card-face svc-card-front block w-full cursor-pointer text-left ${focusRing}`}
            >
              <span aria-hidden="true" className="svc-card-rule shadow-[inset_0_0_0_1px_rgb(255_255_255/0.16)]" />
              {plusMarks.map((mark, index) => (
                <span
                  key={index}
                  aria-hidden="true"
                  className="pointer-events-none absolute font-heading font-semibold text-brand-sageLight"
                  style={{ ...mark.style, fontSize: big ? mark.big : mark.small, opacity: mark.opacity }}
                >
                  +
                </span>
              ))}
              <span className="absolute flex items-center justify-between" style={{ left: pad, right: pad, top: pad }}>
                <Image
                  src="/images/footplus-generic-logo_MASTER_FINAL.svg"
                  alt=""
                  width={248}
                  height={78}
                  className="w-auto"
                  style={{ height: big ? 28 : 20 }}
                />
                <span
                  className="svc-foil font-bold uppercase tracking-[0.24em]"
                  style={{ ...foil, fontSize: big ? 10.5 : 9 }}
                >
                  Appointment
                </span>
              </span>
              <span className="absolute block" style={{ left: pad, right: pad + (big ? 60 : 40), top: Math.round(frontHeight * 0.27) }}>
                <span
                  className="svc-foil inline-block font-heading font-bold tracking-[-0.02em]"
                  style={{ ...foil, fontSize: big ? 30 : 21 }}
                >
                  Your home visit
                </span>
                {appointmentLines.map((line, index) => (
                  <span key={line.label} className="flex items-baseline gap-3" style={{ marginTop: big ? 10 : 6 }}>
                    <span
                      className="shrink-0 font-semibold uppercase tracking-[0.2em] text-brand-sageLight"
                      style={{ width: big ? 64 : 40, fontSize: big ? 10.5 : 9 }}
                    >
                      {line.label}
                    </span>
                    <span
                      className="relative min-w-0 flex-1 whitespace-nowrap font-semibold leading-[1.05]"
                      style={{ fontFamily: HAND_FONT, fontSize: big ? 32 : 22, color: INK, padding: `0 0 ${big ? 2 : 1}px 4px` }}
                    >
                      <span aria-hidden="true" className="svc-card-line" style={{ animationDelay: `${WRITE_AT[index] - 500}ms` }} />
                      <span className="svc-card-hand" style={{ animationDelay: `${WRITE_AT[index]}ms` }}>
                        {line.value}
                      </span>
                    </span>
                  </span>
                ))}
              </span>
            </button>

            {/* Back */}
            <div
              onClick={onCardClick}
              aria-hidden={!flipped}
              inert={!flipped}
              className="svc-card-face svc-card-back cursor-pointer"
              style={{ padding: `${pad - 4}px ${pad}px` }}
            >
              <span aria-hidden="true" className="svc-card-grain" />
              <span aria-hidden="true" className="svc-card-rule shadow-[inset_0_0_0_1px_var(--color-brand-line)]" />
              <svg
                viewBox={footMarkViewBox}
                aria-hidden="true"
                className="absolute overflow-visible"
                style={{ right: big ? 26 : 16, top: big ? 118 : 92, width: big ? 150 : 96, height: big ? 146 : 93 }}
              >
                <g fill="#FFFFFF" transform="translate(.6,.8)">
                  {footMarkPaths.map((d) => <path key={d} d={d} />)}
                </g>
                <g fill="#EAEFEA">
                  {footMarkPaths.map((d) => <path key={d} d={d} />)}
                </g>
              </svg>
              <h2
                className="relative font-heading font-semibold leading-[1.2] tracking-[-0.015em] text-brand-charcoal"
                style={{ marginTop: big ? 6 : 4, fontSize: big ? 22 : 18 }}
              >
                Every visit includes as standard
              </h2>
              {flipped && (
                <ul key={turns} className="relative" style={{ marginTop: big ? 14 : 10 }}>
                  {everyVisitIncludes.map((item, index) => (
                    <li
                      key={item}
                      className={`${quick ? "" : "svc-card-row "}flex items-start gap-3 border-t border-[#E3EAE5] leading-[1.4] text-brand-charcoal`}
                      style={{ animationDelay: `${500 + index * 220}ms`, padding: `${big ? 11 : 8}px 0`, fontSize: big ? 16 : 14.5 }}
                    >
                      <span
                        aria-hidden="true"
                        className={`${quick ? "" : "svc-card-tick "}mt-px flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-brand-sageDark`}
                        style={{ animationDelay: `${650 + index * 220}ms` }}
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
              {big ? (
                <div className="absolute flex items-center justify-between gap-3" style={{ left: 30, right: 30, bottom: 24 }}>
                  <span className="text-[0.78125rem] text-brand-muted">We reply within 24 hours.</span>
                  <Link
                    href="/book"
                    onClick={(event) => event.stopPropagation()}
                    data-analytics-id="services-card-request"
                    className={`svc-card-cta inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand-sageDeep px-[22px] font-heading text-[0.875rem] font-semibold text-white transition-colors hover:bg-brand-charcoal ${focusRing}`}
                  >
                    Request a visit <span aria-hidden="true">→</span>
                  </Link>
                </div>
              ) : (
                <p className="absolute text-[0.8125rem] text-brand-muted" style={{ left: 20, right: 20, bottom: 16 }}>
                  We reply within 24 hours.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
      <p className="svc-card-hint mt-8 text-center text-[0.8125rem] text-brand-muted lg:mt-10" aria-live="polite">
        {hint}
      </p>
    </div>
  );
}
