"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { Phone } from "lucide-react";
import AnimatedFootPlusLogo from "./AnimatedFootPlusLogo";
import CallButton from "./site/CallButton";
import { phoneForPath } from "../lib/site";
import { focusRing } from "./site/ui";

// "+" marks sprinkled in the corners of the open menu card (brand guide §4).
const plusMarks = [
  { left: 14, top: 10, fontSize: 34, "--o": 0.5 },
  { right: 20, top: 40, fontSize: 20, "--o": 0.35 },
  { right: 12, top: 150, fontSize: 44, "--o": 0.6 },
  { left: 22, top: 170, fontSize: 18, "--o": 0.3 },
] as unknown as CSSProperties[];

/**
 * Floating pill header (Nov 2026). Phones: full width at the top of the page,
 * shrinks to a small centred pill (logo + menu) once you scroll, and the menu
 * grows out of it as a white card. Tablet and desktop: one wide pill with the
 * links inline, which closes in around its contents once you scroll (the space
 * between the logo and the links goes). Styles for the states live under
 * .site-pill in globals.css.
 */
export default function Header() {
  const pathname = usePathname();
  // The patient forms page keeps one direct number for help. Every other call
  // button goes through CallButton, which asks Bristol or Southampton on shared pages.
  const { href: phoneHref } = phoneForPath(pathname);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isPastHero, setIsPastHero] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const logo = useRef<HTMLAnchorElement>(null);
  const links = useRef<HTMLDivElement>(null);
  // Tablet and desktop: the pill's width once scrolled, just wide enough for its contents.
  const [snugWidth, setSnugWidth] = useState<number | null>(null);

  useEffect(() => {
    const measure = () => {
      if (!logo.current || !links.current || !links.current.offsetWidth) return;
      // Contents, the nav's side padding (24 + 8) and its gap (8), plus 48px of breathing room.
      setSnugWidth(Math.ceil(logo.current.offsetWidth + links.current.offsetWidth + 40 + 48));
    };
    measure();
    if (typeof ResizeObserver === "undefined" || !links.current) return;
    const observer = new ResizeObserver(measure);
    observer.observe(links.current);
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      // Small threshold stops iOS "bounce at 0px" flicker.
      setIsScrolled(window.scrollY > 8);
      // Shrink once the page's hero has finished: its pinned stage (the home
      // statement, the location intro) is released and starts to scroll up.
      // Pages without one shrink after a short scroll.
      const stage = document.querySelector("[data-page-hero] [data-hero-stage]");
      const headerBottom = document.querySelector("header")?.getBoundingClientRect().bottom ?? 84;
      setIsPastHero(
        window.scrollY > 40 && (stage ? stage.getBoundingClientRect().top < headerBottom - 1 : true),
      );
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    if (!isMenuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isMenuOpen]);

  const navLinks = [
    { label: "Services", href: "/foot-care-services", active: pathname === "/foot-care-services" || pathname === "/supported-living-foot-care" },
    { label: "Prices", href: "/prices", active: pathname === "/prices" },
    { label: "Locations", href: "/locations", active: pathname.startsWith("/locations") },
  ];

  // The "Footsteps" entry animation (CSS in globals.css) plays while <html data-intro>
  // is set. Its last step (the + settling to sage) ends at 2.2s; clear the switch just after so the header's
  // own states (glass, small, menu open) take over again.
  useEffect(() => {
    const root = document.documentElement;
    if (!root.hasAttribute("data-intro")) return;
    const timer = window.setTimeout(() => root.removeAttribute("data-intro"), 2400);
    return () => window.clearTimeout(timer);
  }, []);

  // Patients reach /forms after they have already enquired (usually from a WhatsApp
  // follow-up). Hide "Request a visit" there so they don't submit a second enquiry.
  const isPatientFormPage = pathname.startsWith("/forms");
  // The care settings page has its own slate palette: the menu follows it there (the logo stays green), and its
  // button goes to that page's booking band instead of the individual booking form.
  const isCarePage = pathname === "/supported-living-foot-care";

  const close = () => setIsMenuOpen(false);
  const isGlass = isScrolled && !isMenuOpen;
  const isSmall = isPastHero;

  const round = `inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${focusRing}`;
  const pillButton = `inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-base font-semibold text-white transition-colors duration-150 ${
    isCarePage ? "bg-care-deep hover:bg-care-ink" : "bg-brand-sageDark hover:bg-brand-sageDeep"
  } ${focusRing}`;

  return (
    <header data-site-header className="pointer-events-none sticky top-0 z-30 px-3 pb-3 pt-[calc(env(safe-area-inset-top)+12px)] md:px-6">
      <div
        className="site-pill-scrim fixed inset-0 bg-brand-charcoal/25 md:hidden"
        data-open={isMenuOpen}
        aria-hidden="true"
        onClick={close}
      />

      <div
        className="site-pill pointer-events-auto relative mx-auto overflow-hidden rounded-[30px] bg-white/95 shadow-[0_10px_30px_-18px_rgba(36,48,40,0.35),0_0_0_1px_rgba(220,229,222,0.8)]"
        data-open={isMenuOpen}
        data-small={isSmall}
        data-glass={isGlass}
        style={snugWidth ? ({ "--pill-snug": `${snugWidth}px` } as CSSProperties) : undefined}
      >
        <nav className="flex h-[60px] items-center justify-between gap-2 pl-[18px] pr-2 md:pl-6" aria-label="Main">
          <Link ref={logo} href="/" className={`flex shrink-0 items-center rounded-lg ${focusRing}`} aria-label="Foot+ home" onClick={close}>
            <div data-header-logo className="relative h-[34px] w-[106px] text-brand-sageDark md:h-[38px] md:w-[120px]">
              <AnimatedFootPlusLogo className="h-full w-full" animate={false} />
            </div>
          </Link>

          {/* Desktop */}
          <div ref={links} className="hidden shrink-0 items-center gap-1 md:flex lg:gap-3" data-intro-fade>
            {/* {" "} between items: flex ignores it, but search engines and copy-paste need the word breaks. */}
            {navLinks.map((link) => (
              <Fragment key={link.label}>
                <Link
                  href={link.href}
                  aria-current={link.active ? "page" : undefined}
                  className={`rounded-full px-3 py-2 text-base font-medium transition-colors lg:px-4 ${focusRing} ${
                    link.active
                      ? isCarePage
                        ? "text-care-accent"
                        : "text-brand-sage"
                      : isCarePage
                        ? "text-care-ink/80 hover:text-care-deep"
                        : "text-brand-charcoal/80 hover:text-brand-sageDark"
                  }`}
                >
                  {link.label}
                </Link>{" "}
              </Fragment>
            ))}
            <CallButton
              className={`hidden items-center gap-2 rounded-full px-3 py-2 text-base font-semibold lg:inline-flex ${isCarePage ? "text-care-deep hover:text-care-ink" : "text-brand-sageDark hover:text-brand-sageDeep"} ${focusRing}`}
              analyticsId="header-phone"
            >
              {(number) => (
                <>
                  <Phone className="h-4.5 w-4.5" aria-hidden="true" />
                  {number ?? "Call us"}
                </>
              )}
            </CallButton>{" "}
            {isPatientFormPage ? (
              <a className={pillButton} href={phoneHref} data-analytics-id="header-forms-phone">
                <Phone className="h-4.5 w-4.5" aria-hidden="true" />
                Call for help
              </a>
            ) : (
              <Link
                className={pillButton}
                href={isCarePage ? "/supported-living-foot-care#care-book" : "/book"}
                data-analytics-id={isCarePage ? "header-care-arrange" : undefined}
              >
                {isCarePage ? "Arrange visits" : "Request a visit"}
              </Link>
            )}
          </div>

          {/* Phones */}
          <div className="flex items-center gap-1.5 md:hidden" data-intro-fade>
            <CallButton
              className={`site-pill-call ${round} ${isCarePage ? "bg-care-mist text-care-deep hover:bg-care-line" : "bg-brand-wash text-brand-sageDeep hover:bg-brand-line"}`}
              label="Call Foot+"
              analyticsId="header-mobile-phone"
            >
              {() => <Phone className="h-5 w-5" aria-hidden="true" />}
            </CallButton>
            <button
              type="button"
              className={`${round} ${isCarePage ? "bg-care-deep" : "bg-brand-sageDark"} text-white`}
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMenuOpen}
              aria-controls="site-menu"
              onClick={() => setIsMenuOpen((open) => !open)}
            >
              <span className="relative h-3 w-[18px]" aria-hidden="true">
                <span className="site-pill-bar" style={{ top: 2 }} />
                <span className="site-pill-bar" style={{ top: 8 }} />
              </span>
            </button>
          </div>
        </nav>

        <div id="site-menu" className="site-pill-panel md:hidden" inert={!isMenuOpen}>
          <div className="overflow-hidden">
            <div className="relative px-6 pb-6 pt-6 text-center">
              {plusMarks.map((mark, index) => (
                <span
                  key={index}
                  data-nosnippet
                  className="site-pill-plus pointer-events-none absolute font-heading font-semibold leading-none text-brand-sage"
                  style={mark}
                  aria-hidden="true"
                >
                  +
                </span>
              ))}
              <div className="flex flex-col items-center">
                {navLinks.map((link, index) => (
                  <Fragment key={link.label}>
                    <Link
                      href={link.href}
                      onClick={close}
                      aria-current={link.active ? "page" : undefined}
                      style={{ "--i": index } as CSSProperties}
                      className={`site-pill-item rounded-xl px-3 font-heading text-[2.125rem] font-semibold leading-[1.3] tracking-[-0.02em] ${focusRing} ${
                        link.active ? "text-brand-sage" : "text-brand-charcoal"
                      }`}
                    >
                      {link.label}
                      {link.active ? "." : null}
                    </Link>{" "}
                  </Fragment>
                ))}
              </div>
              <div
                className="site-pill-item mx-auto mt-5 h-[3px] w-[60px] rounded-full bg-brand-sage"
                style={{ "--i": navLinks.length } as CSSProperties}
                aria-hidden="true"
              />
              {isPatientFormPage ? null : (
                <Link
                  href="/book"
                  onClick={close}
                  style={{ "--i": navLinks.length + 1 } as CSSProperties}
                  className={`site-pill-item mt-6 flex h-[52px] w-full items-center justify-center rounded-full bg-brand-sageDark text-base font-semibold text-white transition-colors hover:bg-brand-sageDeep ${focusRing}`}
                >
                  Request a visit
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
