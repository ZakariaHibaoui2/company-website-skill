# Adapting to a kind of business

The engine was designed around a manufacturer with a catalogue. It serves other companies well because three settings move the centre of gravity: the features, the key figure and the home cards. Decide them first, then write.

## The three decisions

**1. What is switched on** (`features` in `brand.ts`). Start from the row below, then remove what the company cannot fill. Better six full sections than eleven thin ones.

**2. The key figure** (`FIGURE` in `business.ts`). Ask: "When two of your products look alike, which number makes a customer choose?" If the answer is a number, that is the key figure. If it is "it depends" or a style, use `null` and let filters (`FACETS`) do the work.

**3. The home cards.** With a catalogue, the first three ranges appear by themselves. Without one, fill `HOME.cards` with three services or subjects, and `HOME.cardsLead`, because the ready-made sentence speaks of a product range.

## Starting points

| Business | On | Off | Key figure | Cards | Main button |
| --- | --- | --- | --- | --- | --- |
| Manufacturer, equipment supplier | everything | nothing | power, capacity, output | ranges | Request a quote |
| Building contractor | solutions, sectors, services, projects, areas, news | products, compare, estimator, downloads | none | trades (structure, finishing, renovation) | Describe your project |
| Architect, interior designer | services, projects, news | products, compare, estimator, areas, downloads, sectors | none | kinds of project | Talk about your project |
| Accounting, law, consulting | services, sectors, news, areas if several offices | products, compare, estimator, downloads, projects | none | services | Book a first meeting |
| Clinic, dentist, laboratory | services, news, areas if several sites | products, compare, estimator, projects, solutions, downloads | none | specialities | Request an appointment |
| Hotel, guest house, events venue | products (rooms or halls), services, news | compare, estimator, downloads, sectors, areas | m² or guests | rooms, table, events | Ask for availability |
| Furniture, decoration, showroom | products, projects, services, news | estimator, sectors | none, or width | collections | Ask about this piece |
| Food producer, exporter | products, sectors (buyers), news, downloads | estimator, compare | pack weight | product families | Ask for an offer |
| Vehicle dealer, machinery rental | products, compare, services, areas | estimator | payload, power, seats | categories | Check availability |
| Property developer | products (homes), projects, news, downloads | estimator, sectors | m² | programmes | Arrange a visit |
| Transport, logistics | services, sectors, areas, news | products, compare, projects | none | services | Request a rate |
| Software or IT services | services, solutions, sectors, projects, news | products, compare, estimator, areas | none | solutions | Ask for a demonstration |

Rules of a profession come first. Doctors and lawyers may not advertise freely in many countries: no testimonials, no comparison, no promise of result. Look up the rule or ask the owner before writing.

## Words that must follow the business

The interface texts in `src/site/text/*.ts` were written for a company that sells and installs. For another kind of business, read these entries in each language and change what sounds wrong: the quote button and page, the three form steps, the names of the uses (`USES`), the estimator, the empty states, the success message ("what happens now"), and the search titles in `src/site/seo.ts`. A clinic does not send a quote; it confirms an appointment.

The button's words change everywhere at once, but the address of the page stays `/quote`. Leave it: search engines and links do not care, and the engine depends on it.

## Adding what the engine does not have

First ask whether an existing page can carry it: a menu is a catalogue with ranges, a team page is a section of "About", a price request is the quote form, an appointment is the quote form with a date in the message. Build a new page only when none fits, and then:

- use the same spine (`PageBand`, `PageHead`, alternating sections, `Close`) and the same tokens;
- add it to the menu, the footer, `src/app/sitemap.ts`, the search index (`src/lib/content/search-index.ts`) and `META`;
- write it in every language;
- run all the checks again.

## A small company with very little material

Common, and not a reason for a weak site. Switch off projects, news and areas. Keep: home, services or products, about, contact, quote. One good film of the workshop taken with a phone, held still, is worth more than ten bought pictures. Leave the figures out until there are two that can be proved: the band hides itself.

## Adding one part to an existing site

For a Next.js site (App Router, Tailwind 4) whose owner wants to keep it. Tried on a small site with its own design: the form took its colours and fonts, and nothing else moved.

1. Copy: `node <skill>/scripts/parts.mjs quote board --to <project>`. Projects without a `src` folder are handled. Run the install commands it prints, and add the path shortcut to `tsconfig.json` if it asks.
2. Settings, in `site/` (or `src/site/`):
   - `brand.ts`: name, contact details, logo, `LANGS`, and **every feature set to `false`** except what was brought in, so that the staff area shows only the requests;
   - `business.ts`: `FIGURE` (what the quote asks first, or `null`), `USES`, `SECTORS` (empty to leave the question out), `ESTIMATOR` (usually `null`);
   - `seed.ts`: empty the three lists `PRODUCTS`, `PROJECTS`, `POSTS`, otherwise the samples enter the database.
3. Styles: add `@import "./forms.css";` after the Tailwind import, and point the variables at the top of `forms.css` to the site's colours. Do not import the starter's `globals.css`: it would restyle the whole site.
4. Staff area: it has its own `<html>`, so the site's root layout must not wrap it. Move `app/layout.tsx`, the pages and `globals.css` into a group, `app/(site)/`; addresses do not change.
5. A page for the form. Next to it, say what happens after sending:

   ```tsx
   <QuoteForm locale="en" t={getDict("en").forms} need={quoteNeed("en")} nextSteps={["We read your request the same day", "We call you", "You receive a written quote"]} />
   ```

   `getDict` comes from `@/i18n`, `quoteNeed` from `@/lib/content/quote`. Read the words of the form in `site/text/<lang>.ts` and change those that do not suit the trade ("Your site" for a caterer is the venue).
6. `.env.local` from the variables listed in [launch.md](launch.md). Add `data/` and `.env*` to `.gitignore`. If the site has a content policy, it must allow `connect-src 'self'`.
7. Hosting: check it before promising anything. The database and the live board need one server that stays on, with a disk that is kept. If the site is on Vercel or another serverless host, say so at once: either the site moves, or only the form and the e-mail are used, with another place to store the requests.
8. Accounts: `node scripts/staff.mjs --add "Full name" --email name@company.com` for each person. Give the place of the password file, never its content.
9. Prove it: compare the existing pages before and after, send a real request with the board open in a second browser, and look at both.

For `transitions`, also copy the block "page transitions" from the end of the starter's `globals.css`, and wrap the pages as in its `[locale]/template.tsx` and `[locale]/layout.tsx`. For `films`, list each film in `site/media.ts` (see [media.md](media.md)).
