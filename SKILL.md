---
name: company-website
description: Builds a complete, professional website for any company, with a proven corporate design system (white grounds, deep brand colour, one accent, real films and photos, calm motion), a quote and lead funnel, a live staff area, several languages including Arabic right to left, SEO, accessibility and security, all from a tested Next.js starter. Use this skill whenever someone wants a website for a business, a company, a brand, a firm, a workshop, a shop, a clinic, a contractor, a manufacturer or a service provider, wants an online presence, a corporate or "vitrine" site, a product catalogue without prices, a site that brings quote requests or calls, or asks for "a site like the last one" for another client, even if they only give a name and a logo. Also use it to add one of its parts (quote form, staff lead board, catalogue, page transitions, palette from a logo) to an existing company site. Not for web apps, dashboards alone, online shops with a cart, or one-off artistic pages.
---

# Company website

This skill turns a company's name, logo, words and pictures into a finished corporate site. It comes from a site its owner rated ten out of ten, so the design decisions are already made and tested. What changes from one company to the next is the content of one folder, `src/site`: identity, colours, words and media. Everything else is an engine that should stay as it is.

Why it works, and what to protect while adapting it:

- **It looks like an established company, not a template.** White space, one deep brand colour, one accent with a single job, square corners, real films. Nothing decorative that means nothing.
- **It is honest.** No invented client, figure, certificate or review, and no price. What is not known is visibly marked. A buyer who catches one false number stops trusting the rest.
- **Every page leads to one action:** a quote request or a call. The team then handles that request in a shared board that updates live.

In the commands below, `<skill>` is this skill's folder.

## The run

### 1. Ask only what blocks the work

Read what the person already gave (documents, current site, logo, photos). Then ask, in one message, only for what is still missing among these:

1. Company name, what it sells or does, where, and to whom.
2. Logo files: normal, white version, square emblem. Brand colours if known.
3. Languages, the main one first.
4. Does it sell products with a comparable key figure (power, surface, capacity…), or services?
5. Real contact details: phone, WhatsApp, e-mail, address, opening hours.
6. Photos and films: which exist, and may faces and client names be shown?

If the answers do not come, start anyway: the starter shows marked placeholders. Say which ones remain. Never fill a gap with something plausible.

### 2. Create the project

```bash
node <skill>/scripts/new-site.mjs <folder> --name "Company" --langs fr,en --logo logo.png --logo-white white.png --icon icon.png
```

Choose a folder that does not sync online (not OneDrive, Dropbox or iCloud): the libraries and the live database suffer there, and the script refuses. It copies the starter, installs the libraries, derives the palette from the logo, and draws stand-in pictures in the brand's colours, so the site can be seen within two minutes.

Ready-made interface languages: English, French, Arabic (right to left). For another one, read [references/languages.md](references/languages.md).

### 3. Colours

`new-site.mjs` ran `scripts/palette.mjs`. Look at the result with the real logo beside it, then keep it or fix a role by hand (`--navy`, `--teal`, `--main`, `--accent`). It refuses nothing but reports every pair that is hard to read; none may stay. If the logo has one colour, the script proposes a second: ask before keeping it. [references/design-system.md](references/design-system.md) explains the roles and why there is only one accent.

### 4. Shape the site to the business

Open `src/site/brand.ts` first: identity, then `features`, which switches whole parts on or off (menu, home page, footer, search and sitemap follow). An empty section is worse than no section: switch off `projects` or `news` until there is something real to show.

Then `src/site/business.ts`. Decide these three things before writing any text, because the rest follows from them. [references/adapting.md](references/adapting.md) has worked answers for a dozen kinds of business:

- **The key figure** (`FIGURE`): the number buyers compare first. It drives cards, filters, comparison, the quote form and the board. `null` when there is none.
- **The three home cards:** product ranges, or three services (`HOME.cards`) when there is no catalogue.
- **The accent action:** what the main button says ("Request a quote", "Book a visit", "Talk to an adviser"). Change it in `src/site/text/*.ts`, everywhere at once.

### 5. Words

Read [references/content.md](references/content.md) before writing. In short: say what the company does in the customer's words, one idea per sentence, no price, nothing unproven, no sentence that a competitor could sign. Write every published language; do not leave a page half translated.

`npm run check:text` lists what is missing in each language, what is still sample text, and phrases that say nothing.

### 6. Pictures and films

Read [references/media.md](references/media.md). Films beat photos for the opening, and real beats perfect. Prepare them with the two scripts so names, sizes and loops match what the components expect:

```bash
node scripts/media/photos.mjs <client folder>
node scripts/media/film.mjs <film.mp4> --name main --cut 12-16.5,31-35 --band 30
```

Look at `data/contact-sheet.jpg`, choose, write the alt texts, update `src/site/media.ts` and `business.ts`. Show each picture once per page: repeated pictures are what makes a site look poor.

### 7. Look at it

Run the site and look at real screenshots, desktop and phone, in every language: `npm run check -- --shots`, then open the files in `docs/shots`. Compare each page with [references/pages.md](references/pages.md). Judge as the client would: does the first screen say what the company does? Is the main action obvious? Does anything look empty, cramped, repeated or blurry?

### 8. Prove it

```bash
npm run types && npm run lint && npm run check:colours && npm run check:text
npm run build && npm run start:test        # second terminal: separate database, demo staff
npm run check                              # every page, phone and desktop
npm run test:forms                         # every form, wrongly then rightly
npm run test:realtime                      # two staff members on the same board
npm run test:accounts                      # staff accounts, sessions, photo upload
```

All of them must pass; report the real output. Before publishing, `npm run check -- --launch` and `npm run check:text -- --strict` turn every remaining sample into an error. [references/launch.md](references/launch.md) covers hosting, first account, e-mail, backups and what the owner must supply.

### 9. Hand over

Tell the person, briefly: the address to open, what was tested and passed, and the exact list of what they still have to give (details, legal identity, photos, translations to have read by a native speaker). Do not publish or deploy without their agreement.

## Rules that hold on every site

Each has a reason; keep the reason in mind when a case is not covered.

| Rule | Why |
| --- | --- |
| No price anywhere, in text, data or search markup | A price without its context loses the call; the site exists to start the conversation. If the owner wants prices, it is their decision: ask |
| Nothing invented: clients, figures, certificates, reviews, delays | One false claim costs the trust of the whole site, and may be illegal |
| Unknown values stay marked (`confirmed: false`, `sample: true`, `null`) | They show a placeholder, stay out of search data, and the launch check stops on them |
| The accent colours one thing: the main action (and focus, selection, one key number) | An accent used everywhere calls nowhere |
| One main button per screen, one card grid per page at most | The eye needs one next step |
| No small label above titles, no pills, no numbered sections, no gradient text, no glass, no purple glow, no emoji, no pulsing dots | These are the marks of generated pages; a buyer reads them as cheap |
| Films run silently in a loop, without a visible player | They are atmosphere, not content. A pause control exists for the keyboard, because accessibility rules require it |
| The logo is never redrawn, recoloured or stretched | It is the client's property |
| Status is always an icon and a word, never a colour alone | Colour-blind staff use the board too |
| Edit `src/site`; touch the engine only for a need the settings do not cover | The engine is what was tested. After a change there, run every test again |

## Adding one part to an existing site

When the site exists and its owner likes it, do not rebuild it: bring in only the part they ask for, dressed in their design.

```bash
node <skill>/scripts/parts.mjs                               # lists the parts: quote, board, transitions, films, palette
node <skill>/scripts/parts.mjs quote board --to <project>    # copies them with everything they need, replaces nothing
```

Then follow "Adding one part to an existing site" in [references/adapting.md](references/adapting.md): a few settings, the site's own colours, one page. Work on a copy or a branch, and check that the existing pages look exactly as before.

## References

Read the one you need, when you need it.

| File | Read it when |
| --- | --- |
| [references/design-system.md](references/design-system.md) | choosing colours, type, spacing, buttons, cards; anything visual |
| [references/pages.md](references/pages.md) | building or reviewing a page: what goes where, in what order |
| [references/adapting.md](references/adapting.md) | deciding features, key figure, cards and wording for a kind of business |
| [references/content.md](references/content.md) | writing or reviewing text |
| [references/media.md](references/media.md) | choosing and preparing photos and films, or when there are none |
| [references/motion.md](references/motion.md) | touching any animation, scroll effect or page transition |
| [references/forms-and-staff.md](references/forms-and-staff.md) | changing a form, the lead funnel, the staff board or its live updates |
| [references/languages.md](references/languages.md) | adding a language, working on Arabic or any right-to-left page |
| [references/quality.md](references/quality.md) | accessibility, search engines, security, speed: the standard to meet |
| [references/launch.md](references/launch.md) | hosting, first start, e-mail, backups, final checklist |
