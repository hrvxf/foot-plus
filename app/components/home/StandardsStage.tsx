"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

type Standard = { title: string; body: string };

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReduce = (cb: () => void) => {
  const q = window.matchMedia(REDUCE);
  q.addEventListener("change", cb);
  return () => q.removeEventListener("change", cb);
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

// Plus signs that rise through the stage at different speeds as you scroll: x and y as a % of the stage,
// size in px, opacity, and how far each travels (a higher speed moves it faster, so they pass one another).
const PLUSES = [
  { x: 6, y: 22, s: 34, o: 0.4, v: 360 },
  { x: 14, y: 70, s: 20, o: 0.3, v: 640 },
  { x: 22, y: 38, s: 56, o: 0.2, v: 220 },
  { x: 31, y: 88, s: 26, o: 0.38, v: 520 },
  { x: 40, y: 14, s: 18, o: 0.32, v: 700 },
  { x: 48, y: 62, s: 72, o: 0.14, v: 180 },
  { x: 57, y: 92, s: 30, o: 0.36, v: 580 },
  { x: 64, y: 30, s: 22, o: 0.34, v: 460 },
  { x: 72, y: 76, s: 48, o: 0.2, v: 300 },
  { x: 80, y: 18, s: 28, o: 0.38, v: 620 },
  { x: 87, y: 54, s: 64, o: 0.16, v: 240 },
  { x: 93, y: 84, s: 24, o: 0.36, v: 560 },
  { x: 96, y: 36, s: 18, o: 0.3, v: 740 },
  { x: 3, y: 52, s: 42, o: 0.18, v: 280 },
];

function Plus({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9.5 2h5v7.5H22v5h-7.5V22h-5v-7.5H2v-5h7.5z" fill="currentColor" />
    </svg>
  );
}

/**
 * Large screens: the Foot+ standard on a pinned green stage, one standard at a time. Each headline rises
 * out of a mask and lifts away as the next arrives, while plus signs drift upward at different speeds.
 * Reduced motion gets all of them stacked and lit.
 */
export default function StandardsStage({ standards }: { standards: Standard[] }) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const still = useSyncExternalStore(subscribeReduce, () => window.matchMedia(REDUCE).matches, () => false);
  const n = standards.length;

  useEffect(() => {
    if (still) return;
    const wide = window.matchMedia("(min-width: 1024px)");
    let frame = 0;
    let shown = 0;

    function draw(p: number) {
      const s = stage.current;
      if (!s) return;
      const pos = p * n;
      s.querySelectorAll<HTMLElement>("[data-item]").forEach((item, i) => {
        const loc = pos - i;
        const inT = i === 0 ? 1 : easeOut(seg(loc, -0.1, 0.06));
        const outT = i === n - 1 ? 0 : easeOut(seg(loc, 0.78, 0.9));
        const title = item.querySelector<HTMLElement>("[data-title]");
        const body = item.querySelector<HTMLElement>("[data-body]");
        if (title) title.style.transform = `translate3d(0,${(1 - inT) * 110 - outT * 110}%,0)`;
        if (body) {
          const arrive = i === 0 ? 1 : easeOut(seg(loc, 0, 0.2));
          const leave = i === n - 1 ? 1 : 1 - easeOut(seg(loc, 0.58, 0.74));
          body.style.opacity = String(arrive * leave);
          body.style.transform = `translate3d(0,${(1 - arrive) * 14}px,0)`;
        }
        item.style.visibility = loc > -0.2 && loc < 1.1 ? "visible" : "hidden";
      });
      s.querySelectorAll<HTMLElement>("[data-dash]").forEach((dash, i) => {
        dash.style.transform = `scaleX(${clamp(pos - i)})`;
      });
      s.querySelectorAll<HTMLElement>("[data-plus]").forEach((plus, i) => {
        const v = Number(plus.dataset.v);
        plus.style.transform = `translate3d(${Math.sin(p * 5 + i) * 14}px,${-p * v}px,0) rotate(${p * (i % 2 ? 40 : -40)}deg)`;
      });
    }

    function tick() {
      frame = 0;
      const t = track.current;
      if (!t || !wide.matches) return;
      const travel = t.offsetHeight - window.innerHeight;
      const target = travel > 0 ? clamp(-t.getBoundingClientRect().top / travel) : 0;
      shown += (target - shown) * 0.14;
      if (Math.abs(target - shown) < 0.0004) shown = target;
      draw(shown);
      if (shown !== target) frame = requestAnimationFrame(tick);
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
  }, [n, still]);

  const pluses = PLUSES.map((plus, i) => (
    <span
      key={i}
      data-plus
      data-v={plus.v}
      aria-hidden="true"
      className="absolute text-brand-sageLight will-change-transform"
      style={{ left: `${plus.x}%`, top: `${plus.y}%`, opacity: plus.o }}
    >
      <Plus size={plus.s} />
    </span>
  ));

  if (still) {
    return (
      <div className="relative overflow-hidden bg-brand-sageDeep py-24 text-center text-white">
        <h2 className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-sageLight">The Foot+ standard</h2>
        <ul className="mx-auto mt-12 max-w-4xl space-y-14 px-8">
          {standards.map((standard) => (
            <li key={standard.title}>
              <h3 className="font-heading text-6xl font-semibold leading-[1.05] tracking-[-0.03em]">{standard.title}</h3>
              <p className="mx-auto mt-5 max-w-[28em] text-[1.375rem] leading-normal text-brand-sageLight">{standard.body}</p>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div ref={track} style={{ height: `${n * 100}vh` }}>
      <div ref={stage} className="sticky top-0 h-svh overflow-hidden bg-brand-sageDeep text-white">
        {pluses}
        <h2 className="absolute inset-x-0 top-[13%] text-center text-xs font-semibold uppercase tracking-[0.24em] text-brand-sageLight">
          The Foot+ standard
        </h2>
        <ul className="absolute inset-0">
          {standards.map((standard, i) => (
            <li
              key={standard.title}
              data-item
              className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center"
              style={{ visibility: i === 0 ? "visible" : "hidden" }}
            >
              <div className="overflow-hidden px-[0.1em] pb-[0.14em] pt-[0.06em]">
                <h3
                  data-title
                  className="block font-heading text-[clamp(3.25rem,6.4vw,6rem)] font-bold leading-[1.04] tracking-[-0.03em] will-change-transform"
                  style={{ transform: i === 0 ? undefined : "translate3d(0,110%,0)" }}
                >
                  {standard.title}
                </h3>
              </div>
              <p
                data-body
                className="mt-5 max-w-[28em] text-[1.375rem] leading-normal text-brand-sageLight"
                style={{ opacity: i === 0 ? 1 : 0 }}
              >
                {standard.body}
              </p>
            </li>
          ))}
        </ul>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-[12%] flex justify-center gap-3">
          {standards.map((standard) => (
            <i key={standard.title} className="relative block h-[3px] w-[46px] overflow-hidden bg-white/20">
              <b data-dash className="absolute inset-0 origin-left bg-white" style={{ transform: "scaleX(0)" }} />
            </i>
          ))}
        </div>
      </div>
    </div>
  );
}
