# Requests and the staff area

A visitor sends a request; it is stored, announced by e-mail and appears at once on the board of everyone in the team. Nothing is lost if one step fails: the request is saved before anything else happens.

## The forms

| Form | Where | Asks for |
| --- | --- | --- |
| Quote | `/quote` | three steps: need (key figure, use, product), site (city, sector), details (name, phone or e-mail, message, file) |
| Call-back | product and area pages | name, phone |
| Service | service pages | name, phone, city, message, e-mail if wanted |
| Contact | contact page | name, e-mail, message, company and phone if wanted |
| Newsletter | news page | e-mail |

What makes them pleasant, and should survive any change:

- As few fields as possible. The key figure is optional because many customers do not know it; the calculator (`ESTIMATOR`) helps those who want to.
- A field is checked when the visitor leaves it, and its message disappears as soon as it is corrected. Messages say how to fix the problem.
- On sending: the button shows progress and cannot be pressed twice. If the network fails, everything typed stays and a "try again" button appears.
- After an error, the first wrong field receives the focus.
- After success: a drawn check, the reference number, a summary, what happens next and when, and a WhatsApp link.

Build new forms with the parts in `components/forms/core.tsx`; they carry all of this.

## The endpoint

`POST /api/leads`, JSON or form data. Answers: `200 {ok, id}`, `400 {ok: false, errors, messages}`, `429` (five requests in ten minutes from one address), `500`. A new kind of request must be added to `KINDS`, with its required fields, and to the words of the staff area.

Against robots: a hidden field (`hp`) that people never fill, and the time the page was opened (`t`): less than 2.5 seconds is refused, and the form sends once more by itself, so a fast person never notices. No puzzle to solve.

Files: PDF, Word, Excel (xlsx), JPG, PNG, WebP, 10 MB at most. They are renamed, kept in `data/uploads`, outside the public folder, and served only to signed-in staff. The list exists twice, in the endpoint and in `file-drop.tsx`: change both.

E-mail: with the `SMTP_*` and `NOTIFY_TO` variables, each request is sent to the team. Without them it is written to `data/outbox` as an `.eml` file.

## The board

`/admin`, for signed-in staff. Columns: new, contacted, quote sent, won, lost. A card is moved by hand or from its menu; its panel holds the details, the notes, the person in charge and the history.

What keeps two people from getting in each other's way:

- **Live.** Every change reaches the other screens through one open connection (`/api/admin/stream`, server-sent events), normally in well under a second. After a cut, the page receives a complete copy, so nothing is missed.
- **Immediate.** A move shows at once on one's own screen and is undone with an explanation if the server refuses it.
- **No silent overwriting.** Each request has a version. If someone changed it in between, the second person sees what changed and who did it.
- **Presence.** Who is connected, and who is looking at the same request.
- **Reminders in words.** "New" for 24 hours, "No answer for…" after 48 hours, "No follow-up for…" after 7 days. The limits are in `components/admin/types.ts`: ask the owner which ones suit the team.

Colour is never alone: each state has an icon and a word.

## Content

Products, projects and articles are edited in the staff area, language by language, with photo upload (resized to WebP, kept in `data/photos`, visible at once). Files placed by hand in `public/` while the site runs only appear after a restart: this is how Next works, and why the staff's photos have their own address (`app/photos/[file]`). A form with unsaved changes warns before it is left. `src/site/seed.ts` only fills an empty database: after the first start, edit in the staff area, or delete `data/site.db*` while there is nothing to lose.

## Accounts

The first build or start creates one administrator (`ADMIN_EMAIL`) and writes the password once to `data/ADMIN-CREDENTIALS.txt`. Everyone gets their own account:

```bash
npm run staff                                              # list
npm run staff -- --add "Full name" --email name@company.com
npm run staff -- --reset name@company.com
npm run staff -- --remove name@company.com
```

New passwords go to `data/NEW-PASSWORDS.txt`, never to the screen. Do not open, print or copy these files into a conversation: tell the owner where they are. Removing an account or changing its password ends its sessions at once.

The public site has no link to the staff area, on purpose. Give the address to the team.

## Security already in place

Passwords hashed with scrypt; signed cookie, unreadable by scripts, twelve hours; ten wrong passwords block an address for fifteen minutes; every change checks that it comes from the site itself; the staff area is closed to search engines. After changing any of this, run `npm run test:accounts` and `npm run test:realtime`.

## Limits to know

The live board lives in the memory of one server process, and the database is one file. That is right for a company with up to a few dozen staff, and wrong for several servers at once. Beyond that, move the data to PostgreSQL and the messages to its LISTEN/NOTIFY (`lib/realtime/bus.ts` is the only file to replace for the messages).
