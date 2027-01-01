/*
  Opens every page of the running site in a real browser and reports what a client would notice.
    npm run check                     all pages of the sitemap, 390 px and 1440 px, about a minute
    npm run check -- --launch         same, and sample content, unfilled details and sample pictures become errors
    npm run check -- --shots          also saves pictures of the main pages (docs/shots)
    npm run check -- --only=en/quote  one address (part of the path is enough)
  BASE_URL=http://localhost:3100 by default. Uses the installed Chrome, else `npx playwright install chromium`.
*/
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = (process.env.BASE_URL ?? "http://localhost:3100").replace(/\/$/, "");
const arg = (n) => process.argv.find((a) => a === `--${n}` || a.startsWith(`--${n}=`));
const launch = !!arg("launch"), shots = !!arg("shots"), only = arg("only")?.split("=")[1]?.replace(/^.*\/Git(?=\/)/, "");   // Git Bash turns a leading "/" into its own folder
const errors = new Map(), notes = new Map();
const add = (map, what, where) => map.set(what, [...(map.get(what) ?? []), where]);

const xml = await fetch(`${BASE}/sitemap.xml`).then((r) => r.text()).catch(() => { console.error(`No site at ${BASE}. Start it first: npm run build && npm start`); process.exit(1); });
let paths = [...new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname))];
if (!paths.length) { console.error("The sitemap is empty."); process.exit(1); }
paths.push(`/${paths[0].split("/")[1]}/this-page-does-not-exist`, "/admin/login");
if (only) paths = paths.filter((p) => p.includes(only));
if (!paths.length) { console.error(`No page matches "${only}".`); process.exit(1); }

const head = await fetch(BASE + paths[0]).then((r) => r.headers);
for (const h of ["content-security-policy", "x-content-type-options", "referrer-policy"]) if (!head.get(h)) add(errors, `security header missing: ${h}`, "all pages");
if (head.get("x-powered-by")) add(errors, "X-Powered-By header is sent", "all pages");

/* words that must not survive to the launch; prices are never shown on these sites */
const SAMPLE = /\bsample\b|lorem ipsum|to be completed|à compléter|exemple à remplacer|\bTODO\b|example\.com|000 000 000|يُستكمل لاحقاً|تجريبي/i;
const PRICE = /(?:[€$£]\s?\d|\d[\d\s.,]*\s?(?:€|\$|£|MAD\b|DHS?\b|EUR\b|USD\b|GBP\b|درهم))/;

const browser = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch());
const links = new Set();
const t0 = Date.now();
const worker = async (queue, ctx) => {
  for (let p; (p = queue.shift()); ) {
    const page = await ctx.newPage();
    const missing = p.endsWith("this-page-does-not-exist");
    page.on("console", (m) => { if (m.type() === "error" && !(missing && /404/.test(m.text()))) add(errors, `console: ${m.text().slice(0, 140)}`, p); });
    page.on("pageerror", (e) => add(errors, `script error: ${e.message.slice(0, 140)}`, p));
    page.on("response", (r) => { if (r.status() >= 400 && !(missing && r.url() === BASE + p)) add(errors, `HTTP ${r.status()} ${new URL(r.url()).pathname}`, p); });
    try {
      const res = await page.goto(BASE + p, { waitUntil: "load", timeout: 30000 });
      if (missing ? res.status() !== 404 : res.status() !== 200) add(errors, `page answers ${res.status()}`, p);
      await page.waitForTimeout(100);
      const narrow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (narrow > 1) add(errors, `page is ${narrow} px wider than the screen at 340 px`, p);
      for (const width of [390, 1440]) {
        await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
        await page.waitForTimeout(width === 390 ? 150 : 350);   // the header takes 300 ms to change size
        const r = await page.evaluate(() => {
          const seen = (e) => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return b.width > 1 && b.height > 1 && s.visibility !== "hidden" && s.opacity !== "0"; };
          const small = [...document.querySelectorAll("main button, main a.btn, main input:not([type=hidden]), main select, header button")].filter(seen).filter((e) => { const b = e.getBoundingClientRect(); const a = getComputedStyle(e, "::after"); return b.height < 24 && !(a.content !== "none" && a.position === "absolute") && e.type !== "radio" && e.type !== "checkbox" && !e.closest("label"); }).map((e) => (e.textContent || e.name || e.ariaLabel || e.tagName).trim().slice(0, 40));
          return {
            over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            h1: [...document.querySelectorAll("h1")].filter(seen).length, title: document.title, desc: document.querySelector('meta[name="description"]')?.content ?? "",
            noAlt: [...document.images].filter((i) => !i.hasAttribute("alt")).map((i) => i.currentSrc.split("/").pop()), lang: document.documentElement.lang, dir: document.documentElement.dir,
            noName: [...document.querySelectorAll("a[href], button")].filter(seen).filter((e) => !(e.textContent.trim() || e.ariaLabel || e.title || e.querySelector("img[alt]:not([alt=''])") || e.getAttribute("aria-labelledby"))).length,
            text: document.body.innerText, links: [...document.querySelectorAll("a[href^='/']")].map((a) => a.pathname), pics: [...document.images].filter((i) => /sample-0/.test(decodeURIComponent(i.currentSrc || i.src))).length, small,
          };
        });
        if (r.over > 1) add(errors, `page is ${r.over} px wider than the screen at ${width} px`, p);
        if (width === 390) { for (const s of r.small) add(notes, `small tap target: ${s}`, p); continue; }
        r.links.forEach((l) => links.add(l));
        if (p.startsWith("/admin")) continue;
        if (r.h1 !== 1) add(errors, `${r.h1} visible h1`, p);
        if (r.noAlt.length) add(errors, `picture without alt: ${r.noAlt[0]}`, p);
        if (r.noName) add(errors, "link or button without a name", p);
        if (r.lang !== p.split("/")[1]) add(errors, `lang is "${r.lang}"`, p);
        if (r.lang === "ar" && r.dir !== "rtl") add(errors, "Arabic page is not right to left", p);
        if (!missing) {
          if (r.title.length > 65 || r.title.length < 12) add(notes, `title of ${r.title.length} characters (aim: 30 to 62)`, p);
          if (r.desc.length < 70 || r.desc.length > 165) add(notes, `description of ${r.desc.length} characters (aim: 110 to 160)`, p);
        }
        const price = PRICE.exec(r.text); if (price) add(errors, `price shown: "${price[0]}"`, p);
        const sample = SAMPLE.exec(r.text); if (sample) add(launch ? errors : notes, `sample or unfilled text left ("${sample[0]}")`, p);
        if (r.pics) add(launch ? errors : notes, "sample pictures left", p);
      }
      if (shots && p.split("/").length <= 3) {
        fs.mkdirSync("docs/shots", { recursive: true });
        for (const width of [1440, 390]) {
          await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
          await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); });
          // a picture resized for the first time takes a moment: wait for all of them, a grey box on a shot would be misleading
          await page.evaluate(() => Promise.race([Promise.all([...document.images].map((i) => { i.loading = "eager"; i.decoding = "sync"; return i.decode().catch(() => {}); })), new Promise((r) => setTimeout(r, 15000))]));
          const lost = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth && i.getClientRects().length).map((i) => i.currentSrc || i.src));
          if (lost.length) add(errors, `picture that does not load: ${lost[0].split("/").pop().slice(0, 80)}`, p);
          await page.waitForTimeout(900);
          await page.screenshot({ path: `docs/shots/${p.slice(1).replace(/\//g, "_")}-${width}.jpg`, fullPage: true, type: "jpeg", quality: 70 });
        }
      }
    } catch (e) { add(errors, `could not be checked: ${e.message.split("\n")[0].slice(0, 120)}`, p); }
    await page.close();
  }
};
/* motion off: still pictures and measures show the finished page, not a frame of an entrance */
const queue = [...paths];
await Promise.all(Array.from({ length: 6 }, async () => { const ctx = await browser.newContext({ viewport: { width: 340, height: 700 }, reducedMotion: "reduce" }); await worker(queue, ctx); await ctx.close(); }));
await browser.close();

/* internal links that were not opened above */
const rest = [...links].filter((l) => !paths.includes(l) && !l.startsWith("/_next") && !l.endsWith("this-page-does-not-exist"));
await Promise.all(Array.from({ length: 8 }, async () => { for (let l; (l = rest.shift()); ) { const s = await fetch(BASE + l).then((r) => r.status, () => 0); if (s !== 200) add(errors, `broken link (${s}): ${l}`, "some page"); } }));

const print = (title, map) => { if (!map.size) return; console.log(`\n${title}`); for (const [what, where] of [...map].sort((a, b) => b[1].length - a[1].length)) { const w = [...new Set(where)]; console.log(`  ${what}\n      ${w.slice(0, 3).join("  ")}${w.length > 3 ? `  and ${w.length - 3} more` : ""}`); } };
print("ERRORS", errors); print("TO LOOK AT", notes);
console.log(`\n${paths.length} pages at two widths in ${Math.round((Date.now() - t0) / 1000)} s: ${errors.size ? `${errors.size} kinds of error` : "no errors"}.`);
process.exit(errors.size ? 1 : 0);
