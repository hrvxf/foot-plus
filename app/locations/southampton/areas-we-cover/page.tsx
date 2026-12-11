import Link from "next/link";
import type { Metadata } from "next";
import PostcodeChecker from "../../../components/home/PostcodeChecker";
import AreaDeck, { type AreaGroup } from "../../../components/areas/AreaDeck";
import { ContactGlyph, southamptonContactActions } from "../../../components/site/ContactIcons";
import { focusRing, texturedGreen } from "../../../components/site/ui";
import PreferredImage from "../../../components/site/PreferredImage";
import { southamptonTravelSummary } from "../../../lib/travel";
import {
  coveragePlaces,
  DEFAULT_SOCIAL_IMAGE,
  locationPhones,
  SITE_URL,
  searchImages,
  SOUTHAMPTON_BUSINESS_ID,
} from "../../../lib/site";

const canonical = `${SITE_URL}/locations/southampton/areas-we-cover`;
const metaTitle = "Areas We Cover in Southampton | Home Visits";
const metaDescription =
  "Home foot and nail care visits across Southampton, from Bassett and Shirley to Bitterne, plus Romsey, Chandler’s Ford and Totton. Check your postcode in seconds.";

export const metadata: Metadata = {
  title: metaTitle,
  description: metaDescription,
  alternates: { canonical },
  openGraph: {
    images: [DEFAULT_SOCIAL_IMAGE], url: canonical, title: metaTitle, description: metaDescription },
  twitter: {
    images: [DEFAULT_SOCIAL_IMAGE.url], title: metaTitle, description: metaDescription },
  robots: { index: true, follow: true },
};

// Katie's Google Business Profile service area (coveragePlaces.southampton), in two cards: the
// Southampton neighbourhoods, then the towns around it. Keep this in step with that list.
const cityAreas = ["Bassett", "Bitterne", "Lordshill", "Lordswood", "Maybush", "Millbrook", "Portswood", "Shirley", "Swaythling"];
const nearbyTowns = coveragePlaces.southampton.filter((place) => !cityAreas.includes(place));

const deckGroups: AreaGroup[] = [
  { id: "southampton", short: "Southampton", lines: ["In", "Southampton."], places: cityAreas },
  { id: "nearby", short: "Nearby", lines: ["Around", "Southampton."], places: nearbyTowns },
];

const faqs = [
  {
    question: "How do I know if you visit my address?",
    answer:
      "Enter your postcode in the checker above. If it is a Southampton postcode, you can go straight to booking and Foot+ will confirm the exact address before your visit.",
  },
  {
    question: "Is there a travel fee?",
    answer:
      `${southamptonTravelSummary} Distances are by road, so the checker gives you an estimate for your exact postcode.`,
  },
  {
    question: "My area isn't listed. Can you still visit?",
    answer: `Probably. The list is a guide, not a limit. Check your postcode above, or call ${locationPhones.southampton.display} or email Foot+ and we'll let you know.`,
  },
  {
    question: "Can a relative or carer book for someone else?",
    answer:
      "Yes. A relative, carer or support worker can make the enquiry or be present at the visit, with consent from the person receiving care.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      "@id": `${canonical}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        {
          "@type": "ListItem",
          position: 2,
          name: "Foot+ Southampton",
          item: `${SITE_URL}/locations/southampton`,
        },
        { "@type": "ListItem", position: 3, name: "Areas We Cover", item: canonical },
      ],
    },
    {
      "@type": "Service",
      "@id": `${canonical}#service`,
      name: "Home-visit foot care in Southampton",
      serviceType: "Home visit foot care",
      provider: { "@id": SOUTHAMPTON_BUSINESS_ID },
      areaServed: coveragePlaces.southampton.map((name) => ({ "@type": "Place", name })),
      url: canonical,
    },
    {
      "@type": "FAQPage",
      "@id": `${canonical}#faq`,
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ],
};

const contactLabels = { phone: "Call", whatsapp: "WhatsApp", email: "Email" } as const;

export default function SouthamptonAreasWeCoverPage() {
  return (
    <main className="pb-16">
      <PreferredImage path="/locations/southampton/areas-we-cover" image={searchImages.southampton} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <section className="px-6 pb-6 pt-8 text-center md:pt-14" aria-labelledby="areas-page-heading">
        <nav aria-label="Breadcrumb" className="mb-3.5 text-[0.8125rem] text-brand-muted">
          <ol className="flex justify-center gap-1.5">
            <li>
              <Link href="/locations/southampton" className={`rounded font-semibold text-brand-sageDeep ${focusRing}`}>
                Foot+ Southampton
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">Areas we cover</li>
          </ol>
        </nav>
        <h1
          id="areas-page-heading"
          className="font-heading text-[2.625rem] font-bold leading-[1.04] tracking-[-0.03em] text-brand-charcoal md:text-7xl"
        >
          Home visits
          <br />
          <span className="text-brand-sage">across Southampton.</span>
        </h1>
      </section>

      <div className="mx-3.5 max-w-md rounded-3xl bg-white p-5 shadow-[0_18px_40px_-26px_rgba(36,48,40,0.45),0_0_0_1px_var(--color-brand-line)] sm:mx-auto">
        <PostcodeChecker
          tone="compact"
          source="southampton-areas"
          bookLocation="southampton"
          title="Do we visit you?"
          label="Postcode for the visit"
          helper="Or find your area below."
        />
      </div>

      <AreaDeck groups={deckGroups} />

      <section className="mx-auto max-w-2xl px-4 pt-10 md:pt-16" aria-labelledby="faq-heading">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.24em] text-brand-sageDark">Good to know</p>
        <h2
          id="faq-heading"
          className="mt-2.5 text-center font-heading text-[2rem] font-bold leading-[1.06] tracking-[-0.025em] text-brand-charcoal md:text-5xl"
        >
          Coverage <span className="text-brand-sage">questions.</span>
        </h2>
        <div className="mt-6 flex flex-col gap-2.5">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-[22px] bg-white shadow-[0_0_0_1px_var(--color-brand-line)] [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className={`flex cursor-pointer list-none items-center justify-between gap-3.5 rounded-[22px] px-5 py-[18px] font-semibold text-brand-charcoal ${focusRing}`}>
                {faq.question}
                <span
                  aria-hidden="true"
                  className="relative h-[30px] w-[30px] shrink-0 rounded-full bg-brand-wash transition-[transform,background-color] duration-500 before:absolute before:left-1/2 before:top-1/2 before:h-0.5 before:w-[11px] before:-translate-x-1/2 before:-translate-y-1/2 before:rounded before:bg-brand-sageDeep after:absolute after:left-1/2 after:top-1/2 after:h-0.5 after:w-[11px] after:-translate-x-1/2 after:-translate-y-1/2 after:rotate-90 after:rounded after:bg-brand-sageDeep group-open:rotate-45 group-open:bg-brand-sageDark group-open:before:bg-white group-open:after:bg-white"
                />
              </summary>
              <p className="px-5 pb-[18px] text-[0.9375rem] leading-[1.55] text-brand-muted">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section
        className={`${texturedGreen} mx-3.5 mt-10 rounded-[28px] px-[22px] pb-8 pt-11 text-center md:mx-auto md:max-w-2xl md:py-14`}
        aria-labelledby="ask-heading"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-sageLight">Not sure?</p>
        <h2 id="ask-heading" className="mt-3 font-heading text-[2rem] font-bold leading-[1.06] tracking-[-0.02em] md:text-5xl">
          Just ask
          <br />
          <span className="text-brand-sageLight">Katie.</span>
        </h2>
        <Link
          href="/book?location=southampton"
          className={`mx-auto mt-6 flex h-[52px] max-w-sm items-center justify-center rounded-full bg-brand-offwhite px-7 font-semibold text-brand-sageDeep transition-colors hover:bg-white ${focusRing}`}
          data-analytics-id="southampton-areas-close-book"
        >
          Request a visit
        </Link>
        <ul className="mt-4 flex justify-center gap-5">
          {southamptonContactActions({ analyticsPrefix: "southampton-areas-close" }).map((action) => (
            <li key={action.kind}>
              <a
                href={action.href}
                aria-label={action.label}
                target={action.external ? "_blank" : undefined}
                rel={action.external ? "noopener noreferrer" : undefined}
                data-analytics-id={action.analyticsId}
                className="group flex flex-col items-center gap-1.5 rounded-xl focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span className="flex h-[46px] w-[46px] items-center justify-center rounded-full bg-white/12 transition-colors group-hover:bg-white/20">
                  <ContactGlyph kind={action.kind} className="h-[19px] w-[19px]" />
                </span>
                <span aria-hidden="true" className="text-[0.71875rem] text-white/75">
                  {contactLabels[action.kind]}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
