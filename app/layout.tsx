import "./globals.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import CookieConsent from "./components/CookieConsent";
import AnalyticsClickTracker from "./components/AnalyticsClickTracker";
import RouteViewTransition from "./components/RouteViewTransition";
import PortraitWarmup from "./components/PortraitWarmup";
import { entryAnimationScript } from "./lib/entryAnimation";

import { ADAM_ID, BRISTOL_BUSINESS_ID, DEFAULT_SOCIAL_IMAGE, LOGO_IMAGE, SITE_URL, SOUTHAMPTON_BUSINESS_ID, facebookUrl } from "./lib/site";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  manifest: "/site.webmanifest",
  applicationName: "Foot+",

  // No site-wide canonical: every indexable page sets its own. A default here
  // would point 404s and any page that forgot one at the homepage.

  title: {
    default: "Foot+",
    template: "%s | Foot+",
  },

  description:
    "Professional nail and foot care at home. Appointments available in Bristol and Southampton.",

  openGraph: {
    type: "website",
    url: `${SITE_URL}/`,
    siteName: "Foot+",
    title: "Foot+ | Professional Nail & Foot Care at Home",
    description:
      "Nail and foot care at home in Bristol and Southampton.",
    images: [DEFAULT_SOCIAL_IMAGE],
  },

  twitter: {
    card: "summary_large_image",
    title: "Foot+ | Professional Nail & Foot Care at Home",
    description:
      "Nail and foot care at home in Bristol and Southampton.",
    images: [DEFAULT_SOCIAL_IMAGE.url],
  },

  icons: {
    icon: [
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "Foot+",
    // Fallbacks Google can use if it won't show "Foot+" (also the name of
    // Canal+'s football channel). "Foot+ Home Visits" is the distinctive one.
    alternateName: ["Foot+ Home Visits", "Foot Plus", "FootPlus"],
    url: `${SITE_URL}/`,
    publisher: { "@id": `${SITE_URL}/#organization` },
    inLanguage: "en-GB",
    keywords:
      "Foot+, home visit nail care, home visit foot care",
  };

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "Foot+",
    alternateName: ["Foot+ Home Visits", "Foot Plus", "FootPlus"],
    url: `${SITE_URL}/`,
    logo: { "@type": "ImageObject", url: LOGO_IMAGE, width: 512, height: 512 },
    image: DEFAULT_SOCIAL_IMAGE.url,
    sameAs: [facebookUrl],
    subOrganization: [{ "@id": BRISTOL_BUSINESS_ID }, { "@id": SOUTHAMPTON_BUSINESS_ID }],
  };

  const practitionerJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": ADAM_ID,
    name: "Adam James",
    jobTitle: "Foot Health Practitioner",
    url: `${SITE_URL}/locations/bristol#adam-james`,
    image: `${SITE_URL}/images/adam-james.webp`,
    worksFor: { "@id": BRISTOL_BUSINESS_ID },
    hasCredential: { "@type": "EducationalOccupationalCredential", name: "Diploma in Foot Health" },
    memberOf: [
      { "@type": "Organization", name: "College of Foot Health Practitioners" },
      { "@type": "Organization", name: "Association of Foot Health Practitioners" },
    ],
    knowsAbout: ["Routine foot care", "Toenail cutting", "Hard skin and callus care", "Corn care", "Cracked heel care", "Ingrown toenail care", "Fungal nail care", "Verruca care", "Athlete’s foot care"],
  };

  return (
    // suppressHydrationWarning: the entry animation script adds data-intro to <html>
    // before React hydrates.
    <html lang="en" className="bg-lightbg" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Entry animation switch: must run before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: entryAnimationScript }} />

        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />

        <meta
          name="facebook-domain-verification"
          content="9idrp6n7fq592jktesd6z6bl4qg5kt"
        />

        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Poppins:wght@600;700&display=swap"
        />

        {/* Site name signal for Google */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteJsonLd),
          }}
        />

        {/* Organization schema for brand/site-name confidence */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />

        {/* Canonical practitioner schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(practitionerJsonLd),
          }}
        />
      </head>

      <body className="min-h-screen bg-lightbg text-ink flex flex-col">
        <CookieConsent />
        <AnalyticsClickTracker />
        <RouteViewTransition />
        <PortraitWarmup />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
