import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import MobileActions from "../components/site/MobileActions";
import AppointmentCard from "../components/services/AppointmentCard";
import AudienceSwitch from "../components/services/AudienceSwitch";
import FirstVisit from "../components/services/FirstVisit";
import ServiceIndex from "../components/services/ServiceIndex";
import PriceRings from "../components/services/PriceRings";
import { portraits } from "../components/site/blocks";
import { focusRing, texturedGreen } from "../components/site/ui";
import { serviceLocations } from "../lib/locations";
import { getRating } from "../lib/reviews";
import { referOnSigns, serviceDetails, whoWeHelp } from "../lib/services";
import { BUSINESS_ID, prices, SITE_URL, DEFAULT_SOCIAL_IMAGE, searchImages } from "../lib/site";
import PreferredImage from "../components/site/PreferredImage";

const PAGE_URL = `${SITE_URL}/foot-care-services`;
const TITLE = "Foot Care Services at Home: Nails, Corns & Hard Skin | Foot+";
const DESCRIPTION =
  "We come to you. Toenail cutting, thickened nails, corns, hard skin and diabetic foot care in your own home, across Bristol and Southampton.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    images: [DEFAULT_SOCIAL_IMAGE], url: PAGE_URL, title: TITLE, description: DESCRIPTION },
  twitter: {
    images: [DEFAULT_SOCIAL_IMAGE.url], title: TITLE, description: DESCRIPTION },
  robots: { index: true, follow: true },
};

const areaServed = [
  { "@type": "City", name: "Bristol" },
  { "@type": "City", name: "Southampton" },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${PAGE_URL}#webpage`,
      url: PAGE_URL,
      name: TITLE,
      description: DESCRIPTION,
      isPartOf: { "@type": "WebSite", name: "Foot+", url: `${SITE_URL}/` },
      about: { "@id": BUSINESS_ID },
      breadcrumb: { "@id": `${PAGE_URL}#breadcrumb` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${PAGE_URL}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Services", item: PAGE_URL },
      ],
    },
    ...serviceDetails.map((service) => ({
      "@type": "Service",
      "@id": `${PAGE_URL}#${service.id}`,
      name: service.title,
      serviceType: service.title,
      description: service.summary,
      areaServed,
      provider: { "@id": BUSINESS_ID },
      url: `${PAGE_URL}#${service.id}`,
      offers: {
        "@type": "Offer",
        priceCurrency: "GBP",
        price: prices[1].price.replace(/[^0-9.]/g, ""),
        description: "Returning-patient routine home visit. Any travel charge is confirmed before booking.",
        url: `${SITE_URL}/prices`,
      },
    })),
  ],
};

// Page type (Nov 2026 redesign, hero and first visit Dec 2026): two-tone Poppins headlines, green cards.
// Hero: the appointment card (AppointmentCard). Then "Your first visit" (FirstVisit), pinned on desktop.
// "What we help with" (Dec 2026): the index line of conditions (ServiceIndex), the same on all sizes.
// Then "Time to do it properly." (PriceRings): visit length and price as two clock rings.
// Desktop (lg+): the two green cards sit side by side, and "When we'll point you elsewhere" splits into two
// columns. "The same face, every visit." (WhoVisits) closes the page with Adam and Katie.
const eyebrow = "text-xs font-semibold uppercase tracking-[0.24em] text-brand-sageDark";
const headline = "font-heading font-bold tracking-[-0.025em] text-brand-charcoal";
const greenCard = `${texturedGreen} mx-3.5 rounded-[28px] px-6 py-11 text-center md:mx-auto md:max-w-[1100px] md:py-16 lg:mx-0 lg:max-w-none lg:px-11 lg:py-12 lg:text-left`;

const areas = [
  { location: serviceLocations.bristol, href: "/locations/bristol" },
  { location: serviceLocations.southampton, href: "/locations/southampton" },
];

export default function ServicesPage() {
  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <PreferredImage path="/foot-care-services" image={searchImages.both} />
      <AudienceSwitch />
      <Hero />
      <FirstVisit />
      <Treatments />
      <PriceRings />
      <div className="lg:mx-auto lg:max-w-[1200px] lg:px-8 lg:pt-[88px]">
        <WhoFor />
      </div>
      <Scope />
      <WhoVisits />
      <MobileActions analyticsId="services" />
    </div>
  );
}

function Hero() {
  const rating = getRating("all");
  const showRating = rating && rating.average >= 4.5;
  return (
    <section
      aria-labelledby="services-heading"
      className="mx-auto max-w-[1240px] px-[22px] pb-14 pt-9 lg:flex lg:items-center lg:gap-[72px] lg:px-10 lg:pb-28 lg:pt-24"
    >
      <div className="lg:min-w-0 lg:flex-[5_1_420px]">
        <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-brand-sageDark lg:text-xs lg:tracking-[0.24em]">
          Home visits<span className="hidden lg:inline"> &middot; Bristol and Southampton</span>
        </p>
        <h1
          id="services-heading"
          className="mt-3.5 font-heading text-[2.875rem] font-bold leading-[0.98] tracking-[-0.035em] text-brand-charcoal lg:mt-[18px] lg:text-[5.5rem] lg:leading-[0.97] lg:tracking-[-0.04em]"
        >
          Foot care,
          <br />
          <span className="text-brand-sage">in your own chair.</span>
        </h1>
        <p className="mt-[18px] flex flex-wrap items-center gap-x-7 gap-y-3 text-[0.84375rem] text-brand-charcoal lg:mt-[34px] lg:text-sm">
          {showRating && (
            <span className="inline-flex items-center gap-2 font-medium">
              <span aria-hidden="true" className="tracking-[2px] text-brand-gold">★★★★★</span>
              {rating.average.toFixed(1)} on Google
            </span>
          )}
          <span className="hidden text-brand-muted lg:inline">Qualified &middot; Insured &middot; DBS-checked</span>
        </p>
      </div>
      <div className="mt-10 lg:mt-0 lg:min-w-0 lg:flex-[6_1_480px]">
        <AppointmentCard />
      </div>
    </section>
  );
}

function Treatments() {
  return <ServiceIndex services={serviceDetails.filter((service) => service.group !== "check")} />;
}

function WhoFor() {
  // whoWeHelp[1] ("Anyone who finds reaching their feet difficult") is the headline.
  const groups = [whoWeHelp[0], whoWeHelp[2]];
  return (
    <section className={`${greenCard} mt-12 lg:mt-0`} aria-labelledby="who-heading">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-sageLight">Who it&rsquo;s for</p>
      <h2 id="who-heading" className="mt-3 font-heading text-[2rem] font-bold leading-[1.08] tracking-[-0.02em] md:text-5xl lg:text-[2.5rem]">
        Anyone who finds
        <br />
        <span className="text-brand-sageLight">reaching their feet hard.</span>
      </h2>
      <ul className="mx-auto mt-6 flex max-w-md flex-col gap-2 lg:mx-0 lg:mt-5 lg:items-start">
        {groups.map((group) => (
          <li key={group} className="rounded-full bg-white/10 px-4 py-3 text-[0.9375rem] leading-snug lg:py-2">
            {group}
          </li>
        ))}
      </ul>
      <p className="mt-6 leading-[1.5] text-white/85 lg:mt-5">Need extra time or someone with you? Just tell us.</p>
      <Link
        href="/advice/foot-care-visits-learning-disabilities-carers-guide"
        className="mt-1 inline-flex min-h-11 items-center gap-1.5 rounded-lg font-semibold text-white focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        Accessible foot care guide <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}

function Scope() {
  return (
    <section
      className="mx-auto max-w-xl px-5 pb-5 pt-14 text-center md:pt-20 lg:grid lg:max-w-[1200px] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-14 lg:px-8 lg:pb-0 lg:pt-24 lg:text-left"
      aria-labelledby="scope-heading"
    >
      <div>
      <p className={eyebrow}>Good to know</p>
      <h2 id="scope-heading" className={`${headline} mt-2.5 text-[2.125rem] leading-[1.06] md:text-5xl`}>
        When we&rsquo;ll point you <span className="text-brand-sage">elsewhere.</span>
      </h2>
      <p className="mt-3.5 leading-[1.55] text-brand-muted lg:mt-4 lg:text-[1.0625rem]">
        We provide routine foot care at home. We don&rsquo;t diagnose conditions or give emergency care, and if
        something needs your GP or urgent care, we&rsquo;ll tell you.
      </p>
      </div>
      {/* A safety notice: kept in full, with its own amber marker so it doesn't read like the rest. */}
      <div className="mt-6 rounded-3xl bg-white p-[22px] pb-4 text-left shadow-[0_0_0_1px_var(--color-brand-line)] lg:mt-0 lg:rounded-[26px] lg:px-[30px] lg:py-[26px]">
        <h3 className="flex items-center gap-2.5 font-heading text-[1.0625rem] font-semibold text-brand-charcoal">
          <span className="h-2.5 w-2.5 rounded-full bg-[#B08A3E]" aria-hidden="true" />
          Seek medical advice first for
        </h3>
        <ul className="mt-3">
          {referOnSigns.map((sign) => (
            <li key={sign} className="border-t border-brand-line py-2.5 text-[0.9375rem] leading-[1.45] text-brand-muted lg:py-3 lg:text-base">
              {sign}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function WhoVisits() {
  // Canvas page "Who visits", option A (Dec 2026): one practitioner per area, as two equal cards linking to
  // their location page. Credentials appear here once. Phones show photo, area, name and availability only.
  return (
    <section
      className="mx-auto max-w-[1200px] px-[22px] pb-14 pt-16 md:pb-[4.5rem] lg:px-8 lg:pb-24 lg:pt-28"
      aria-labelledby="who-visits-heading"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <h2
          id="who-visits-heading"
          className="font-heading text-[2.125rem] font-bold leading-[1.02] tracking-[-0.035em] text-brand-charcoal lg:text-[3.75rem]"
        >
          The same face,
          <br />
          <span className="text-brand-sage">every visit.</span>
        </h2>
        <p className="text-[0.9375rem] text-brand-muted">Qualified &middot; Insured &middot; DBS-checked</p>
      </div>
      <div className="mt-6 grid gap-3 lg:mt-11 lg:grid-cols-2 lg:gap-5">
        {areas.map(({ location, href }) => {
          const practitioner = location.practitioner;
          if (!practitioner) return null;
          return (
            <Link
              key={location.slug}
              href={href}
              aria-label={`${practitioner.name}, ${location.displayName}. ${location.availability}.`}
              className={`svc-who-card group grid grid-cols-[112px_minmax(0,1fr)] overflow-hidden rounded-[22px] bg-white shadow-[0_0_0_1px_var(--color-brand-line)] transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_0_1.5px_var(--color-brand-sage)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:rounded-[28px] ${focusRing}`}
            >
              <span className="relative block min-h-[132px] bg-brand-wash lg:min-h-[340px]">
                <Image
                  src={portraits[location.slug]}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 240px, 112px"
                  className="object-cover object-[center_15%] transition-transform duration-[600ms] ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.04] motion-reduce:transition-none"
                />
              </span>
              <span className="flex flex-col p-4 lg:px-7 lg:pb-6 lg:pt-7">
                <span className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-sageDark">{location.name}</span>
                <span className="mt-1.5 font-heading text-[1.375rem] font-semibold leading-[1.1] tracking-[-0.02em] text-brand-charcoal lg:mt-2 lg:text-[1.875rem]">
                  {practitioner.name}
                </span>
                <span className="mt-2 hidden text-[0.9375rem] leading-[1.5] text-brand-muted lg:block">{location.coverage}</span>
                <span className="mt-4 hidden flex-wrap gap-1.5 lg:flex">
                  {practitioner.credentials.map((credential) => (
                    <span
                      key={credential}
                      className="inline-flex min-h-[30px] items-center rounded-full bg-white px-3 text-[0.8125rem] font-medium text-brand-charcoal shadow-[0_0_0_1px_var(--color-brand-line)]"
                    >
                      {credential}
                    </span>
                  ))}
                </span>
                <span className="min-h-3.5 flex-1" />
                <span className="flex items-center justify-between gap-2.5 text-sm text-brand-muted">
                  <span>{location.availability}</span>
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-wash text-brand-sageDeep transition-colors group-hover:bg-brand-sageDark group-hover:text-white"
                  >
                    →
                  </span>
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
