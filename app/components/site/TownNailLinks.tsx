import Link from "next/link";

import { focusRing } from "./ui";

/** The town toenail cutting pages. Shared pages link both. */
const townNailPages = [
  { town: "Bristol", href: "/toenail-cutting-bristol" },
  { town: "Southampton", href: "/toenail-cutting-southampton" },
];

/**
 * Direct links to the two town toenail cutting pages, so Google can find them from the main pages.
 * Don't swap these for /toenail-cutting, which is a noindexed chooser.
 */
export default function TownNailLinks({
  className = "",
  linkClassName = "min-h-11 text-brand-sageDeep hover:text-brand-sage",
}: {
  className?: string;
  linkClassName?: string;
}) {
  return (
    <ul className={`flex flex-wrap gap-x-6 ${className}`}>
      {townNailPages.map((page) => (
        <li key={page.href}>
          <Link href={page.href} className={`inline-flex items-center rounded font-semibold transition-colors ${linkClassName} ${focusRing}`}>
            Toenail cutting in {page.town}
          </Link>
        </li>
      ))}
    </ul>
  );
}
