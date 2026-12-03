"use client";

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";

import Stars from "./Stars";
import type { DeckReview } from "./ReviewsDeck";

const STAR_PATH =
  "M12 1.5l3.09 6.86 7.41.78-5.54 5.03 1.57 7.33L12 17.77 5.47 21.5l1.57-7.33L1.5 9.14l7.41-.78z";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReduce = (cb: () => void) => {
  const q = window.matchMedia(REDUCE);
  q.addEventListener("change", cb);
  return () => q.removeEventListener("change", cb);
};

const CARD_W = 400;
const GAP = 28;

/**
 * Large screens: the rating counts up as the section arrives, then the section stays pinned while a
 * strip of reviews slides sideways. The card in focus comes forward and its key phrase is marked; the
 * rest sit back. Reduced motion gets a plain row of reviews with the finished rating.
 */
export default function ReviewsFilmstrip({
  headingId,
  rating,
  reviews,
  links,
}: {
  headingId: string;
  rating: { average: number; count: number };
  reviews: DeckReview[];
  links: ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLUListElement>(null);
  const num = useRef<HTMLParagraphElement>(null);
  const progressBar = useRef<HTMLDivElement>(null);
  const still = useSyncExternalStore(subscribeReduce, () => window.matchMedia(REDUCE).matches, () => false);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    if (still) return;
    let frame = 0;
    let shown = 0;
    let count = 0;

    function draw(p: number, c: number) {
      const s = stage.current, r = rail.current;
      if (!s || !r) return;
      if (num.current) num.current.textContent = (rating.average * easeOut(c)).toFixed(1);
      s.querySelectorAll<HTMLElement>("[data-star]").forEach((star, i) => {
        const fill = seg(c, 0.1 + i * 0.1, 0.3 + i * 0.1);
        star.style.clipPath = `inset(0 ${(1 - fill) * 100}% 0 0)`;
      });
      const cards = Array.from(r.children) as HTMLElement[];
      const wrapW = s.clientWidth - 64;
      const n = cards.length;
      const startX = Math.min(wrapW * 0.34, 380) + 40;
      const endX = wrapW - CARD_W - 40;
      const x = lerp(startX, endX - (n - 1) * (CARD_W + GAP), ease(p));
      r.style.transform = `translate3d(${x}px,-44%,0)`;
      const focus = Math.min(wrapW * 0.52, 640);
      cards.forEach((card, i) => {
        const d = Math.abs(x + i * (CARD_W + GAP) + CARD_W / 2 - focus) / (CARD_W + GAP);
        const f = easeOut(clamp(1 - d));
        card.style.transform = `scale(${lerp(0.9, 1.04, f)}) translate3d(0,${lerp(14, -8, f)}px,0)`;
        card.style.opacity = String(lerp(0.45, 1, easeOut(clamp(f * 1.4))));
        const mark = card.querySelector<HTMLElement>("mark");
        if (mark) mark.style.setProperty("--s", `${easeOut(seg(f, 0.55, 0.95)) * 100}%`);
      });
      if (progressBar.current) progressBar.current.style.transform = `scaleX(${p})`;
    }

    function tick() {
      frame = 0;
      const t = track.current;
      if (!t || !wide.matches) return;
      const rect = t.getBoundingClientRect();
      const travel = t.offsetHeight - window.innerHeight;
      const target = clamp(-rect.top / travel);
      // The count runs while the section scrolls into view, so it is done by the time it pins.
      const countTarget = ease(seg(1 - rect.top / window.innerHeight, 0.35, 1));
      shown += (target - shown) * 0.14;
      count += (countTarget - count) * 0.14;
      if (Math.abs(target - shown) < 0.0004) shown = target;
      if (Math.abs(countTarget - count) < 0.0004) count = countTarget;
      draw(shown, count);
      if (shown !== target || count !== countTarget) frame = requestAnimationFrame(tick);
    }
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, [rating.average, still]);

  return (
    <div ref={track} className={still ? "" : "h-[300vh]"}>
      <div ref={stage} className={`relative overflow-hidden ${still ? "py-20" : "sticky top-0 h-svh"}`}>
        <div className={`absolute z-[3] ${still ? "relative mx-auto max-w-[1200px] px-8" : "left-8 top-[17%] w-[360px] bg-[linear-gradient(90deg,var(--color-brand-offwhite)_88%,transparent)] pb-4 pr-16"}`}>
          <h2 id={headingId} className="font-heading text-[2.125rem] font-semibold leading-[1.15] tracking-[-0.01em] text-brand-sageDeep">
            What patients say
          </h2>
          <div className="mt-5 flex items-center gap-4">
            <p className="sr-only">Rated {rating.average.toFixed(1)} out of 5 from {rating.count} Google reviews.</p>
            <p ref={num} aria-hidden="true" className="font-heading text-[3.5rem] font-semibold leading-none tracking-[-0.02em] text-brand-sageDeep">
              {rating.average.toFixed(1)}
            </p>
            <div aria-hidden="true">
              <span className="relative inline-flex gap-1">
                {Array.from({ length: 5 }, (_, i) => (
                  <span key={i} className="relative inline-block h-6 w-6">
                    <svg viewBox="0 0 24 24" className="absolute inset-0 h-6 w-6 text-brand-line"><path d={STAR_PATH} fill="currentColor" /></svg>
                    <svg data-star viewBox="0 0 24 24" className="absolute inset-0 h-6 w-6 text-brand-gold"><path d={STAR_PATH} fill="currentColor" /></svg>
                  </span>
                ))}
              </span>
              <p className="mt-1.5 text-base text-brand-muted">from {rating.count} Google reviews</p>
            </div>
          </div>
          <div className="mt-6">{links}</div>
        </div>

        <ul
          ref={rail}
          aria-label="Recent Google reviews"
          className={
            still
              ? "mx-auto mt-10 flex max-w-[1200px] gap-7 overflow-x-auto px-8 pb-4"
              : "absolute left-8 top-1/2 flex -translate-y-[44%] items-stretch gap-7 will-change-transform"
          }
        >
          {reviews.map((review) => (
            <li
              key={review.name + review.when}
              className="flex h-[360px] w-[400px] flex-none flex-col rounded-[26px] bg-white p-8 shadow-[0_0_0_1px_var(--color-brand-line),0_30px_50px_-36px_rgba(36,48,40,0.5)] will-change-[transform,opacity]"
            >
              <Stars rating={review.rating} className="h-6 w-6" />
              <blockquote className="mt-5 text-[1.25rem] leading-[1.5] text-brand-charcoal">
                {withHighlight(review.text, review.highlight)}
              </blockquote>
              <div className="mt-auto">
                <p className="font-semibold text-brand-sageDeep">{review.name}</p>
                <p className="text-sm text-brand-muted">{review.when}, on Google</p>
              </div>
            </li>
          ))}
        </ul>

        {still ? null : (
          <div aria-hidden="true" className="absolute inset-x-8 bottom-14 z-[3] h-0.5 bg-brand-line">
            <div ref={progressBar} className="absolute inset-0 origin-left bg-brand-sageDark" style={{ transform: "scaleX(0)" }} />
          </div>
        )}
      </div>
    </div>
  );
}

function withHighlight(text: string, highlight?: string): ReactNode {
  const at = highlight ? text.indexOf(highlight) : -1;
  if (!highlight || at === -1) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="review-mark">{highlight}</mark>
      {text.slice(at + highlight.length)}
    </>
  );
}
