# Launch

## What the owner must supply

Send this list early; it is what delays every launch.

- [ ] Phone, WhatsApp, e-mail, address, opening hours: confirmed one by one (`brand.confirmed`)
- [ ] Legal identity: form, registration, tax number, capital, person responsible for the publication (`brand.legal`)
- [ ] Logo: original, white version, square emblem
- [ ] Photos and films, with the agreement of the people and clients shown
- [ ] Specifications of each product, or permission to leave them out
- [ ] Figures for the dark band, each with its proof
- [ ] Certificates, partners and client names that may be shown
- [ ] Legal pages read by someone who knows the law of the country
- [ ] Each language read by a native speaker
- [ ] Who receives the requests, and the access to send e-mail (SMTP)
- [ ] Domain name and hosting, in the owner's name and not in the developer's

## Hosting

The site needs **one Node server that stays on** (22.18 or later) **and a disk that is kept**. The database is a file, the uploads are files, and the live board lives in the memory of the process. Serverless hosting (Vercel, Netlify functions) loses the requests: do not use it. A small virtual server is enough, or a platform with a persistent disk and exactly one instance.

```bash
npm ci
npm run build
npm start            # port 3100, behind the proxy
```

Keep the process alive and restarted after a reboot with systemd, pm2 or the platform's own service.

The proxy in front (nginx, Caddy, the platform's own) must:

- serve HTTPS: the staff cookie is only sent over a secure connection, so signing in fails on a plain `http://` address other than localhost;
- pass the host name, and **set** `X-Forwarded-For` to the visitor's address rather than add to what the visitor sent, because the limits against abuse rely on the first value;
- let `/api/admin/stream` through without buffering, and accept uploads of 12 MB.

For nginx: `proxy_set_header Host $host; proxy_set_header X-Forwarded-For $remote_addr; proxy_buffering off; proxy_read_timeout 1h; client_max_body_size 12m;`

## Settings

Copy `.env.example` to `.env.local` on the server.

| Variable | Needed | For |
| --- | --- | --- |
| `SITE_URL` | yes, **before the build** | canonical addresses, sitemap, share pictures |
| `ADMIN_SECRET` | yes | signing staff sessions (32 random bytes) |
| `ADMIN_EMAIL` | yes, **before the build** | first administrator (the build reads the database, so it creates it) |
| `SMTP_HOST` `SMTP_PORT` `SMTP_USER` `SMTP_PASS` `SMTP_FROM` `NOTIFY_TO` | yes | e-mail for each request |
| `SITE_DB` | no | another place for the database; attachments and added photos follow it |
| `SITE_DEMO` | never on the real server | sample staff and requests |

## Order of the day

1. `npm run check:text -- --strict` and, on the test server, `npm run check -- --launch`: no error left.
2. Start with a new database: the test one is not copied. `src/site/seed.ts` contains only real content.
3. After the build and the first start, give the owner the place of `data/ADMIN-CREDENTIALS.txt`. They note the password and delete the file. One account per person with `npm run staff`.
4. Send one real request from a phone, on mobile data. Check: message on screen, line on the board, e-mail received. Delete it.
5. Open the site on an iPhone, an Android phone and a large screen, in each language.
6. Check that `http://` and the address with or without `www` lead to the right one, and that a wrong address shows the "not found" page.
7. If an older site existed: list its pages and redirect each to its new equivalent (`redirects` in `next.config.ts`).
8. Search Console, Bing, Google Business Profile.

Publishing is visible to everyone. Do it only when the owner has said yes.

## Afterwards

- **Every day, automatically:** copy `data/` to another machine. It holds everything that changes: requests, accounts, attachments, photos added by the staff. For a safe copy of the database while the site runs: `sqlite3 data/site.db ".backup copy.db"`; the other files can be copied as they are. Try restoring it once.
- **Every month:** `npm audit --omit=dev`, updates, `npm run check`, the requests left unanswered.
- **Every quarter:** a real project, an article, the figures.
- To publish a change: build, run the tests on the test database, stop, replace everything except `data/`, start. The board reconnects by itself.
