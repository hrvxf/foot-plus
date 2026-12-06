"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { ServiceDetail } from "../../lib/services";
import { focusRing } from "../site/ui";

/**
 * /foot-care-services "What we help with" (Dec 2026, canvas option B "The index").
 * Every condition is one word in a large line of type, joined by "+": nails in charcoal, skin in sage.
 * The words are tabs; the strip below is the selected one's tabpanel (what it is, what we do, a link).
 * Every panel is in the server HTML (the others carry `hidden`), so all ten are readable without JS
 * tools and by search engines. Panel ids are the service ids, so /foot-care-services#corns still works.
 */
export default function ServiceIndex({ services }: { services: ServiceDetail[] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const count = services.length;

  useEffect(() => {
    const open = () => {
      const index = services.findIndex((service) => `#${service.id}` === window.location.hash);
      if (index >= 0) setActive(index);
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [services]);

  const select = (index: number, focus = false) => {
    const next = (index + count) % count;
    setActive(next);
    if (focus) tabs.current[next]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = { ArrowRight: active + 1, ArrowDown: active + 1, ArrowLeft: active - 1, ArrowUp: active - 1, Home: 0, End: count - 1 };
    if (!(event.key in moves)) return;
    event.preventDefault();
    select(moves[event.key], true);
  };

  return (
    <section aria-labelledby="help-heading" className="mx-auto max-w-[1200px] px-[22px] pb-4 pt-10 lg:px-8 lg:pb-0 lg:pt-28">
      <h2 id="help-heading" className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-sageDark">
        What we help with
      </h2>

      <div
        role="tablist"
        aria-labelledby="help-heading"
        onKeyDown={onKeyDown}
        className="svc-index-wall mt-4 font-heading text-[1.75rem] font-bold leading-[1.16] tracking-[-0.035em] lg:mt-7 lg:text-[4.75rem] lg:leading-[1.08]"
      >
        {services.map((service, index) => (
          <Fragment key={service.id}>
            <span className="whitespace-nowrap">
            <button
              ref={(element) => {
                tabs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`${service.id}-tab`}
              aria-selected={index === active}
              aria-controls={service.id}
              tabIndex={index === active ? 0 : -1}
              onClick={() => select(index)}
              className={`svc-index-word ${index === active ? "is-active" : ""} ${
                service.group === "skin" ? "text-brand-sageDark" : "text-brand-charcoal"
              } rounded-md ${focusRing}`}
            >
              {service.short}
            </button>
            {index < count - 1 && (
              <span aria-hidden="true" className="svc-index-plus">
                +
              </span>
            )}
            </span>{" "}
          </Fragment>
        ))}
      </div>

      <div className="mt-7 border-t-[1.5px] border-brand-charcoal pt-5 lg:mt-14 lg:pt-8">
        {services.map((service, index) => (
          <div
            key={service.id}
            id={service.id}
            role="tabpanel"
            aria-labelledby={`${service.id}-tab`}
            hidden={index !== active}
            className="svc-index-panel scroll-mt-28 grid gap-2.5 lg:grid-cols-[minmax(0,3fr)_minmax(0,4fr)_minmax(0,4fr)_minmax(0,3fr)] lg:gap-10"
          >
            <div>
              <div className="flex items-baseline gap-3 lg:block">
                <p aria-hidden="true" className="svc-index-num font-heading text-[1.75rem] font-bold leading-none tracking-[-0.04em] lg:text-[3.5rem]">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-sage lg:mt-3.5">
                  {service.group === "skin" ? "Skin" : "Nails"}
                </p>
              </div>
              <h3 className="mt-1 font-heading text-[1.375rem] leading-tight lg:text-2xl lg:leading-normal font-semibold tracking-[-0.02em] text-brand-charcoal">{service.title}</h3>
            </div>
            <div>
              <p className="sr-only text-xs font-semibold uppercase tracking-[0.2em] text-brand-sage lg:not-sr-only">What it is</p>
              <p className="text-base leading-[1.45] text-brand-muted lg:mt-2.5 lg:text-lg lg:leading-[1.5] lg:text-brand-charcoal">{service.is}</p>
            </div>
            <div>
              <p className="sr-only text-xs font-semibold uppercase tracking-[0.2em] text-brand-sage lg:not-sr-only">What we do</p>
              <p className="text-base leading-[1.45] text-brand-charcoal lg:mt-2.5 lg:text-lg lg:leading-[1.5]">{service.summary}</p>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-3 lg:mt-0 lg:flex-col lg:items-start lg:gap-[18px]">
              <Link
                href={service.link?.href ?? "/book"}
                className={`inline-flex min-h-12 items-center gap-2 rounded-full bg-brand-sageDark px-[22px] text-[0.9375rem] font-semibold text-white transition-colors hover:bg-brand-sageDeep ${focusRing}`}
              >
                {service.link?.label ?? "Request a visit"} <span aria-hidden="true">→</span>
              </Link>
              <span className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous"
                  aria-controls={services[(index - 1 + count) % count].id}
                  onClick={() => select(index - 1)}
                  className={`h-11 w-11 rounded-full border border-[#C9D6CC] text-[1.0625rem] text-brand-charcoal transition-colors hover:bg-brand-wash ${focusRing}`}
                >
                  <span aria-hidden="true">←</span>
                </button>
                <button
                  type="button"
                  aria-label="Next"
                  aria-controls={services[(index + 1) % count].id}
                  onClick={() => select(index + 1)}
                  className={`h-11 w-11 rounded-full border border-[#C9D6CC] text-[1.0625rem] text-brand-charcoal transition-colors hover:bg-brand-wash ${focusRing}`}
                >
                  <span aria-hidden="true">→</span>
                </button>
                <span className="ml-1.5 text-sm text-brand-muted">
                  {index + 1} of {count}
                </span>
              </span>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-7 border-t border-brand-line pt-4 lg:mt-10 lg:pt-[22px] text-[0.9375rem] leading-[1.55] text-brand-muted">
        Not on here? Tell us in your request. We&rsquo;ll say honestly if it&rsquo;s one for us, or who to see instead.
      </p>
    </section>
  );
}
