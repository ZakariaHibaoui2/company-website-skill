/*
  Accounts of the staff area. Can run while the site is on: a removed account is out at its next click.
    npm run staff                                                   lists the accounts
    npm run staff -- --add "Full name" --email name@company.com     (--admin for an administrator)
    npm run staff -- --reset name@company.com                       new password
    npm run staff -- --remove name@company.com
  Passwords are random. They are written to a file beside the database, never shown on screen: pass them on in private, then delete the file.
*/
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { hashPassword, randomPassword } from "../src/lib/auth/password.ts";

const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : undefined; };
const stop = (m) => { console.error(m); process.exit(1); };
if (fs.existsSync(".env.local")) process.loadEnvFile(".env.local");
const file = process.env.SITE_DB || path.join("data", "site.db");
if (!fs.existsSync(file)) stop(`${file} does not exist yet: start the site, open /admin/login once, then try again.`);
const db = new DatabaseSync(file); db.exec("PRAGMA busy_timeout = 3000");
const find = (email) => db.prepare("SELECT id,name,email,role FROM staff WHERE lower(email) = lower(?)").get(email ?? "") ?? stop(`No account with the e-mail ${email}.`);
const note = (name, email, pw) => {
  const f = path.join(path.dirname(file), "NEW-PASSWORDS.txt");
  fs.appendFileSync(f, `${name}\n  address:  /admin/login\n  email:    ${email}\n  password: ${pw}\n\n`, { mode: 0o600 });
  console.log(`Password written to ${f}. Pass it on in private, then delete the file.`);
};

if (arg("add")) {
  const name = arg("add").trim(), email = (arg("email") ?? "").trim().toLowerCase(), role = process.argv.includes("--admin") ? "admin" : "staff";
  if (!name || name.startsWith("--") || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) stop('Usage: npm run staff -- --add "Full name" --email name@company.com');
  if (db.prepare("SELECT 1 FROM staff WHERE lower(email) = ?").get(email)) stop(`${email} already has an account.`);
  const pw = randomPassword();
  db.prepare("INSERT INTO staff (name,email,pass_hash,role) VALUES (?,?,?,?)").run(name, email, hashPassword(pw), role);
  console.log(`${name} added (${role}).`); note(name, email, pw);
} else if (process.argv.includes("--reset")) {
  const s = find(arg("reset")), pw = randomPassword();
  db.prepare("UPDATE staff SET pass_hash = ? WHERE id = ?").run(hashPassword(pw), s.id);
  console.log(`New password for ${s.name}.`); note(s.name, s.email, pw);
} else if (process.argv.includes("--remove")) {
  const s = find(arg("remove"));
  if (s.role === "admin" && db.prepare("SELECT COUNT(*) AS n FROM staff WHERE role = 'admin'").get().n < 2) stop("This is the last administrator: add another one first.");
  db.prepare("DELETE FROM staff WHERE id = ?").run(s.id);
  console.log(`${s.name} removed. Requests assigned to this person keep the name.`);
} else for (const s of db.prepare("SELECT name,email,role FROM staff ORDER BY role, name").all()) console.log(`${s.role.padEnd(6)} ${s.name}  ${s.email}`);
