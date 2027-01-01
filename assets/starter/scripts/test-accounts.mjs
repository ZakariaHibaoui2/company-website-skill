/*
  Proof that staff accounts open and close as they should (adding, signing in, new password, removal, old cookie on a reused number)
  and that a photo added by the staff shows on the site without a restart.
    npm run build && npm run start:test          (in another terminal: separate database)
    npm run test:accounts                        (BASE_URL to test another address, SITE_DB for its database)
  Creates its own accounts and removes them at the end.
*/
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3100", DB = process.env.SITE_DB ?? "data/test/site.db", SECRET = path.join(path.dirname(DB), "NEW-PASSWORDS.txt");
const kept = fs.existsSync(SECRET) ? fs.readFileSync(SECRET) : null;
const tool = (...a) => { try { return { ok: true, out: execFileSync(process.execPath, ["scripts/staff.mjs", ...a], { encoding: "utf8", stdio: "pipe", env: { ...process.env, SITE_DB: DB } }) }; } catch (e) { return { ok: false, out: String(e.stderr) }; } };
const password = (email) => fs.readFileSync(SECRET, "utf8").split("\n\n").filter((b) => b.includes(email)).pop().match(/password: (\S+)/)[1];
const post = (p, body, h = {}) => fetch(BASE + p, { method: "POST", headers: { "content-type": "application/json", origin: BASE, "x-forwarded-for": "198.51.100.77", ...h }, body: JSON.stringify(body) });
const login = async (email, pw) => { const r = await post("/api/admin/login", { email, password: pw }); return { status: r.status, cookie: r.headers.get("set-cookie")?.split(";")[0] ?? "" }; };
const me = async (cookie) => (await fetch(`${BASE}/api/admin/me`, { headers: { cookie } })).status;

let failed = false, photo;
const check = (name, ok, note = "") => { if (!ok) failed = true; console.log(`${ok ? "PASS" : "FAIL"}  ${name}${note ? `  (${note})` : ""}`); };
const A = "test-one@example.com", B = "test-two@example.com";
try {
  await fetch(`${BASE}/admin/login`);   // creates the database if nobody has opened the site yet
  check("without an account, requests stay closed", (await me("")) === 401);
  const add = tool("--add", "Test One", "--email", A);
  check("an account is added, its password is not shown on screen", add.ok && !add.out.includes(password(A)), add.ok ? "" : add.out.trim());
  const again = tool("--add", "Test Again", "--email", A);
  check("the same e-mail is refused twice", !again.ok && again.out.includes("already has an account"));
  const pw = password(A), one = await login(A, pw);
  check("the new person signs in", one.status === 200 && (await me(one.cookie)) === 200);
  check("a wrong password is refused", (await login(A, "site-aaaa-aaaa-aaaa")).status === 401);
  const [p, mac] = one.cookie.split("=")[1].split(".");
  check("an altered cookie is refused", (await me(`site_admin=${p}.${mac.slice(0, -2)}xx`)) === 401);

  // a photo added by the staff must be visible at once, without a restart
  const { default: sharp } = await import("sharp"), fd = new FormData();
  fd.set("file", new Blob([await sharp({ create: { width: 1200, height: 800, channels: 3, background: "#777777" } }).jpeg().toBuffer()], { type: "image/jpeg" }), "test.jpg");
  const up = await fetch(`${BASE}/api/admin/upload`, { method: "POST", headers: { cookie: one.cookie, origin: BASE }, body: fd }).then((r) => r.json());
  photo = up.photo?.name;
  const seen = await Promise.all([`/photos/${photo}.webp`, `/photos/${photo}-800.webp`, `/_next/image?url=${encodeURIComponent(`/photos/${photo}.webp`)}&w=640&q=75`].map((u) => fetch(BASE + u).then((r) => r.status)));
  check("a photo added by the staff shows at once", up.ok && seen.every((s) => s === 200), seen.join(" "));
  check("a stranger cannot add a photo", (await fetch(`${BASE}/api/admin/upload`, { method: "POST", headers: { origin: BASE }, body: fd })).status === 401);

  // a stream opened before the change must close by itself (checked every 15 s)
  const stream = await fetch(`${BASE}/api/admin/stream`, { headers: { cookie: one.cookie } });
  const ended = (async () => { const r = stream.body.getReader(); while (!(await r.read()).done); return true; })();
  tool("--reset", A);
  check("a new password ends the open sessions", (await me(one.cookie)) === 401);
  check("the old password no longer works, the new one does", (await login(A, pw)).status === 401 && (await login(A, password(A))).status === 200);
  check("the live stream of the ended session closes", await Promise.race([ended, new Promise((r) => setTimeout(() => r(false), 20_000))]));

  const two = await login(A, password(A));
  tool("--remove", A);
  check("a removed person is out at once", (await me(two.cookie)) === 401);
  tool("--add", "Test Two", "--email", B);
  check("an old cookie does not open the next person's account", (await me(two.cookie)) === 401);
  const admins = tool().out.split("\n").filter((l) => l.startsWith("admin "));
  if (admins.length === 1) check("the last administrator cannot be removed", !tool("--remove", admins[0].trim().split(/\s+/).pop()).ok);
} catch (e) { check("the test ran to the end", false, e.message); }
finally {
  tool("--remove", A); tool("--remove", B);
  if (photo) {
    const list = path.join(path.dirname(DB), "uploaded-photos.json");
    for (const s of ["", "-800"]) fs.rmSync(path.join(path.dirname(DB), "photos", `${photo}${s}.webp`), { force: true });
    fs.writeFileSync(list, JSON.stringify(JSON.parse(fs.readFileSync(list, "utf8")).filter((p) => p.name !== photo), null, 2));
  }
  if (kept) fs.writeFileSync(SECRET, kept); else fs.rmSync(SECRET, { force: true });
}
console.log(failed ? "\nSome checks failed." : "\nAll checks passed.");
process.exit(failed ? 1 : 0);
