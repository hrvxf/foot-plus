import type { Metadata } from "next";

import NailCuttingPage from "../components/site/NailCuttingPage";
import { serviceLocations } from "../lib/locations";
import { DEFAULT_SOCIAL_IMAGE, locationEmails, locationPhones, prices, SITE_URL, searchImages } from "../lib/site";
import PreferredImage from "../components/site/PreferredImage";
import { googleRatingLine } from "../lib/reviews";

// Southampton counterpart of /toenail-cutting-bristol. Keep it specific to
// Southampton (practitioner, coverage, travel base) rather than a copy of the
// Bristol page with the town swapped, so the two don't read as duplicates.

const canonical = `${SITE_URL}/toenail-cutting-southampton`;
const SOUTHAMPTON_BUSINESS_ID = `${SITE_URL}/locations/southampton#medicalbusiness`;
const title = "Toenail Cutting at Home in Southampton | Foot+";
const description = `We come to you. Toenail cutting in your own home across Southampton, Romsey, Chandler's Ford and Totton with Katie Preston, Foot Health Practitioner. ${googleRatingLine("southampton")}Request a visit.`;
const bookingHref = "/book?location=southampton&service=nails";

const socialImage = DEFAULT_SOCIAL_IMAGE;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical },
  openGraph: { type: "website", siteName: "Foot+", url: canonical, title, description, images: [socialImage] },
  twitter: { card: "summary_large_image", title, description, images: [socialImage.url] },
  robots: { index: true, follow: true },
};

const faqs = [
  {
    question: "Can you visit just to cut my toenails?",
    answer:
      "Yes. Toenail cutting can be the only reason for your visit. Katie checks your feet first and can help with other routine nail or skin care while she is there.",
  },
  {
    question: "Can you cut thick or hard toenails?",
    answer:
      "Where suitable, Katie can trim and carefully reduce thick nails. This manages the nail; it does not diagnose or cure what caused the thickening.",
  },
  {
    question: "Is this a pedicure or a podiatry appointment?",
    answer:
      "Neither. It's routine nail and foot care from a qualified Foot Health Practitioner.",
  },
  {
    question: "Do you visit older people at home?",
    answer:
      "Yes. Katie comes to you, so there is no travelling or waiting room. It suits older people, and anyone who can't easily reach their feet or get out.",
  },
  {
    question: "Can I book for a parent or someone I care for?",
    answer:
      "Yes. A relative, carer or support worker can arrange the visit and be there, with the agreement of the person receiving care.",
  },
  {
    question: "Is there a travel charge?",
    answer:
      "Travel is free within 2 miles of Katie's base, £5 from 2 to 7 miles, and from £10 beyond that. We confirm any fee before you book.",
  },
];

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${canonical}#service`,
      name: "Toenail cutting at home in Southampton",
      serviceType: "Routine toenail cutting and nail care",
      description,
      url: canonical,
      areaServed: { "@type": "City", name: "Southampton" },
      provider: { "@id": SOUTHAMPTON_BUSINESS_ID },
      offers: prices.map((price, index) => ({
        "@type": "Offer",
        name: price.name,
        price: price.price.replace(/[^0-9.]/g, ""),
        priceCurrency: "GBP",
        url: `${SITE_URL}/prices`,
        description: `${index === 0 ? "First" : "Returning patient"} home-visit appointment. Any travel fee is confirmed before booking.`,
      })),
    },
    {
      "@type": "WebPage",
      "@id": `${canonical}#webpage`,
      name: title,
      url: canonical,
      description,
      mainEntity: { "@id": `${canonical}#service` },
      about: { "@id": SOUTHAMPTON_BUSINESS_ID },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Foot+ Southampton", item: `${SITE_URL}/locations/southampton` },
        { "@type": "ListItem", position: 2, name: "Toenail cutting", item: canonical },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ],
};

export default function ToenailCuttingSouthamptonPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <PreferredImage path="/toenail-cutting-southampton" image={searchImages.southampton} />
      <NailCuttingPage
        location={serviceLocations.southampton}
        intro="Home visits for older people, and anyone who can't easily get out. Katie Preston cuts, files and thins difficult toenails."
        coverage={serviceLocations.southampton.coverage}
        aboutHref="/locations/southampton#katie-preston"
        bookingHref={bookingHref}
        contactActions={[
          { kind: "phone", href: locationPhones.southampton.href, label: `Call Foot+ Southampton on ${locationPhones.southampton.display}`, analyticsId: "nails-soton-hero-phone" },
          { kind: "email", href: locationEmails.southampton.href, label: locationEmails.southampton.label, analyticsId: "nails-soton-hero-email" },
        ]}
        faqs={faqs}
        analyticsPrefix="nails-soton"
      />
    </>
  );
}
