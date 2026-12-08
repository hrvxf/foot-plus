"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent } from "react";

import { portraitBlurs, portraits } from "../site/blocks";
import type { CareLocation } from "./CareEnquiryForm";

// Only fetched when a card is opened.
const CareEnquiryForm = dynamic(() => import("./CareEnquiryForm"));

type Contact = { slug: "bristol" | "southampton"; area: string; action: string; href: string };

/*
 * The care settings booking band's two practitioner cards and the resident document link.
 * Motion (globals.css, .care-book-*), all off with reduced motion:
 * - The cards slide up one after the other, then the link fades in, the first time the band scrolls into view.
 * - Hover lifts a card, rings the photo and nudges the arrow; a tap presses it in.
 * - Arriving from an "Arrange visits" link (#care-book), the cards give one soft glow so it's clear where to go.
 * Each card is a link to that location's enquiry page, so it works without JavaScript. With JavaScript, a tap opens
 * the same enquiry in a sheet over this page instead (a native <dialog>: Escape closes it, focus stays inside).
 */
export default function CareBookActions({ contacts, residentHref }: { contacts: readonly Contact[]; residentHref: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  const [open, setOpen] = useState<CareLocation | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current;
    if (!open || !el) return;
    if (!el.open) el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const openSheet = (event: ReactMouseEvent, slug: CareLocation) => {
    // Let new-tab and modified clicks go to the page.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    setOpen(slug);
  };

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let glowTimer = 0;
    let clearTimer = 0;
    const glow = (delay: number) => {
      window.clearTimeout(glowTimer);
      window.clearTimeout(clearTimer);
      glowTimer = window.setTimeout(() => {
        delete el.dataset.glow;
        void el.offsetWidth; // restart the animation if it's already run once
        el.dataset.glow = "true";
        clearTimer = window.setTimeout(() => delete el.dataset.glow, 1800);
      }, delay);
    };

    // Arrived with #care-book in the address, or by an "Arrange visits" link on this page.
    if (window.location.hash === "#care-book") glow(700);
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (link && link.getAttribute("href")?.endsWith("#care-book")) glow(750);
    };
    document.addEventListener("click", onClick);

    // Only stagger in what starts below the fold.
    let seen: IntersectionObserver | null = null;
    let arm = 0;
    if ("IntersectionObserver" in window && el.getBoundingClientRect().top > window.innerHeight * 0.85) {
      arm = window.requestAnimationFrame(() => setArmed(true));
      seen = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          el.dataset.in = "true";
          seen?.disconnect();
        },
        { rootMargin: "0px 0px -15% 0px" },
      );
      seen.observe(el);
    }

    return () => {
      document.removeEventListener("click", onClick);
      window.clearTimeout(glowTimer);
      window.clearTimeout(clearTimer);
      window.cancelAnimationFrame(arm);
      seen?.disconnect();
    };
  }, []);

  return (
    <div ref={box} data-armed={armed || undefined} className="care-book mx-auto mt-6 max-w-md lg:mx-0 lg:mt-0 lg:w-full lg:max-w-none">
      <ul className="flex flex-col border-t border-white/20 text-left">
        {contacts.map((contact, index) => (
          <li key={contact.slug} className="care-book-item" style={{ "--i": index } as CSSProperties}>
            <Link
              href={contact.href}
              onClick={(event) => openSheet(event, contact.slug)}
              data-analytics-id={`care-book-${contact.slug}`}
              className="care-book-card group flex min-h-[76px] items-center gap-3.5 border-b border-white/20 py-3.5 pr-1 text-white focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span className="care-book-photo relative h-[52px] w-[52px] shrink-0 overflow-hidden rounded-full bg-care-line">
                <Image src={portraits[contact.slug]} placeholder="blur" blurDataURL={portraitBlurs[contact.slug]} alt="" fill sizes="52px" className="object-cover object-[center_15%]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-heading text-lg font-semibold">{contact.area}</span>{" "}
                <span className="text-sm text-white/75">{contact.action}</span>
              </span>
              <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-care-deep">
                <svg className="care-book-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="care-book-item mt-4 text-[0.9375rem] leading-[1.5] text-white/85" style={{ "--i": contacts.length } as CSSProperties}>
        Already booked in Bristol?{" "}
        <Link
          href={residentHref}
          data-analytics-id="care-resident-document"
          className="font-semibold text-white underline-offset-4 hover:underline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Add a resident&apos;s patient document <span aria-hidden="true">→</span>
        </Link>
      </p>

      {open ? (
        <dialog
          ref={dialog}
          aria-label="Care home enquiry"
          onClose={() => setOpen(null)}
          onClick={(event) => {
            if (event.target === dialog.current) dialog.current?.close();
          }}
          className="care-sheet m-0 mt-auto max-h-[94dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-3xl bg-care-bg p-0 text-left text-care-ink backdrop:bg-care-ink/55 md:m-auto md:max-w-[30rem] md:rounded-3xl"
        >
          <div className="px-5 pb-6 pt-3 md:px-7 md:pb-7 md:pt-5">
            <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-care-line md:hidden" aria-hidden="true" />
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Close"
              className="float-right flex h-11 w-11 items-center justify-center rounded-xl bg-white text-xl leading-none text-care-ink focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-care-accent"
            >
              <span aria-hidden="true">×</span>
            </button>
            <CareEnquiryForm key={open} location={open} layout="sheet" onClose={() => dialog.current?.close()} />
          </div>
        </dialog>
      ) : null}
    </div>
  );
}
