import type { Metadata } from "next";

import BristolNailPage from "../components/nails/BristolNailPage";
import { ADAM_ID, BRISTOL_BUSINESS_ID, DEFAULT_SOCIAL_IMAGE, prices, SITE_URL, searchImages } from "../lib/site";
import PreferredImage from "../components/site/PreferredImage";
import { googleRatingLine } from "../lib/reviews";

const canonical = `${SITE_URL}/toenail-cutting-bristol`;
const title = "Toenail Cutting in Bristol | Nail Cutting at Home | Foot+";
const description = `We come to you. Toenail cutting in your own home across Bristol, by a qualified Foot Health Practitioner. ${googleRatingLine("bristol")}Check your postcode and request a visit.`;
// Route-level openGraph/twitter objects replace the layout's, so restate the
// site-wide social image, site name and card type here.
const socialImage = DEFAULT_SOCIAL_IMAGE;
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical },
  openGraph: {
    type: "website",
    siteName: "Foot+",
    url: canonical,
    title,
    description,
    images: [socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [socialImage.url],
  },
  robots: { index: true, follow: true },
};
// Written as Adam ("I"), like the Bristol location page. Also published as FAQPage structured data.
const faqs = [
  {
    question: "Can you come just to cut my toenails?",
    answer: "Yes. Nail cutting on its own is a perfectly good reason for a visit.",
  },
  {
    question: "Can you cut thick toenails?",
    answer:
      "Yes, where suitable. I reduce them carefully, so they’re easier to manage and more comfortable in shoes.",
  },
  {
    question: "I have diabetes. Can you cut my nails?",
    answer:
      "Yes. I check circulation and sensation at your first visit and at reviews. Urgent problems need your GP.",
  },
  {
    question: "How often will I need a visit?",
    answer: "I usually suggest every 6 to 8 weeks. It depends how fast your nails grow.",
  },
  {
    question: "Can I arrange it for someone else?",
    answer:
      "Yes. Lots of visits are arranged by a relative or carer, with the person’s agreement. You’re welcome to be there.",
  },
  {
    question: "Can two of us be seen together?",
    answer: "Yes, and there’s no travel charge.",
  },
  {
    question: "What is a Foot Health Practitioner?",
    answer: "Someone trained in routine nail and foot care. If you need a podiatrist or your GP, I’ll tell you.",
  },
  {
    question: "How do I pay?",
    answer: "At the end of the visit, by cash, card, cheque or bank transfer.",
  },
];
const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${canonical}#service`,
      name: "Toenail cutting at home in Bristol",
      serviceType: "Routine toenail cutting and nail care",
      description,
      url: canonical,
      areaServed: { "@type": "City", name: "Bristol" },
      provider: { "@id": BRISTOL_BUSINESS_ID },
      offers: prices.map((price, index) => ({
        "@type": "Offer",
        name: price.name,
        price: price.price.replace(/[^0-9.]/g, ""),
        priceCurrency: "GBP",
        url: `${SITE_URL}/prices`,
        description: `${index === 0 ? "First" : "Returning patient"} home-visit appointment. Any travel supplement is confirmed before booking.`,
      })),
    },
    {
      "@type": "WebPage",
      "@id": `${canonical}#webpage`,
      name: title,
      url: canonical,
      description,
      mainEntity: { "@id": `${canonical}#service` },
      about: { "@id": BRISTOL_BUSINESS_ID },
      author: { "@id": ADAM_ID },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Foot+ Bristol",
          item: `${SITE_URL}/locations/bristol`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Toenail cutting",
          item: canonical,
        },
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
export default function ToenailCuttingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <PreferredImage path="/toenail-cutting-bristol" image={searchImages.bristol} />
      <BristolNailPage faqs={faqs} />
    </>
  );
}
