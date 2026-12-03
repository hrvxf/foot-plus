# SEO third-party listing URL audit checklist

Last updated: 2 December 2026 (listings check; see "Check on 2 December 2026" below).

Canonical website URL for every external listing: `https://foot-plus.co.uk`

Each location has its own Google Business Profile and listings. Check each listing matches its own location:

| Field | Foot+ Bristol | Foot+ Southampton |
| --- | --- | --- |
| Business name | `Foot+ Bristol` | `Foot+ Southampton` |
| Website | `https://foot-plus.co.uk` (or its location page) | `https://foot-plus.co.uk` (or its location page) |
| Email | `bristol@foot-plus.co.uk` | `southampton@foot-plus.co.uk` |
| Phone | 07380 301555 | 07564 614967 |
| Service area | Bristol, by postcode (`app/lib/postcodes.ts`) | Southampton and surrounding towns, by postcode |

Listings covering both (the Foot+ Facebook page) use `Foot+`, `hello@foot-plus.co.uk` and `https://foot-plus.co.uk`. Phones and emails are kept in `app/lib/site.ts`; if they change there, update this table.

Do not mark any item as updated until the listing owner has authenticated with that platform, changed the listing if needed, and confirmed the public listing shows the canonical URL.

| Listing or platform | Current URL, where known | Required canonical URL | Other business information to check | Status | Notes |
| --- | --- | --- | --- | --- | --- |
| BCPASW directory | Current or suspected URL: `http://www.foot-plus.co.uk` | `https://foot-plus.co.uk` | Business name, website, email, phone number, service area, business description | To verify | Known issue: replace non-canonical HTTP/www URL with the canonical HTTPS non-www URL. |
| Google Business Profiles (Bristol, Southampton) | Unknown | `https://foot-plus.co.uk` | Business name, website, email, phone number, service area, business description | To verify | Check the public profile and dashboard website field. |
| Facebook page (covers both locations) | Unknown | `https://foot-plus.co.uk` | Business name, website, email, phone number, service area, business description | To verify | Check page About/contact fields and any pinned posts that include a website URL. |
| Professional membership directories | Unknown | `https://foot-plus.co.uk` | Business name, website, email, phone number, service area, business description | To verify | Check any practitioner, healthcare, foot-health or local professional-body listings. |
| Local Bristol and Southampton directories | Unknown | `https://foot-plus.co.uk` | Business name, website, email, phone number, service area, business description | To verify | Check Bristol-focused business and community directories. |
| Referral partner websites | Unknown | `https://foot-plus.co.uk` | Business name, website, email, phone number, service area, business description | To verify | Ask clinics, care providers, charities or other referral partners to update old links. |
| Social-media profiles | Unknown | `https://foot-plus.co.uk` | Business name, website, email, phone number, service area, business description | To verify | Check profile links and bio links on every active social channel. |
| Splose public patient form | `https://foot-plus.splose.com/public-form/e373fa16-a7c8-4138-a4fb-c2b9b8a1aa7d` | `https://foot-plus.co.uk` for website/profile fields | Business name, website, email, phone number, service area, business description | To verify | Repository references this external form. Keep the form URL where needed for forms, but verify any Splose profile/business website field uses the canonical site URL. |

## Check on 2 December 2026

| Listing | What it shows | Status |
| --- | --- | --- |
| Google Business Profile, Bristol | Foot+ Bristol, 07380 301555, foot-plus.co.uk (gbp-bristol UTM), category Foot care, 10 reviews | Matches |
| Google Business Profile, Southampton | Foot+ Southampton, 07564 614967, foot-plus.co.uk, category Foot care; in Search, not Maps; no photos or reviews | Matches. Add photos; follow up on Maps |
| BCPASW directory (`bcpasw.co.uk/directory/foot-bristol`) | Foot+ Bristol, 07380 301555, bristol@foot-plus.co.uk, Bristol location page (bcpasw UTM), £60 / £55 | Matches (the old http/www issue is fixed) |
| Facebook (`facebook.com/footplushealth`) | Name "Foot+ Foot Health"; website `http://www.foot-plus.co.uk/`; Bristol phone only; hello@foot-plus.co.uk | Fix: rename to "Foot+ Home Visits", website to `https://foot-plus.co.uk`, add the Southampton number |
| Nextdoor (`nextdoor.co.uk/pages/foot-bristol-bristol-england`) | Foot+ Bristol; category **Podiatrist**; hours Tue–Wed 09:00–17:00 only; hello@foot-plus.co.uk | Fix: category (protected title), hours to match Google, email to bristol@foot-plus.co.uk |
| findglocal.com (scraper of Facebook) | Was "Foot+ Bristol, Anvil Street"; page now 404 | No action unless it reappears. Never publish a street address |
| Southampton City Council directory of support services (record 9619, `southampton.gov.uk/directory/service/9619`) | Foot+ Southampton, 07564 614967, southampton@foot-plus.co.uk, Southampton location page; no address or prices | Live (approved 2 Dec 2026). The council emails southampton@ when the record is due for an update |
| HousingCare, Bristol (`housingcare.org/service/ser-info-foot-bristol-foot-care-at-home-16773`) | Foot+ Bristol, 07380 301555, bristol@foot-plus.co.uk, foot-plus.co.uk, coverage Bristol; no address or prices (travel fees only) | Live and validated (3 Dec 2026). Logo added by HousingCare automatically. In the Bristol `sameAs` |
| HousingCare, Southampton (`housingcare.org/service/ser-info-foot-southampton-foot-care-at-home-16776`) | Foot+ Southampton, Katie Preston, 07564 614967, southampton@foot-plus.co.uk, foot-plus.co.uk, coverage Southampton, Test Valley, Eastleigh, New Forest; no address or prices (travel fees only) | Live (published 3 Dec 2026, awaiting HousingCare validation). Managed from Adam's HousingCare account, with Katie's OK. In the Southampton `sameAs` |
| Bing Places, Apple Business Connect | Not live yet | To verify |
| Yell, Cylex | Being set up (`claude/listings-yell-cylex.md` in the Foot+ Claude project) | To verify |
