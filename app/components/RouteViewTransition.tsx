"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";

/**
 * Smooth page changes. When someone taps a link to another page, the browser takes a
 * picture of the current screen, Next.js swaps in the new page behind it, and the two
 * cross-fade on the GPU (the View Transitions API). Without this, phones showed the
 * old page frozen, then a snap to the top of a blank page, then a fade-in.
 *
 * The fade also waits briefly for pictures on the new screen (practitioner portraits)
 * so they appear with the page instead of popping in a moment later.
 *
 * Moving between an ordinary page and a full-screen green one (the location chooser, review
 * card) swings the whole screen from paper to green and drops the header and footer, so that
 * change gets a longer, softer fade (html[data-vt="green"] in globals.css).
 *
 * Browsers without the API (older iOS) keep the CSS fade in PageTransition.tsx.
 * Skipped for reduced-motion visitors, new tabs, downloads, hash links and anything
 * off-site. If the new page is slow to arrive the transition is abandoned so the
 * screen is never left frozen.
 */

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => Promise<void>) => { skipTransition: () => void; finished: Promise<void> };
};

/** Never hold the old screen longer than this while waiting for the new page. */
const MAX_WAIT_MS = 1200;

/** How long to hold the fade for pictures on the new screen to finish loading. */
const MAX_IMAGE_WAIT_MS = 500;

let pending: { resolve: () => void; timer: number } | null = null;

/** Whether the screen being left was a full-screen green page. */
let leavingFullscreen = false;

const isFullscreenPage = () => !!document.querySelector("[data-fullscreen-page]");

function settle() {
  if (!pending) return;
  window.clearTimeout(pending.timer);
  // The new page is in place and the browser is about to animate: if one side is a
  // full-screen green page and the other is not, ask for the softer fade.
  if (isFullscreenPage() !== leavingFullscreen) document.documentElement.dataset.vt = "green";
  pending.resolve();
  pending = null;
}

/** Images on screen that have not loaded yet (lazy ones further down are left alone). */
function unloadedImagesInView() {
  const height = window.innerHeight;
  return Array.from(document.querySelectorAll("main img")).filter((img): img is HTMLImageElement => {
    if (!(img instanceof HTMLImageElement) || img.complete) return false;
    const rect = img.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < height && rect.width > 0;
  });
}

/** New page is in place: fade to it once its visible pictures are ready (or soon anyway). */
function settleWhenImagesReady() {
  if (!pending) return;
  const images = unloadedImagesInView();
  if (!images.length) return settle();
  const waiting = pending;
  Promise.race([
    Promise.all(images.map((img) => img.decode().catch(() => undefined))),
    new Promise((resolve) => window.setTimeout(resolve, MAX_IMAGE_WAIT_MS)),
  ]).then(() => {
    if (pending === waiting) settle();
  });
}

export function viewTransitionsSupported() {
  if (typeof document === "undefined") return false;
  if (!(document as ViewTransitionDocument).startViewTransition) return false;
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Start a page-change transition by hand, for a link that wants its own choreography instead of the
 * cross-fade. `navigate` (usually router.push) is called once the browser has taken its picture of the
 * old screen; starting it earlier can commit the new page before that picture, and then nothing is
 * left waiting for it. `variant` is set on <html data-vt> for the length of the transition so
 * globals.css can style it (the services / care settings switch uses "care-in" / "care-out" on wide
 * screens and "ink-in" / "ink-out" on phones). `origin` is for transitions that grow from a point.
 * Where view transitions aren't available it just navigates.
 */
export function beginRouteTransition(variant: string, navigate: () => void, origin?: { x: number; y: number }) {
  if (!viewTransitionsSupported()) {
    navigate();
    return false;
  }
  settle();
  leavingFullscreen = isFullscreenPage();
  const root = document.documentElement;
  root.dataset.vt = variant;
  // A point for the transition to grow from (viewport px), and the radius that reaches the farthest
  // corner: --vt-x, --vt-y, --vt-r.
  if (origin) {
    const radius = Math.hypot(Math.max(origin.x, innerWidth - origin.x), Math.max(origin.y, innerHeight - origin.y));
    root.style.setProperty("--vt-x", `${Math.round(origin.x)}px`);
    root.style.setProperty("--vt-y", `${Math.round(origin.y)}px`);
    root.style.setProperty("--vt-r", `${Math.ceil(radius) + 8}px`);
  }
  const clear = () => {
    delete root.dataset.vt;
    root.style.removeProperty("--vt-x");
    root.style.removeProperty("--vt-y");
    root.style.removeProperty("--vt-r");
  };
  (document as ViewTransitionDocument)
    .startViewTransition!(
      () =>
        new Promise<void>((resolve) => {
          pending = { resolve, timer: window.setTimeout(settle, MAX_WAIT_MS) };
          navigate();
        }),
    )
    .finished.then(clear, clear);
  return true;
}

export default function RouteViewTransition() {
  const pathname = usePathname();

  // The new page has been committed (and Next has scrolled to the top): let the
  // browser take its "after" picture and run the cross-fade, once the pictures
  // on screen have arrived so they don't pop in after the fade.
  useLayoutEffect(() => {
    settleWhenImagesReady();
  }, [pathname]);

  useEffect(() => {
    if (!viewTransitionsSupported()) return;
    const doc = document as ViewTransitionDocument;

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.hasAttribute("data-vt-manual")) return; // the link starts its own transition (beginRouteTransition)

      const url = new URL(anchor.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) return; // same page, hash or query only

      settle();
      leavingFullscreen = isFullscreenPage();
      const clear = () => {
        delete document.documentElement.dataset.vt;
      };
      doc
        .startViewTransition!(
          () =>
            new Promise<void>((resolve) => {
              pending = { resolve, timer: window.setTimeout(settle, MAX_WAIT_MS) };
            }),
        )
        .finished.then(clear, clear);
    };

    // Capture phase on window, so this runs before Next's Link handler starts the navigation.
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
