import Image from "next/image";
import Link from "next/link";

import PostcodeChecker from "../home/PostcodeChecker";
import PriceRings from "../services/PriceRings";
import { portraitBlurs, portraits } from "../site/blocks";
import { bristolContactActions } from "../site/ContactIcons";
import DesktopActionPill from "../site/DesktopActionPill";
import MobileActions, { MobileBarDock } from "../site/MobileActions";
import { focusRing } from "../site/ui";
import { getAdviceArticle } from "../../lib/advice";
import { serviceLocations } from "../../lib/locations";
import { getRating, getReviewLinks, reviewLocations } from "../../lib/reviews";
import { referOnSigns } from "../../lib/services";
import { locationPhones } from "../../lib/site";
import { FREE_UP_TO_MILES } from "../../lib/travel";

// /toenail-cutting-bristol (Dec 2026), in the /foot-care-services style and written as Adam ("I").
// Order: hero with the illustrated Bristol map, what's included, Adam and how a visit goes, one review,
// prices (PriceRings), "Do I visit you?", "Good to know" with the GP / 111 panel, closing request.
// Southampton still uses site/NailCuttingPage.tsx.

const bristol = serviceLocations.bristol;
const bookingHref = "/book?location=bristol&service=nails";
const analyticsId = "nails";

const section = "mx-auto max-w-[1200px] px-[22px] pt-20 lg:px-8 lg:pt-28";
const heading =
  "font-heading text-[2.125rem] font-bold leading-[1.02] tracking-[-0.035em] text-brand-charcoal lg:text-[3.75rem]";
const twoColumns = "grid gap-9 lg:grid-cols-2 lg:items-center lg:gap-16";
const arrowLink = `inline-flex min-h-11 items-center gap-1.5 rounded-lg font-semibold text-brand-sageDeep ${focusRing}`;
const solidButton = `inline-flex min-h-14 items-center justify-center rounded-full bg-brand-sageDark px-[30px] text-[1.0625rem] font-semibold text-white transition-colors hover:bg-brand-sageDeep ${focusRing}`;

const included = [
  { title: "Checked first.", text: "Your feet and nails, looked over before I start." },
  { title: "Cut and filed.", text: "To a comfortable length, with smooth edges." },
  { title: "Thick nails reduced.", text: "Carefully, where suitable, so shoes feel better." },
  { title: "Advice to keep.", text: "On footwear, and looking after your nails between visits." },
  { title: "Fingernails too.", text: "No extra cost. Just ask." },
];

const steps = [
  {
    title: "You send a request.",
    text: "Online, by phone or on WhatsApp. I’ll usually reply within 24 hours, with a day that suits.",
  },
  { title: "I come to you.", text: "I bring my own seat. A chair for you and good light is all we need." },
  { title: "We agree what to do.", text: "A chat and a proper look first. Nothing happens that you’re not happy with." },
  { title: "Then put your feet up.", text: "I’ll take care of the rest, in no rush." },
];

// A guide to the areas visited, not a limit; the full list is on the Bristol areas page.
const places = ["Clifton", "Redland", "Bishopston", "Henleaze", "Bedminster", "Southville", "Easton"];

const related = [
  ...[
    "why-toenails-are-difficult-to-cut",
    "how-often-older-adults-should-cut-toenails",
    "thickened-toenails-causes-treatment-and-when-to-worry",
  ].flatMap((slug) => {
    const article = getAdviceArticle(slug);
    return article ? [{ href: `/advice/${slug}`, label: article.shortTitle }] : [];
  }),
  { href: "/corn-treatment", label: "Corns" },
  { href: "/hard-skin-and-callus", label: "Hard skin and callus" },
  { href: "/cracked-heels", label: "Cracked heels" },
];

export type NailFaq = { question: string; answer: string };

export default function BristolNailPage({ faqs }: { faqs: NailFaq[] }) {
  return (
    <div>
      <Hero />
      <Included />
      <AdamAndVisit />
      <ReviewBand />
      <PriceRings
        note={`One price covers your nails and any suitable skin care. Travel is free under ${FREE_UP_TO_MILES} miles. Further away there’s a small fee, confirmed before you book.`}
      />
      <WhereIVisit />
      <GoodToKnow faqs={faqs} />
      <ClosingRequest />
      <MobileActions bookingHref={bookingHref} callHref={locationPhones.bristol.href} analyticsId={analyticsId} />
      <DesktopActionPill
        people={[
          {
            firstName: "Adam",
            portrait: portraits.bristol,
            town: bristol.name,
            phoneDisplay: locationPhones.bristol.display,
            callHref: locationPhones.bristol.href,
          },
        ]}
        bookingHref={bookingHref}
        analyticsId={analyticsId}
      />
    </div>
  );
}

function Hero() {
  const rating = getRating("bristol");
  const whatsapp = bristolContactActions({ analyticsPrefix: "nails-hero" }).find((action) => action.kind === "whatsapp");
  return (
    <section
      aria-labelledby="nail-heading"
      className="mx-auto grid max-w-[1200px] gap-9 px-[22px] pt-8 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8 lg:pt-16"
    >
      <div>
        <nav aria-label="Breadcrumb" className="text-sm text-brand-muted">
          <ol className="flex items-center gap-2">
            <li>
              <Link href={bristol.href} className={`inline-flex min-h-11 items-center rounded font-semibold text-brand-sageDeep ${focusRing}`}>
                {bristol.displayName}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">Toenail cutting</li>
          </ol>
        </nav>
        <h1
          id="nail-heading"
          className="mt-2 font-heading text-[clamp(2.4rem,11vw,2.75rem)] font-bold leading-[1.02] tracking-[-0.035em] text-brand-charcoal md:text-6xl lg:text-[3.125rem] xl:text-[3.75rem]"
        >
          Toenail cutting in&nbsp;Bristol,
          <br />
          <span className="text-brand-sage">in your own chair.</span>
        </h1>
        <p className="mt-5 text-lg leading-[1.55] text-brand-muted">No reaching, no travelling, no rushing. I&nbsp;come to you.</p>
        {rating && rating.average >= 4.5 && (
          <p className="mt-4 flex flex-wrap items-center gap-x-2 text-[0.9375rem] font-medium text-brand-charcoal">
            <span aria-hidden="true" className="tracking-[2px] text-brand-gold">
              ★★★★★
            </span>
            {rating.average.toFixed(1)} from {rating.count} Google reviews
          </p>
        )}
        <div className="mt-8 hidden items-center gap-6 md:flex" data-hero-actions>
          <Link href={bookingHref} className={solidButton} data-analytics-id="nails-hero-book">
            Request a visit
          </Link>
          {whatsapp && (
            <a href={whatsapp.href} target="_blank" rel="noopener noreferrer" className={arrowLink} data-analytics-id={whatsapp.analyticsId}>
              {whatsapp.label}
            </a>
          )}
        </div>
      </div>
      <div className="relative mx-auto w-full max-w-[560px] rotate-[1.2deg] overflow-hidden rounded-[32px] bg-brand-sageDark shadow-[0_30px_60px_-34px_rgba(36,48,40,0.6)]">
        {/* Illustration only. Nothing on it marks a home or base address. */}
        <Image
          src="/images/bristol-map.svg"
          alt="Illustrated map of Bristol, with the Suspension Bridge, Cabot Tower, a ship, a row of houses and two hot air balloons"
          width={1000}
          height={863}
          unoptimized
          priority
          className="block h-auto w-full"
        />
        <p className="absolute left-[22px] top-5 font-heading text-[1.5625rem] font-bold leading-[1.1] tracking-[-0.03em] text-white lg:left-8 lg:top-[26px] lg:text-[2.125rem]">
          All over
          <br />
          Bristol.
        </p>
      </div>
    </section>
  );
}

function Included() {
  return (
    <section aria-labelledby="included-heading" className={section}>
      <h2 id="included-heading" className={heading}>
        More than
        <br />
        <span className="text-brand-sage">a quick trim.</span>
      </h2>
      <ul className="mt-6 border-t-[1.5px] border-brand-charcoal lg:mt-11">
        {included.map((item) => (
          <li key={item.title} className="grid gap-x-16 gap-y-1 border-b border-brand-line py-4 lg:grid-cols-2 lg:items-center lg:py-5">
            <h3 className="font-heading text-[1.375rem] font-semibold leading-[1.15] tracking-[-0.02em] text-brand-charcoal lg:text-[2rem]">
              {item.title}
            </h3>
            <p className="text-base leading-[1.55] text-brand-muted lg:text-[1.0625rem]">{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function AdamAndVisit() {
  return (
    <section aria-labelledby="visit-heading" className={`${section} ${twoColumns}`}>
      <figure className="overflow-hidden rounded-[32px] bg-brand-wash">
        <Image
          src={portraits.bristol}
          alt={bristol.practitioner?.imageAlt ?? ""}
          width={900}
          height={1074}
          sizes="(min-width: 1024px) 540px, 100vw"
          className="block aspect-square w-full object-cover object-top mix-blend-multiply"
        />
        <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 bg-brand-sageDark px-6 py-4 text-white">
          <span>
            <span className="block font-heading text-xl font-semibold">{bristol.practitioner?.name}</span>
            <span className="whitespace-nowrap text-sm">Qualified &middot; Insured &middot; DBS-checked</span>
          </span>
          <Link
            href="/locations/bristol#adam-james"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg font-semibold focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            About me <span aria-hidden="true">→</span>
          </Link>
        </figcaption>
      </figure>
      <div>
        <h2 id="visit-heading" className={heading}>
          It&rsquo;s me,
          <br />
          <span className="text-brand-sage">every time.</span>
        </h2>
        <ol className="mt-7 flex flex-col gap-6 lg:mt-8">
          {steps.map((step, index) => (
            <li key={step.title} className="flex gap-4">
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-sageDark font-heading text-sm font-semibold text-white"
              >
                {index + 1}
              </span>
              <div>
                <h3 className="font-heading text-xl font-semibold leading-[1.5] text-brand-charcoal">{step.title}</h3>
                <p className="mt-0.5 text-base leading-[1.55] text-brand-muted">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Hazel W.'s review (word for word, trimmed with "…"), chosen because it's about nails. Hides itself if it changes. */
function ReviewBand() {
  const review = reviewLocations.bristol.reviews.find((item) => item.name === "Hazel W.");
  const highlight = review?.highlight;
  const start = review ? review.text.indexOf("toes and feet") : -1;
  if (!review || !highlight || start < 0) return null;
  const [before, after] = review.text.slice(start).split(highlight);
  if (after === undefined) return null;
  const rating = getRating("bristol");
  const readUrl = getReviewLinks("bristol")[0]?.readUrl;
  return (
    <section aria-label="A Google review" className="mt-20 bg-brand-sageDeep text-white lg:mt-28">
      <figure className="mx-auto max-w-[1200px] px-[22px] py-16 lg:px-8 lg:py-[104px]">
        <span role="img" aria-label={`${review.rating} out of 5 stars`} className="text-lg tracking-[3px] text-brand-goldLight">
          {"★".repeat(review.rating)}
        </span>
        <blockquote className="mt-4 max-w-[20em] font-heading text-[1.75rem] font-semibold leading-[1.14] tracking-[-0.035em] lg:text-[3.25rem]">
          “…{before}
          <span className="text-[#A9CBB5]">{highlight}</span>
          {after}”
        </blockquote>
        <figcaption className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1">
          {review.name}, Google review
          {readUrl && rating && (
            <a
              href={readUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg font-semibold focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Read all {rating.count} reviews <span aria-hidden="true">→</span>
            </a>
          )}
        </figcaption>
      </figure>
    </section>
  );
}

function WhereIVisit() {
  return (
    <section aria-labelledby="where-heading" className={`${section} ${twoColumns}`}>
      <div>
        <h2 id="where-heading" className={heading}>
          Do I
          <br />
          <span className="text-brand-sage">visit you?</span>
        </h2>
        <p className="mt-5 font-heading text-[1.375rem] font-semibold leading-[1.35] tracking-[-0.02em] lg:mt-6 lg:text-[2rem]">
          {places.map((place, index) => (
            <span key={place}>
              <span className={index % 2 ? "text-brand-sageDark" : "text-brand-charcoal"}>{place}</span>
              {index < places.length - 1 && <span className="text-brand-sageLight">{"\u00a0"}+ </span>}
            </span>
          ))}
        </p>
        <Link href="/locations/bristol/areas-we-cover" className={`${arrowLink} mt-2`}>
          See every area in Bristol <span aria-hidden="true">→</span>
        </Link>
      </div>
      <PostcodeChecker source={analyticsId} bookLocation="bristol" label="Your postcode" helper="See if I visit, and any travel fee." />
    </section>
  );
}

function GoodToKnow({ faqs }: { faqs: NailFaq[] }) {
  return (
    <section aria-labelledby="know-heading" className={section}>
      <h2 id="know-heading" className={heading}>
        Good
        <br />
        <span className="text-brand-sage">to know.</span>
      </h2>
      <div className="mt-6 grid gap-9 lg:mt-11 lg:grid-cols-2 lg:items-start lg:gap-16">
        <div className="border-t-[1.5px] border-brand-charcoal">
          {faqs.map((faq, index) => (
            <details key={faq.question} name="nail-faq" open={index === 0} className="group border-b border-brand-line">
              <summary
                className={`flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-5 rounded-lg px-1 py-2 font-heading text-[1.0625rem] font-semibold leading-snug text-brand-charcoal lg:min-h-[66px] lg:text-lg [&::-webkit-details-marker]:hidden ${focusRing}`}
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
              <p className="pb-4 pl-1 pr-11 text-base leading-[1.6] text-brand-muted lg:pb-5 lg:text-[1.0625rem]">{faq.answer}</p>
            </details>
          ))}
        </div>
        <div>
          {/* A safety notice: kept in full, as on /foot-care-services. */}
          <aside aria-labelledby="gp-heading" className="lg:pt-5">
            <h3 id="gp-heading" className="flex items-center gap-2.5 font-heading text-[1.0625rem] font-semibold text-brand-charcoal lg:text-lg">
              <span className="h-2.5 w-2.5 rounded-full bg-[#B08A3E]" aria-hidden="true" />
              Call your GP or 111 first for
            </h3>
            <ul className="mt-3 border-b border-brand-line">
              {referOnSigns.map((sign) => (
                <li key={sign} className="border-t border-brand-line py-3 text-base leading-[1.45] text-brand-muted">
                  {sign}
                </li>
              ))}
            </ul>
          </aside>
          <nav aria-labelledby="related-heading" className="mt-10">
            <h3 id="related-heading" className="font-heading text-[1.0625rem] font-semibold text-brand-charcoal lg:text-lg">
              While you&rsquo;re here
            </h3>
            <ul className="mt-1">
              {related.map((link) => (
                <li key={link.href} className="border-b border-brand-line">
                  <Link
                    href={link.href}
                    className={`flex min-h-[50px] items-center justify-between gap-4 py-2 leading-snug rounded-lg font-semibold text-brand-sageDeep transition-colors hover:text-brand-charcoal ${focusRing}`}
                  >
                    {link.label}
                    <span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </section>
  );
}

function ClosingRequest() {
  return (
    <section aria-labelledby="request-heading" className={`${section} pb-20 text-center lg:pb-28`}>
      <Image
        src={portraits.bristol}
        placeholder="blur"
        blurDataURL={portraitBlurs.bristol}
        alt=""
        width={152}
        height={152}
        className="mx-auto mb-5 h-[76px] w-[76px] rounded-full bg-brand-wash object-cover object-[center_15%]"
      />
      <h2 id="request-heading" className={heading}>
        Tidy toes,
        <br />
        <span className="text-brand-sage">no trip out.</span>
      </h2>
      <p className="mx-auto mt-4 max-w-[460px] text-[1.0625rem] leading-[1.55] text-brand-muted lg:mt-[18px] lg:text-lg">
        Send a request. I&rsquo;ll usually reply within 24 hours, with a day that suits.
      </p>
      {/* Phones: the sticky Request / Call bar settles into this row (MobileActions). */}
      <MobileBarDock bookingHref={bookingHref} callHref={locationPhones.bristol.href} analyticsId={analyticsId} className="-mx-2 mt-7" />
      <p className="mt-7 hidden md:block">
        <Link href={bookingHref} className={solidButton} data-analytics-id="nails-closing-book">
          Request a visit
        </Link>
      </p>
    </section>
  );
}
