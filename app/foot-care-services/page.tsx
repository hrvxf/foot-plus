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
import { focusRing } from "../components/site/ui";
import { serviceLocations } from "../lib/locations";
import { getRating } from "../lib/reviews";
import { referOnSigns, serviceDetails, servicesFaqs } from "../lib/services";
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
    {
      "@type": "FAQPage",
      "@id": `${PAGE_URL}#faq`,
      mainEntity: servicesFaqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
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

// Page order (Dec 2026, one section at a time on the canvas "Foot+ individuals page prototype"):
// hero with the appointment card (AppointmentCard), "Your first visit" (FirstVisit, pinned on desktop),
// "What we help with" (ServiceIndex), "Time to do it properly." (PriceRings), "The same face, every visit."
// (WhoVisits), "Good to know" (GoodToKnow: questions + GP / 111) and "Send a request." (ClosingRequest).
// Sections share a 1200px frame and are 112px apart on desktop, 80px on phones.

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
      <WhoVisits />
      <GoodToKnow />
      <ClosingRequest />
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
      className="mx-auto max-w-[1200px] px-[22px] pb-14 pt-9 lg:flex lg:items-center lg:gap-[72px] lg:px-8 lg:pb-28 lg:pt-24"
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

function WhoVisits() {
  // Canvas page "Who visits", option A (Dec 2026): one practitioner per area, as two equal cards linking to
  // their location page. Credentials appear here once. Phones show photo, area, name and availability only.
  return (
    <section
      className="mx-auto max-w-[1200px] px-[22px] pt-20 lg:px-8 lg:pt-28"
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

function GoodToKnow() {
  // Canvas page "Good to know", option A (Dec 2026): questions on the left (one open at a time, native
  // <details name> so every answer is in the HTML and it works without JS), GP / 111 panel beside them.
  return (
    <section aria-labelledby="know-heading" className="mx-auto max-w-[1200px] px-[22px] pt-20 lg:px-8 lg:pt-28">
      <h2
        id="know-heading"
        className="font-heading text-[2.125rem] font-bold leading-[1.02] tracking-[-0.035em] text-brand-charcoal lg:text-[3.75rem]"
      >
        Good
        <br />
        <span className="text-brand-sage">to know.</span>
      </h2>
      <div className="mt-6 grid gap-7 lg:mt-11 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start lg:gap-16">
        <div className="border-t-[1.5px] border-brand-charcoal">
          {servicesFaqs.map((faq, index) => (
            <details key={faq.question} name="services-faq" open={index === 0} className="group border-b border-brand-line">
              <summary
                className={`flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-5 rounded-lg px-1 font-heading text-[1.0625rem] font-semibold leading-snug text-brand-charcoal lg:min-h-[68px] lg:text-xl [&::-webkit-details-marker]:hidden ${focusRing}`}
              >
                {faq.question}
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-wash text-xl text-brand-sageDeep transition-colors group-hover:bg-brand-sageDark group-hover:text-white"
                >
                  <span className="group-open:hidden">+</span>
                  <span className="hidden group-open:inline">&minus;</span>
                </span>
              </summary>
              <p className="pb-4 pl-1 pr-11 text-[0.9375rem] leading-[1.55] text-brand-muted lg:pb-[22px] lg:pr-16 lg:text-[1.0625rem] lg:leading-[1.6]">
                {faq.answer}
                {faq.link && (
                  <>
                    {" "}
                    <Link href={faq.link.href} className="font-semibold text-brand-sageDeep underline-offset-2 hover:underline">
                      {faq.link.label}
                    </Link>
                  </>
                )}
              </p>
            </details>
          ))}
        </div>
        <div className="lg:sticky lg:top-28">
          {/* A safety notice: kept in full, with its own amber marker so it doesn't read like the rest. */}
          <aside
            aria-labelledby="gp-heading"
            className="rounded-[22px] bg-white px-5 pb-1.5 pt-5 shadow-[0_0_0_1px_var(--color-brand-line)] lg:rounded-[26px] lg:px-[30px] lg:pb-3.5 lg:pt-[26px]"
          >
            <h3 id="gp-heading" className="flex items-center gap-2.5 font-heading text-[1.0625rem] font-semibold text-brand-charcoal">
              <span className="h-2.5 w-2.5 rounded-full bg-[#B08A3E]" aria-hidden="true" />
              Call your GP or 111 first for
            </h3>
            <ul className="mt-3">
              {referOnSigns.map((sign) => (
                <li key={sign} className="border-t border-brand-line py-2.5 text-sm leading-[1.45] text-brand-muted lg:py-3 lg:text-[0.9375rem]">
                  {sign}
                </li>
              ))}
            </ul>
          </aside>
          <p className="mt-4 px-1 text-sm leading-[1.55] text-brand-muted">
            We provide routine foot care at home. We don&rsquo;t diagnose conditions or give emergency care.
          </p>
        </div>
      </div>
    </section>
  );
}

function ClosingRequest() {
  // Canvas page "Good to know", option C's ending: both faces, one clear request.
  return (
    <section
      aria-labelledby="request-heading"
      className="mx-auto max-w-[1200px] px-[22px] pb-20 pt-20 text-center lg:px-8 lg:pb-28 lg:pt-28"
    >
      <div className="mb-5 flex justify-center lg:mb-[26px]">
        {areas.map(({ location }, index) => (
          <Image
            key={location.slug}
            src={portraits[location.slug]}
            alt=""
            width={144}
            height={144}
            className={`h-[60px] w-[60px] rounded-full object-cover object-[center_15%] shadow-[0_0_0_4px_var(--color-brand-offwhite)] lg:h-[72px] lg:w-[72px] ${index > 0 ? "-ml-3.5" : ""}`}
          />
        ))}
      </div>
      <h2
        id="request-heading"
        className="font-heading text-[2.125rem] font-bold leading-[1.02] tracking-[-0.035em] text-brand-charcoal lg:text-[3.75rem]"
      >
        Send a request.
        <br />
        <span className="text-brand-sage">We do the rest.</span>
      </h2>
      <p className="mx-auto mt-4 max-w-[460px] text-[1.0625rem] leading-[1.55] text-brand-muted lg:mt-[18px] lg:text-lg">
        Adam or Katie will usually reply within 24 hours, with a day that suits.
      </p>
      <p className="mt-7">
        <Link
          href="/book"
          className={`inline-flex min-h-14 w-full items-center justify-center rounded-full bg-brand-sageDark px-[30px] text-[1.0625rem] font-semibold text-white transition-colors hover:bg-brand-sageDeep sm:w-auto ${focusRing}`}
        >
          Request a visit
        </Link>
      </p>
    </section>
  );
}
