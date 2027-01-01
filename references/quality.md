# Quality: accessibility, search, security, speed

What the finished site must meet. The starter meets it; the content you add can break it. The commands in SKILL.md check most of it.

## Accessibility (WCAG 2.2 level AA)

- Text contrast 4.5:1, large text and field borders 3:1. `npm run check:colours` measures the palette. Text over a film sits on a tint, never on the bare picture.
- Everything works with the keyboard, in a logical order, with a visible focus. Menus and dialogs close with Escape and give the focus back.
- One `h1` per page, headings in order, landmarks, a "skip to content" link.
- Every field has a visible label; hints and errors are linked to it.
- Touch targets of 44px. Pages hold from 340px wide and at 200% zoom.
- Pictures have an `alt` that says what they show; decorative ones have an empty one.
- Moving content can be paused; `prefers-reduced-motion` is respected.
- Colour never carries a meaning alone.

Go through one page with the Tab key and one with a screen reader before handing over: tools find about a third of the problems.

## Search engines

- One subject per page, one title (up to 62 characters with the brand) and one description (135 to 158) in `META`, in every language. Write them for a person choosing between ten results.
- Done by the engine: canonical address, `hreflang` between languages, sitemap with real dates, share picture for every page, structured data (company, breadcrumb, service, questions, article, product, video).
- Structured data only repeats what the page shows and what is confirmed. No price, no rating, no invented opening hours. `brand.confirmed` controls the contact details.
- Search and comparison pages are marked "do not index".
- Area pages only for places with something true to say.
- After launch: Google Search Console and Bing Webmaster Tools, send the sitemap, create the Google Business Profile with exactly the same name, address and phone. For a local company this last point brings more calls than everything else.

## Security

In place: strict headers for every page (`next.config.ts`), requests checked on the server, limits on the number of requests, files renamed and kept private, staff protected as described in [forms-and-staff.md](forms-and-staff.md).

Keep it that way:

- Nothing from outside (fonts, scripts, analytics, chat, maps) without need. Each one slows the page, may require consent, and must be added to the content policy. The contact map is the only exception.
- No secret in the code or in `NEXT_PUBLIC_…`. Secrets are environment variables.
- `data/` is never committed, never in `public/`, never copied into a conversation.
- `npm audit --omit=dev` before launch and once a month.

## Privacy

The visit counter belongs to the site and starts only after consent. Nothing is loaded from another company before the visitor asks for it. The privacy page says what is collected, why, for how long and how to have it deleted: check with the owner that it is true. Ask which rules apply (GDPR, Moroccan law 09-08, and so on).

## Speed

Targets on an average phone: main picture visible in under 2.5 s, no jump in the page, Lighthouse above 85 on phones and 95 on computers.

- Pictures go through `next/image` with a correct `sizes`. Only the first picture of the page has priority.
- Opening films: about 1.5 to 4 MB at 1080p. Above that, shorten rather than compress until it blurs.
- Fonts are served by the site, only the needed weights.
- A new library needs a reason. The first load of a public page should not grow because of one effect.

Measure on the built site (`npm run build && npm run start:test`), never in development mode.

## The eye

No tool judges this. Look at the pictures of every page, side by side, and ask:

1. In five seconds, is it clear what the company does and what to do next?
2. Is there one obvious action per screen?
3. Is anything repeated, empty, cramped or cut?
4. Do two neighbouring sections look the same?
5. Would the owner be proud to open it in front of a customer?
