import type { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import { inData } from "@/lib/data-dir";
import { PRODUCTS, PROJECTS, POSTS } from "@/site/seed";
import { hashPassword, randomPassword } from "../auth/password";

/*
  Runs once, on an empty database: the content of src/site/seed.ts and one administrator.
  The administrator's password is random and written ONCE to data/ADMIN-CREDENTIALS.txt (never committed, never shown on screen).
  SITE_DEMO=1 adds two demo colleagues and a few demo requests, to try the shared board. Never set it on the real server.
*/
const j = (v: unknown) => JSON.stringify(v);

export function seed(db: DatabaseSync) {
  const now = Date.now();
  db.exec("BEGIN");
  try {
    const ip = db.prepare("INSERT OR IGNORE INTO products (slug,family,name,title,summary,figure,figure2,facets,specs,images,datasheet,sample,published,sort,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1,?,?)");
    PRODUCTS.forEach((p, i) => ip.run(p.slug, p.family, p.name, j(p.title), j(p.summary), p.figure ?? null, p.figure2 ?? null, j(p.facets ?? {}), j(p.specs ?? {}), j(p.images), p.datasheet ?? null, p.sample ? 1 : 0, i, now));
    const ij = db.prepare("INSERT OR IGNORE INTO projects (slug,title,sector,city,client,need,solution,figure,photos,date,sample,published,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,1,?)");
    for (const p of PROJECTS) ij.run(p.slug, j(p.title), p.sector, p.city, p.client ? j(p.client) : null, j(p.need), j(p.solution), p.figure ?? null, j(p.photos), p.date ?? null, p.sample ? 1 : 0, now);
    const ia = db.prepare("INSERT OR IGNORE INTO posts (slug,category,title,excerpt,body,cover,date,sample,published,updated_at) VALUES (?,?,?,?,?,?,?,?,1,?)");
    for (const p of POSTS) ia.run(p.slug, p.category, j(p.title), j(p.excerpt), j(p.body), p.cover, p.date, p.sample ? 1 : 0, now);

    const demo = process.env.SITE_DEMO === "1";
    if (!(db.prepare("SELECT COUNT(*) AS n FROM staff").get() as { n: number }).n) {
      const people = [
        { name: "Administrator", email: process.env.ADMIN_EMAIL || "admin@example.com", role: "admin" },
        ...(demo ? [{ name: "Alex (demo)", email: "alex@example.com", role: "staff" }, { name: "Sam (demo)", email: "sam@example.com", role: "staff" }] : []),
      ];
      const is = db.prepare("INSERT INTO staff (name,email,pass_hash,role) VALUES (?,?,?,?)");
      const lines = ["Staff accounts, generated on the first start. Keep this file private, note the passwords in a password manager, then delete it.", "Address: /admin/login", ""];
      for (const s of people) {
        const pw = randomPassword();
        is.run(s.name, s.email, hashPassword(pw), s.role);
        lines.push(`${s.name} (${s.role})\n  email:    ${s.email}\n  password: ${pw}\n`);
      }
      fs.writeFileSync(inData("ADMIN-CREDENTIALS.txt"), lines.join("\n"), { encoding: "utf8", mode: 0o600 });
    }

    if (demo && !(db.prepare("SELECT COUNT(*) AS n FROM leads").get() as { n: number }).n) {
      const H = 3600_000;
      const rows: [string, string, string, string | null, string, string | null, string | null, string | null, string, number, string | null][] = [
        ["quote", "new", "Robin Martin (demo)", "Martin Workshops", "+00 600 000 001", null, "100", "model-100", "We are moving to a larger site in the spring.", 2, null],
        ["callback", "new", "Dana Keller (demo)", null, "+00 600 000 002", null, null, null, "Please call in the morning.", 5, null],
        ["quote", "contacted", "Omar Haddad (demo)", "Harbour Clinic", "+00 600 000 003", "omar@example.com", "300", "model-300", "Two buildings, work at night only.", 26, "Alex (demo)"],
        ["support", "contacted", "Hotel Oasis (demo)", "Hotel Oasis", "+00 600 000 004", null, null, null, "A part to replace on our Model 40.", 30, "Sam (demo)"],
        ["quote", "quoted", "Lee Novak (demo)", "Novak Construction", "+00 600 000 005", "lee@example.com", "40", "model-40", "Six months on a building site.", 72, "Alex (demo)"],
        ["contact", "won", "Ines Costa (demo)", "Costa Data", "+00 600 000 006", "ines@example.com", "500", null, "Second site to equip like the first.", 240, "Sam (demo)"],
        ["quote", "lost", "Kim Larsen (demo)", null, "+00 600 000 007", null, "20", "model-20", "For a small shop.", 400, null],
      ];
      const il = db.prepare("INSERT INTO leads (kind,status,name,company,phone,email,figure,product_slug,message,locale,source,assignee,notes,version,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,'en','demo',?,'',1,?,?)");
      const ie = db.prepare("INSERT INTO lead_events (lead_id,actor,action,detail,ts) VALUES (?,?,?,?,?)");
      for (const [kind, status, name, company, phone, email, figure, product, message, age, who] of rows) {
        const ts = now - age * H;
        const id = Number(il.run(kind, status, name, company, phone, email, figure, product, message, who, ts, ts).lastInsertRowid);
        ie.run(id, "site", "created", null, ts);
        if (status !== "new") ie.run(id, who ?? "Administrator", "status", status, ts + H);
      }
    }
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
