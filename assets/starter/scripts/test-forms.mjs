/*
  Every public form, filled the way a visitor does it, in a real browser and on a phone-size screen.
    npm run build && npm run start:test          (in another terminal: a separate database with demo staff, used to clean up)
    npm run test:forms                           (BASE_URL to test another address)
  Checks: errors under the right field, focus moved to the first one, input kept when the line drops, retry, reference number, next steps.
  The requests it creates are deleted at the end. Uses the installed Chrome.
*/
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const results = [];
const ok = (form, what, pass, note = "") => { results.push(pass); console.log(`${pass ? "PASS" : "FAIL"}  ${form}: ${what}${note ? `  (${note})` : ""}`); };

const map = await (await fetch(`${BASE}/sitemap.xml`)).text();
const urls = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const lang = urls[0].split("/")[1];
const first = (section) => urls.find((u) => u.startsWith(`/${lang}/${section}/`) && !u.endsWith("/compare"));
const has = (section) => urls.includes(`/${lang}/${section}`);

const browser = await chromium.launch({ channel: "chrome" });
const created = [];

async function open(url) {
  // its own address, so the five-requests-per-ten-minutes limit does not stop the test
  const ip = `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.7`;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce", extraHTTPHeaders: { "x-forwarded-for": ip } });
  await ctx.addInitScript(() => { try { localStorage.setItem("site:consent", JSON.stringify({ v: 1, stats: false })); } catch {} });
  const page = await ctx.newPage();
  page.on("response", async (r) => { if (r.url().endsWith("/api/leads") && r.ok()) { const j = await r.json().catch(() => null); if (j?.id) created.push(j.id); } });
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  return { ctx, page };
}
const invalid = (form) => form.evaluate((f) => [...f.querySelectorAll('[aria-invalid="true"]')].map((e) => e.name));
const focused = (page) => page.evaluate(() => document.activeElement?.getAttribute("name"));
const errorTexts = (form) => form.locator(".field-error").count();

async function quote() {
  const { ctx, page } = await open(`/${lang}/quote`);
  const form = page.locator("[data-quote-form]"), next = form.locator('button[type="submit"]');
  const figure = form.locator('[name="figure"]');
  if (await figure.count()) {
    await figure.fill("a lot"); await next.click();
    ok("quote", "a word in the figure field is refused", (await invalid(form)).includes("figure"));
    await figure.fill("120");
  }
  await next.click();
  await form.locator('[name="city"]').waitFor({ state: "visible" });
  await next.click();
  ok("quote", "step 2 asks for the city and puts the cursor there", (await invalid(form)).includes("city") && (await focused(page)) === "city");
  await form.locator('[name="city"]').fill("Test City");
  await form.locator('input[type="file"]').setInputFiles({ name: "plan.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n%%EOF") });
  await form.getByText("plan.pdf").waitFor();
  await next.click();
  await form.locator('[name="name"]').waitFor({ state: "visible" });
  await next.click();
  ok("quote", "step 3 shows one message under each missing field", (await errorTexts(form)) === 2 && (await focused(page)) === "name", `${await errorTexts(form)} messages`);
  await form.locator('[name="name"]').fill("Test quote");
  await form.locator('[name="phone"]').fill("12345");
  await next.click();
  ok("quote", "a phone number that is too short is refused", (await invalid(form)).includes("phone"));
  await form.locator('[name="phone"]').fill("+00 611 223 344");

  // the line drops, then comes back
  await page.route("**/api/leads", (r) => r.abort());
  await next.click();
  const alert = form.locator('div[role="alert"]');
  await alert.waitFor();
  ok("quote", "without a connection: explained, nothing lost", (await form.locator('[name="name"]').inputValue()) === "Test quote");
  await page.unroute("**/api/leads");
  await alert.locator("button").click();
  const done = page.locator("[data-form-success]");
  await done.waitFor({ timeout: 10000 });
  const text = await done.innerText();
  ok("quote", "retry sends it: reference number, recap and next steps", /#\d+/.test(text) && text.includes("Test City") && (await done.locator("ol li").count()) > 0);
  await ctx.close();
}

async function simple(label, url, holder, fields, wrong) {
  const { ctx, page } = await open(url);
  const form = page.locator("form").filter({ has: page.locator(holder) }).first();
  await form.scrollIntoViewIfNeeded();
  const send = form.locator('button[type="submit"]');
  await send.click();
  const bad = await invalid(form);
  ok(label, "sent empty: every required field is marked", bad.length > 0 && (await errorTexts(form)) === bad.length, bad.join(", "));
  if (wrong) {
    await form.locator(`[name="${wrong[0]}"]`).fill(wrong[1]); await send.click();
    ok(label, `"${wrong[1]}" is refused as ${wrong[0]}`, (await invalid(form)).includes(wrong[0]));
  }
  for (const [k, v] of Object.entries(fields)) await form.locator(`[name="${k}"]`).fill(v);
  await send.click();
  const done = label === "newsletter" ? page.locator('p[role="status"]') : page.locator("[data-form-success]");
  await done.first().waitFor({ timeout: 10000 }).then(() => ok(label, "sent and confirmed", true), () => ok(label, "sent and confirmed", false));
  await ctx.close();
}

async function robot() {
  const post = (body) => fetch(`${BASE}/api/leads`, { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": `10.9.${Math.floor(Math.random() * 250)}.9` }, body: JSON.stringify(body) }).then(async (r) => ({ status: r.status, ...(await r.json()) }));
  const base = { kind: "contact", name: "Robot", email: "robot@example.com", message: "Hello", t: Date.now() - 9000 };
  const trap = await post({ ...base, hp: "http://spam.example" });
  const fast = await post({ ...base, t: Date.now() });
  const kind = await post({ ...base, kind: "order" });
  if (trap.ok && trap.id) created.push(trap.id);
  ok("robots", "hidden field filled in: nothing recorded", !trap.id, `status ${trap.status}`);
  ok("robots", "sent in under 2.5 seconds: refused", fast.status === 400);
  ok("robots", "unknown kind of request: refused", kind.status === 400);
}

const person = { name: "Test person", phone: "+00 611 223 344" };
const jobs = [
  ["quote", quote],
  ["contact", () => simple("contact", `/${lang}/contact`, '[name="message"]', { name: person.name, email: "test@example.com", message: "A test message." }, ["email", "test@"])],
  first("products") && ["callback", () => simple("callback", first("products"), '[name="deadline"]', person, ["phone", "123"])],
  first("services") && ["service", () => simple("service", first("services"), '[name="message"]', { ...person, city: "Test City", message: "A test request." })],
  has("news") && ["newsletter", () => simple("newsletter", `/${lang}/news`, '[name="email"]', { email: "test@example.com" }, ["email", "nobody"])],
  ["robots", robot],
].filter(Boolean);

await Promise.all(jobs.map(([name, run]) => run().catch((e) => ok(name, "finished", false, e.message.split("\n")[0]))));

// Clean up through the staff area
const file = process.env.CREDENTIALS ?? "data/test/ADMIN-CREDENTIALS.txt";
if (created.length && fs.existsSync(file)) {
  const block = fs.readFileSync(file, "utf8").split(/\n(?=\S)/).find((b) => /email:/.test(b)) ?? "";
  const { page } = await open("/admin/login");
  await page.fill("#email", /email:\s+(\S+)/.exec(block)?.[1] ?? "");
  await page.fill("#password", /password:\s+(\S+)/.exec(block)?.[1] ?? "");
  await page.press("#password", "Enter");
  await page.waitForURL(/\/admin(\?.*)?$/, { timeout: 15000 }).catch(() => {});
  let gone = 0;
  for (const id of created) if ((await page.evaluate(async (i) => (await fetch(`/api/admin/leads/${i}`, { method: "DELETE" })).status, id)) === 200) gone++;
  ok("clean-up", "test requests deleted", gone === created.length, `${gone} of ${created.length}`);
}
await browser.close();
const failed = results.filter((r) => !r).length;
console.log(failed ? `\n${failed} CHECKS FAILED` : `\nALL ${results.length} CHECKS PASSED`);
process.exit(failed ? 1 : 0);
