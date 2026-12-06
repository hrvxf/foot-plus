import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";

import ComfortStage from "../components/care/ComfortStage";
import SharedExperience from "../components/care/SharedExperience";
import VisitSummarySample from "../components/care/VisitSummarySample";
import AudienceSwitch from "../components/services/AudienceSwitch";
import { portraits } from "../components/site/blocks";
import { focusRing } from "../components/site/ui";
import { careSettingsReview, formatReviewMonth } from "../lib/reviews";
import { BRISTOL_BUSINESS_ID, DEFAULT_SOCIAL_IMAGE, SITE_URL, SOUTHAMPTON_BUSINESS_ID, bristolReferralForms, searchImages } from "../lib/site";

// Foot care for supported living and care homes, in both locations. Written for managers, support teams and
// families arranging visits for adults with learning disabilities, autism or extra support needs.
// Only what this audience needs and can't find elsewhere: no prices (on /prices), no treatment list (on
// /foot-care-services). Experience is described as the practitioners' combined experience, not one person's story.
// Uses the slate "care" palette (globals.css) so it reads as its own space.

const canonical = `${SITE_URL}/supported-living-foot-care`;
const title = "Foot Care for Supported Living and Care Homes | Foot+";
const description =
  "Calm foot care visits for care home residents, and for adults with learning disabilities, autism or extra support needs in supported living. Across Bristol and Southampton.";
const socialImage = DEFAULT_SOCIAL_IMAGE;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical },
  openGraph: { type: "website", siteName: "Foot+", url: canonical, title, description, images: [socialImage] },
  twitter: { card: "summary_large_image", title, description, images: [socialImage.url] },
};

const guideHref = "/advice/foot-care-visits-learning-disabilities-carers-guide";

const contacts = [
  { slug: "bristol", area: "Bristol", action: "Send Adam an enquiry", href: "/supported-living-foot-care/enquire" },
  { slug: "southampton", area: "Southampton", action: "Talk to Katie", href: "/book?location=southampton&for=client" },
] as const;

type Faq = { question: string; answer: string; list?: string[] };

const faqs: Faq[] = [
  {
    question: "What if they can't give consent?",
    answer:
      "If someone can't decide for themselves, we work with their support team and family to agree what's in their best interests.",
  },
  {
    question: "What if they get anxious?",
    answer:
      "Tell us what helps before we come, like a time of day or a familiar face, and we'll plan the visit around it.",
  },
  {
    question: "What do you need from a care home?",
    answer: "A few things make the day run smoothly:",
    list: [
      "A patient document for each resident",
      "Somewhere to park a car",
      "A well-lit room where we can set up, so residents can come to us",
      "A member of staff to bring residents to us, one after another",
      "A sink and a bathroom close by",
    ],
  },
];

// Beside the sample visit summary on desktop.
const afterPoints = [
  { title: "Every resident written up", text: "What we did, what we found and the advice we gave, ready for their care plan." },
  { title: "Flagged early", text: "Anything worrying goes to their GP, or we refer them on." },
  { title: "Next steps clear", text: "Staff know what to keep an eye on until we're back." },
];

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${canonical}#service`,
      name: "Foot care for supported living and care homes",
      serviceType: "Toenail cutting and routine foot care at home",
      description,
      url: canonical,
      areaServed: [
        { "@type": "City", name: "Bristol" },
        { "@type": "City", name: "Southampton" },
      ],
      audience: {
        "@type": "Audience",
        audienceType: "Supported living services, care homes and families of adults with learning disabilities or autism",
      },
      provider: [{ "@id": BRISTOL_BUSINESS_ID }, { "@id": SOUTHAMPTON_BUSINESS_ID }],
    },
    {
      "@type": "FAQPage",
      "@id": `${canonical}#faq`,
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.list ? `${faq.answer} ${faq.list.join("; ")}.` : faq.answer },
      })),
    },
    {
      "@type": "WebPage",
      "@id": `${canonical}#webpage`,
      name: title,
      url: canonical,
      description,
      about: { "@id": `${canonical}#service` },
      primaryImageOfPage: { "@type": "ImageObject", url: searchImages.both, width: 1200, height: 1200 },
    },
  ],
};

const eyebrow = "text-[0.6875rem] font-semibold uppercase tracking-[0.24em]";
const h2 = "mt-2.5 font-heading text-[1.875rem] font-semibold leading-[1.08] tracking-[-0.02em] md:text-[2.5rem]";

// The hero's + marks. Each pops in, staggered by its delay, then drifts slowly (globals.css: .care-plus).
const marks = [
  { className: "left-[5%] top-24 text-[1.75rem] opacity-50", delay: 0 },
  { className: "right-[6%] top-40 text-[3rem] opacity-30 lg:hidden xl:inline", delay: 120 },
  { className: "bottom-10 left-[9%] text-xl opacity-50", delay: 240 },
  { className: "right-[12%] top-8 text-lg opacity-40", delay: 360 },
  { className: "left-[38%] top-10 hidden text-base opacity-30 lg:inline", delay: 480 },
  { className: "bottom-24 right-[4%] text-[1.375rem] opacity-40", delay: 600 },
  { className: "bottom-8 left-[46%] hidden text-[2rem] opacity-25 md:inline", delay: 720 },
];

export default function SupportedLivingFootCarePage() {
  const review = careSettingsReview;
  return (
    <div data-care-page className="bg-care-bg pb-16 text-care-ink md:pb-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <AudienceSwitch />

      {/* Who it's for */}
      <section
        aria-labelledby="care-heading"
        className="relative mx-3 mt-4 overflow-hidden rounded-[32px] bg-care-deep px-6 pb-12 pt-12 text-center text-white md:mx-auto md:mt-5 md:max-w-5xl md:pb-20 md:pt-20 lg:mx-0 lg:max-w-none lg:rounded-none lg:px-0 lg:pb-24 lg:pt-[88px] lg:text-left"
      >
        {marks.map((mark) => (
          <span
            key={mark.className}
            aria-hidden="true"
            className={`care-plus pointer-events-none absolute font-heading font-semibold text-care-soft ${mark.className}`}
            style={{ "--d": `${mark.delay}ms` } as CSSProperties}
          >
            +
          </span>
        ))}
        <div className="lg:mx-auto lg:grid lg:max-w-[1200px] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-14 lg:px-8">
        <div>
        <p className={`${eyebrow} text-care-soft`}>Supported living &amp; care homes</p>
        <h1
          id="care-heading"
          className="mx-auto mt-4 max-w-[14ch] font-heading text-[2.375rem] font-bold leading-[1.05] tracking-[-0.025em] md:text-6xl lg:mx-0 lg:max-w-[15ch] lg:text-[4.75rem] lg:leading-none"
        >
          Foot care at a pace <span className="text-care-soft">that suits them.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-[32ch] text-base leading-[1.55] text-white/85 md:text-lg lg:mx-0 lg:mt-5 lg:max-w-[38ch] lg:text-[1.1875rem]">
          Calm visits for care home residents, and for adults with learning disabilities, autism or extra support needs. Across Bristol and Southampton.
        </p>
        <a
          href="#care-book"
          className={`mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-white px-7 font-heading text-[0.9375rem] font-semibold text-care-deep transition-colors hover:bg-care-mist ${focusRing}`}
          data-analytics-id="care-hero-arrange"
        >
          Arrange visits
        </a>
        </div>
        <SharedExperience id="care-experience-hero" variant="hero" className="hidden lg:block" />
        </div>
      </section>

      <ComfortStage id="care-visit" />

      <SharedExperience id="care-experience" className="lg:hidden" />
      {/* After the visit: what the home gets, before they're asked to book. */}
      <section
        aria-labelledby="care-after-heading"
        className="mx-auto max-w-xl px-[22px] pt-14 text-center md:pt-20 lg:grid lg:max-w-[1200px] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-16 lg:px-8 lg:pt-28 lg:text-left"
      >
        <div>
          <p className={`${eyebrow} text-care-deep`}>After the visit</p>
          <h2 id="care-after-heading" className={`${h2} lg:text-[2.75rem]`}>
            A summary for you, <span className="text-care-accent">after every visit.</span>
          </h2>
          {/* Desktop only: phones show the heading and the sheet, so the section fits one screen. */}
          <ul className="mt-8 hidden border-t border-care-line lg:block">
            {afterPoints.map((point) => (
              <li key={point.title} className="border-b border-care-line py-[18px]">
                <h3 className="font-heading text-lg font-semibold">{point.title}</h3>
                <p className="mt-1 text-[0.9375rem] leading-[1.55] text-care-muted">{point.text}</p>
              </li>
            ))}
          </ul>
        </div>
        <VisitSummarySample className="mt-6 lg:mt-0" />
      </section>

      {review ? (
        <figure className="mx-auto mt-14 max-w-xl px-3 md:mt-20 md:px-0 lg:mt-28 lg:max-w-[1000px]">
          <div className="rounded-[30px] bg-white px-[22px] py-7 text-center shadow-[0_0_0_1px_var(--color-care-line)] lg:bg-transparent lg:p-0 lg:shadow-none">
            <p aria-label={`Rated ${review.rating} out of 5`} className="text-lg tracking-[0.15em] text-brand-gold">
              <span aria-hidden="true">{"★".repeat(review.rating)}</span>
            </p>
            <blockquote className="mt-2 text-[1.0625rem] leading-[1.6] lg:mt-[18px] lg:font-heading lg:text-[2.125rem] lg:font-medium lg:leading-[1.3] lg:tracking-[-0.015em]">
              &ldquo;<Highlighted text={review.excerpt ?? review.text} phrase={review.highlight} />&rdquo;
            </blockquote>
            <figcaption className="mt-3 text-sm text-care-muted lg:mt-[22px] lg:text-[0.9375rem]">
              {review.name}, Google review, {formatReviewMonth(review.month)}
            </figcaption>
          </div>
        </figure>
      ) : null}

      {/* Booking */}
      <section
        id="care-book"
        aria-labelledby="care-book-heading"
        className="mx-3 mt-14 scroll-mt-24 rounded-[32px] bg-care-deep px-5 py-10 text-center text-white md:mx-auto md:mt-20 md:max-w-3xl md:px-10 md:py-14 lg:mt-28 lg:grid lg:max-w-[1200px] lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-16 lg:py-[72px] lg:text-left"
      >
        <div>
          <p className={`${eyebrow} text-care-soft`}>Booking for a group?</p>
          <h2 id="care-book-heading" className={`${h2} lg:text-[2.75rem]`}>
            Visiting a <span className="text-care-soft">care home?</span>
          </h2>
          <p className="mx-auto mt-3 max-w-[32ch] text-[0.9375rem] leading-[1.55] text-white/85 lg:mx-0 lg:mt-4 lg:max-w-[36ch] lg:text-lg">
            The same calm visit for residents who find foot care hard to manage. One resident or several, in a single visit.
          </p>
        </div>
        <div className="mx-auto mt-6 max-w-md lg:mx-0 lg:mt-0 lg:w-full lg:max-w-none">
        <ul className="flex flex-col gap-2 text-left lg:gap-3">
          {contacts.map((contact) => (
            <li key={contact.slug}>
              <Link
                href={contact.href}
                data-analytics-id={`care-book-${contact.slug}`}
                className={`flex min-h-[76px] items-center gap-3.5 rounded-[22px] bg-white py-3 pl-3 pr-4 text-care-ink transition-colors hover:bg-care-bg focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white`}
              >
                <span className="relative h-[52px] w-[52px] shrink-0 overflow-hidden rounded-full bg-care-line">
                  <Image src={portraits[contact.slug]} alt="" fill sizes="52px" className="object-cover object-[center_15%]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-heading text-lg font-semibold">{contact.area}</span>{" "}
                  <span className="text-sm text-care-muted">{contact.action}</span>
                </span>
                <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-care-deep text-white">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[0.9375rem] leading-[1.5] text-white/85">
          Visit booked in Bristol?{" "}
          <Link
            href={bristolReferralForms.careHomeResident}
            data-analytics-id="care-resident-document"
            className={`font-semibold text-white underline-offset-4 hover:underline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white`}
          >
            Complete a resident&apos;s patient document <span aria-hidden="true">→</span>
          </Link>
        </p>
        </div>
      </section>

      {/* Questions */}
      <section aria-labelledby="care-faq-heading" className="mx-auto max-w-xl px-[22px] pt-14 md:pt-20 lg:max-w-3xl lg:pt-28">
        <p className={`${eyebrow} text-center text-care-deep`}>Good to know</p>
        <h2 id="care-faq-heading" className={`${h2} mb-2 text-center lg:mb-4 lg:text-[2.75rem]`}>
          Before you <span className="text-care-accent">book.</span>
        </h2>
        {faqs.map((faq) => (
          <details key={faq.question} className="group border-b border-care-line">
            <summary
              className={`flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 py-3 font-semibold lg:min-h-16 lg:text-lg [&::-webkit-details-marker]:hidden ${focusRing}`}
            >
              {faq.question}
              <span aria-hidden="true" className="text-[1.375rem] leading-none text-care-accent transition-transform duration-300 group-open:rotate-45">
                +
              </span>
            </summary>
            <div className="pb-[18px] text-[0.9375rem] leading-[1.6] text-care-muted lg:text-base">
              <p>{faq.answer}</p>
              {faq.list ? (
                <ul className="mt-2 list-disc pl-5">
                  {faq.list.map((item) => (
                    <li key={item} className="py-0.5">{item}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </details>
        ))}
        <p className="mt-6 text-center">
          <Link href={guideHref} className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg font-semibold text-care-deep ${focusRing}`}>
            Our accessible foot care guide <span aria-hidden="true">→</span>
          </Link>
        </p>
      </section>
    </div>
  );
}

/** The review with its highlight phrase picked out in the accent colour from lg (plain on phones). */
function Highlighted({ text, phrase }: { text: string; phrase?: string }) {
  const at = phrase ? text.indexOf(phrase) : -1;
  if (!phrase || at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <span className="lg:text-care-accent">{phrase}</span>
      {text.slice(at + phrase.length)}
    </>
  );
}
