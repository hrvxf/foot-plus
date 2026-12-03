"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Rises into place once, the first time it scrolls into view. Content is in the page from the start (the
 * server render shows it), so search and screen readers are unaffected; only its opacity and position
 * change, and the box never changes size. Reduced motion shows it straight away.
 */
export default function Reveal({
  as: Tag = "div",
  delay = 0,
  minWidth,
  className,
  children,
}: {
  as?: "div" | "li";
  /** Milliseconds to wait once in view, to stagger neighbours. */
  delay?: number;
  /** Only animate from this screen width up (px); below it the content is simply there. */
  minWidth?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement & HTMLLIElement>(null);
  const [state, setState] = useState<"visible" | "hidden" | "shown">("visible");

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (minWidth && !window.matchMedia(`(min-width: ${minWidth}px)`).matches) return;
    // Already on screen when the page loads: leave it alone rather than flashing it out and in.
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) return;
    setState("hidden");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setState("shown");
        observer.disconnect();
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [minWidth]);

  return (
    <Tag
      ref={ref}
      className={`${className ?? ""} transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none`}
      style={{
        opacity: state === "hidden" ? 0 : 1,
        transform: state === "hidden" ? "translateY(28px)" : "none",
        transitionDelay: state === "shown" ? `${delay}ms` : "0ms",
      }}
    >
      {children}
    </Tag>
  );
}
