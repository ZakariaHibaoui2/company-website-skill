/*
  Proof that the shared request board is live: two staff members in two separate browsers.
    npm run build && npm run start:test          (in another terminal: a separate database with demo staff)
    npm run test:realtime                        (BASE_URL to test another address)
  It creates its own requests and deletes them at the end. Pictures go to docs/shots. Uses the installed Chrome.
*/
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const LIMIT = 1500;
const shots = path.join(process.cwd(), "docs", "shots");
fs.mkdirSync(shots, { recursive: true });

// Demo accounts written by the first start with SITE_DEMO=1.
const cred = fs.readFileSync(process.env.CREDENTIALS ?? "data/test/ADMIN-CREDENTIALS.txt", "utf8");
function account(prefix) {
  const block = cred.split(/\n(?=\S)/).find((b) => b.startsWith(prefix));
  return { email: /email:\s+(\S+)/.exec(block)[1], password: /password:\s+(\S+)/.exec(block)[1] };
}
const ALEX = account("Alex"), SAM = account("Sam");

const results = [];
let failed = false;
function record(name, ok, ms, note = "") {
  results.push({ name, ok, ms, note });
  if (!ok) failed = true;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ms != null ? `  ${ms} ms` : ""}${note ? `  (${note})` : ""}`);
}

async function login(browser, acc) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: "en-GB", bypassCSP: true });   // the polling helper needs eval, which the site itself forbids
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("  [pageerror]", e.message));
  await page.goto(`${BASE}/admin/login`);
  await page.fill("#email", acc.email);
  await page.fill("#password", acc.password);
  await page.press("#password", "Enter");
  await page.waitForURL(/\/admin(\?.*)?$/, { timeout: 30000 });
  await page.waitForSelector("[data-lead-card]", { timeout: 30000 });
  return { ctx, page };
}

/** Waits inside `page` until fn(arg) is true; returns the page's Date.now() at detection (rAF polling). */
async function seenAt(page, fn, arg, timeout = 5000) {
  const h = await page.waitForFunction(
    ({ src, arg }) => { const f = new Function("arg", `return (${src})(arg)`); return f(arg) ? Date.now() : false; },
    { src: fn.toString(), arg }, { polling: "raf", timeout },
  );
  return h.jsonValue();
}
const cardStatus = ({ id, status }) => document.querySelector(`[data-lead-card="${id}"]`)?.getAttribute("data-status") === status;

async function moveViaMenu(page, id, status) {
  await page.click(`[data-lead-card="${id}"] [aria-haspopup="menu"]`);
  const item = page.locator(`[data-move-to="${status}"]`);
  await item.waitFor();
  const t0 = await page.evaluate(() => Date.now());
  await item.click();
  return t0;
}

// Fixture leads created through the public API (source "test-realtime"), deleted at the end.
const fixtures = [];
async function fixture(page, label) {
  const name = `Test ${label} ${Date.now()}`;
  const r = await fetch(`${BASE}/api/leads`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": `10.1.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` },
    body: JSON.stringify({ kind: "quote", name, phone: "+00 611 000 000", figure: "100", t: Date.now() - 5000, source: "test-realtime" }),
  });
  const d = await r.json();
  fixtures.push(d.id);
  await page.waitForSelector(`[data-lead-card="${d.id}"]`);
  return d.id;
}

const browser = await chromium.launch({ channel: "chrome", headless: process.env.HEADED ? false : true });
try {
  const A = await login(browser, ALEX);
  const B = await login(browser, SAM);
  await A.page.screenshot({ path: path.join(shots, "board-alex.png") });

  // 0. Presence: each sees the other in the account area.
  {
    const t = await seenAt(B.page, () => document.querySelector("[data-admin-account]")?.textContent?.includes("Alex"));
    record("presence: Sam sees Alex online", !!t, null);
  }

  // 1. Status change in A appears in B without reload.
  const id = await fixture(A.page, "status");
  {
    const t0 = await moveViaMenu(A.page, id, "contacted");
    const tA = await seenAt(A.page, cardStatus, { id, status: "contacted" });
    const tB = await seenAt(B.page, cardStatus, { id, status: "contacted" });
    record("A optimistic update (own screen)", tA - t0 < 300, tA - t0);
    record(`status change appears in B (lead ${id})`, tB - t0 < LIMIT, tB - t0);
    const label = await B.page.locator(`[data-lead-card="${id}"]`).textContent();
    record("B's card says who changed it", /Alex/.test(label ?? ""), null);
    await B.page.screenshot({ path: path.join(shots, "sync-sam-sees-change.png") });
  }

  // 2. Viewing presence + a note written in A appears in B's open drawer.
  {
    await B.page.click(`[data-lead-card="${id}"] > button`);
    await B.page.waitForSelector("[data-lead-drawer] [data-drawer-notes]");
    await A.page.click(`[data-lead-card="${id}"] > button`);
    await A.page.waitForSelector("[data-lead-drawer] [data-drawer-notes]");
    const tv = await seenAt(A.page, () => document.querySelector("[data-drawer-viewers]")?.textContent?.includes("Sam"));
    record("A sees that Sam has the same request open", !!tv, null);
    const note = `Call back tomorrow at 9, test ${Date.now()}`;
    await A.page.fill("[data-drawer-notes]", note);
    const t0 = await A.page.evaluate(() => Date.now());
    await A.page.locator("[data-drawer-notes]").blur();
    const tB = await seenAt(B.page, (n) => document.querySelector("[data-drawer-notes]")?.value === n, note);
    record("note written in A appears in B's drawer", tB - t0 < LIMIT, tB - t0);
    await seenAt(A.page, () => document.querySelector("[data-notes-state]")?.getAttribute("data-notes-state") === "saved");
    await A.page.screenshot({ path: path.join(shots, "drawer-alex.png") });
    await B.page.screenshot({ path: path.join(shots, "drawer-sam.png") });
    await A.page.keyboard.press("Escape");
    await B.page.keyboard.press("Escape");
    await A.page.waitForSelector("[data-lead-drawer]", { state: "detached" });
    await B.page.waitForSelector("[data-lead-drawer]", { state: "detached" });
  }

  // 3. A lead submitted on the public site appears in both.
  {
    const name = `Client test ${Date.now()}`;
    const t0 = Date.now();
    const r = await fetch(`${BASE}/api/leads`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": `10.0.0.${Math.floor(Math.random() * 250)}` },
      body: JSON.stringify({ kind: "quote", name, phone: "+00 611 000 000", figure: "250", t: Date.now() - 5000, source: "test-realtime" }),
    });
    const d = await r.json();
    record("POST /api/leads accepted", d.ok === true, null, `id ${d.id}`);
    globalThis.testLeadId = d.id;
    const has = (n) => [...document.querySelectorAll("[data-lead-card]")].some((c) => c.textContent.includes(n));
    const [ta, tb] = await Promise.all([seenAt(A.page, has, name), seenAt(B.page, has, name)]);
    record("new lead appears in A", ta - t0 < LIMIT, ta - t0);
    record("new lead appears in B", tb - t0 < LIMIT, tb - t0);
    await A.page.screenshot({ path: path.join(shots, "admin-new-lead.png") });
  }

  // 4. Conflict: both edit the same lead from the same version. B's request is held 700 ms so A wins.
  {
    const cid = await fixture(A.page, "conflict");
    await B.page.waitForSelector(`[data-lead-card="${cid}"]`);
    let release;
    const held = new Promise((r) => (release = r));
    await B.page.route(`**/api/admin/leads/${cid}`, async (route) => {
      if (route.request().method() === "PATCH") await held;
      await route.continue();
    });
    await moveViaMenu(B.page, cid, "won");       // B: optimistic "won", PATCH (version n) held
    await seenAt(B.page, cardStatus, { id: cid, status: "won" });
    await moveViaMenu(A.page, cid, "quoted");    // A: PATCH (version n) goes through → n+1
    await seenAt(A.page, cardStatus, { id: cid, status: "quoted" });
    await new Promise((r) => setTimeout(r, 300));
    const t0 = Date.now();
    release();                                   // B's stale PATCH → 409 → rollback
    const tB = await seenAt(B.page, cardStatus, { id: cid, status: "quoted" });
    const toast = await B.page.locator("[data-sonner-toast]").filter({ hasText: "Alex" }).first();
    await toast.waitFor({ timeout: 3000 });
    record("conflict: B rolled back to A's status", true, tB - t0);
    record("conflict: B shows the explanatory toast", (await toast.textContent()).includes("Alex"), null);
    await B.page.screenshot({ path: path.join(shots, "admin-conflict-toast.png") });
    await B.page.unroute(`**/api/admin/leads/${cid}`);
    const aStill = await A.page.evaluate(cardStatus, { id: cid, status: "quoted" });
    record("conflict: A keeps its change", aStill, null);
  }

  // 5. B goes offline, A makes changes, B comes back and catches up.
  {
    const oid = await fixture(A.page, "offline");
    await B.page.waitForSelector(`[data-lead-card="${oid}"]`);
    await B.ctx.setOffline(true);
    await B.page.waitForTimeout(500);
    await moveViaMenu(A.page, oid, "lost");
    await seenAt(A.page, cardStatus, { id: oid, status: "lost" });
    await B.page.waitForTimeout(1200);
    const leaked = await B.page.evaluate(cardStatus, { id: oid, status: "lost" });
    record("offline: B did not receive the change while offline", !leaked, null);
    await B.page.screenshot({ path: path.join(shots, "admin-offline.png") });
    const t0 = Date.now();
    await B.ctx.setOffline(false);
    const tB = await seenAt(B.page, cardStatus, { id: oid, status: "lost" }, 10000);
    record("offline: B catches up after reconnect", tB - t0 < 5000, tB - t0);
    await B.page.screenshot({ path: path.join(shots, "admin-after-reconnect.png") });
  }

  // 6. Deleting the test lead in A removes it from B (and cleans the database).
  {
    const tid = globalThis.testLeadId;
    const t0 = Date.now();
    const st = await A.page.evaluate(async (i) => (await fetch(`/api/admin/leads/${i}`, { method: "DELETE" })).status, tid);
    const tB = await seenAt(B.page, (i) => !document.querySelector(`[data-lead-card="${i}"]`), tid);
    record("delete in A removes the card in B", st === 200 && tB - t0 < LIMIT, tB - t0);
  }

  // 7. List view.
  await A.page.click('[data-view-tabs] [role="tab"] >> nth=1');
  await A.page.waitForSelector("[data-leads-table]");
  await A.page.screenshot({ path: path.join(shots, "admin-table.png") });
  await A.page.click('[data-view-tabs] [role="tab"] >> nth=0');

  // Cleanup: remove the fixtures (through the API, so open sessions see it too).
  for (const f of fixtures) await A.page.evaluate(async (i) => { await fetch(`/api/admin/leads/${i}`, { method: "DELETE" }); }, f);

  await A.ctx.close();
  await B.ctx.close();
} catch (e) {
  failed = true;
  console.error("ERROR", e);
} finally {
  await browser.close();
}
fs.writeFileSync(path.join(shots, "admin-realtime-results.json"), JSON.stringify(results, null, 2));
console.log(failed ? "\nSOME CHECKS FAILED" : "\nALL CHECKS PASSED");
process.exit(failed ? 1 : 0);
