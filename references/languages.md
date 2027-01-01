# Languages

`LANGS` in `src/site/brand.ts` lists what is published, the main one first: `["fr", "en", "ar"]`. Addresses start with the language (`/fr/contact`). A language that is not listed has no pages, no menu entry and no line in the sitemap. With one language, the language menu disappears.

Publish a language only when everything in it is written. A half-translated page looks worse than a missing one.

## Where the words are

| Words | File |
| --- | --- |
| Interface: menu, buttons, forms, messages | `src/site/text/<lang>.ts` |
| The business: ranges, services, home, about | `src/site/business.ts` (`{ en, fr, ar }` in each text) |
| Search titles and descriptions | `src/site/seo.ts` |
| Legal pages | `src/site/legal.ts` |
| Products, projects, articles | the staff area |
| Staff area itself (English or French) | `src/site/text/staff.ts`, chosen by `brand.staffLanguage` |

A missing text falls back to the main language, so nothing breaks, but `npm run check:text` reports it.

## Adding a language

Example with Spanish (`es`). TypeScript points to most forgotten places: run `npm run types` after each step.

1. Copy `src/site/text/en.ts` to `es.ts` and translate every value. Keep the keys and the `{…}` marks.
2. `src/i18n/config.ts`: add `"es"` to `supported` and its own name to `localeNames` ("Español").
3. `src/i18n/index.ts`: import the file and add it to `dicts`.
4. `src/components/site/header-controls.tsx`: draw its small flag next to the others.
5. `src/app/api/leads/route.ts`: translate `MESSAGES`.
6. `src/components/fx/rolling-number.tsx` and `src/lib/content/format.ts`: number and date format.
7. `src/site/legal.ts`: widen the language type of `v` and `TODO`, then translate.
8. `src/site/text/staff.ts`: the name of the language, shown in content forms.
9. Letters outside Latin and Arabic (Greek, Cyrillic, Chinese…): add a font with those letters in `src/app/[locale]/layout.tsx` and check that Poppins and Manrope are not used for them. Latin Extended letters (Polish, Turkish, Czech) need the `latin-ext` subset.
10. Add `"es"` to `LANGS`, write the business texts, then run all the checks.

Another right-to-left language (Hebrew, Persian): also change `isRtl` in `src/i18n/config.ts`, and look for `=== "ar"` in the code.

## Right to left

Done once, it holds if new code follows these rules:

- `start` and `end`, never `left` and `right`: `ms-4`, `pe-6`, `text-start`, `inset-inline`.
- Arrows and chevrons that show a direction are mirrored: `rtl:-scale-x-100`. Not the phone, the check or the logo.
- Phone numbers, e-mail addresses, product names and figures with units stay left to right: `dir="ltr"` on the element.
- Swipes, slides and progress bars go the other way.
- Arabic letters are joined: never add letter spacing, never use capitals or italics as emphasis. Line height 1.7 for text, 1.35 for titles, one or two pixels larger than Latin text of the same role.
- Shapes that lean (the band gradient, the organic picture) are mirrored.

Look at every Arabic page on a phone and on a desktop screen. The usual faults: an arrow pointing the wrong way, a phone number read backwards, a title cut because the line is too tight.
