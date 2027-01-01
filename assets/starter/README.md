# Company website

Public site (home, products, solutions, sectors, services, projects, areas, news, quote, contact, legal pages) and a staff area where the team follows requests together, live.

## Start

```bash
npm install
npm run dev                    # http://localhost:3100
```

The first start creates `data/site.db` and one staff account. Its random password is written once to `data/ADMIN-CREDENTIALS.txt`: sign in at `/admin`, then delete that file. Settings: copy `.env.example` to `.env.local`.

## Where things are

| To change | Edit |
| --- | --- |
| Name, contact details, languages, parts of the site switched on | `src/site/brand.ts` |
| Products ranges, services, sectors, areas, home page, about page | `src/site/business.ts` |
| Colours | `node scripts/palette.mjs --logo public/brand/logo.png`, which writes `src/site/theme.css` |
| Films and fixed pictures | `src/site/media.ts` |
| Interface words, search titles, legal pages | `src/site/text/*.ts`, `src/site/seo.ts`, `src/site/legal.ts` |
| Products, projects, articles after the first start | the staff area (`src/site/seed.ts` only fills an empty database) |

Everything outside `src/site` is the engine: the same for every company.

## Tools

| Command | What it does |
| --- | --- |
| `npm run samples` | draws stand-in pictures, films and logos in the brand's colours (`-- --force` redraws) |
| `node scripts/media/photos.mjs <folder>` | prepares the client's photos |
| `node scripts/media/film.mjs <film> --name main --cut 12-16,31-35` | makes a silent loop |
| `npm run check:text` | missing translations, sample text, hollow phrases |
| `npm run check:colours` | contrast of the palette |
| `npm run types` · `npm run lint` | code checks |
| `npm run staff` | lists the staff accounts; add, remove, new password (see the top of `scripts/staff.mjs`) |

With the site built and running on its test database (`npm run build`, then `npm run start:test` in another terminal, which leaves the real requests alone):

| Command | What it does |
| --- | --- |
| `npm run check` | opens every page on a phone and a desktop screen: errors, overflow, headings, alt texts, search data, prices, broken links (`-- --launch` before publishing, `-- --shots` for pictures) |
| `npm run test:forms` | fills in every form, wrongly then rightly |
| `npm run test:realtime` | two staff members on the shared board at the same time |
| `npm run test:accounts` | staff accounts open and close as they should, photos added by the staff show at once |

## Hosting

A normal Node server that stays on (Node 22.18 or later) with a disk that is kept: requests, attachments and photos added by the staff all live in `data/`, and the live board needs one running process. Serverless hosting does not fit. Put it behind a proxy with HTTPS that sets `x-forwarded-for`, and copy `data/` somewhere else every day.
