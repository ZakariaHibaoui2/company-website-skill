import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

/*
  Staff session: httpOnly SameSite=Lax cookie "site_admin" = base64url(payload).hmac-sha256(payload + password hash).
  Secret: env ADMIN_SECRET, else a random secret generated once and kept in data/.admin-secret (gitignored).
  The staff row is re-read on every check and its password hash is part of the signature: removing an account or changing its
  password ends its sessions at once, and an old cookie never fits a later account that received the same number.
*/
export const COOKIE = "site_admin";
const MAX_AGE = 60 * 60 * 12; // 12 h

export type Staff = { id: number; name: string; email: string; role: "admin" | "staff" };

let cached: Buffer | null = null;
function secret(): Buffer {
  if (cached) return cached;
  if (process.env.ADMIN_SECRET && process.env.ADMIN_SECRET.length >= 16) return (cached = Buffer.from(process.env.ADMIN_SECRET));
  const file = path.join(process.cwd(), "data", ".admin-secret");
  try {
    cached = Buffer.from(fs.readFileSync(file, "utf8").trim(), "hex");
  } catch {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const s = randomBytes(32).toString("hex");
    fs.writeFileSync(file, s, { mode: 0o600 });
    cached = Buffer.from(s, "hex");
  }
  return cached;
}

const sign = (data: string) => createHmac("sha256", secret()).update(data).digest("base64url");

type Row = Staff & { pass_hash: string };
const account = (id: number) => db().prepare("SELECT id,name,email,role,pass_hash FROM staff WHERE id = ?").get(id) as Row | undefined;

export function createToken(staffId: number): string {
  const payload = Buffer.from(JSON.stringify({ uid: staffId, exp: Date.now() + MAX_AGE * 1000 })).toString("base64url");
  return `${payload}.${sign(`${payload}.${account(staffId)?.pass_hash}`)}`;
}

export function readToken(token: string | undefined): Staff | null {
  if (!token) return null;
  const [payload, mac] = token.split(".");
  if (!payload || !mac) return null;
  try {
    const { uid, exp } = JSON.parse(Buffer.from(payload, "base64url").toString()) as { uid: number; exp: number };
    const row = Number.isInteger(uid) ? account(uid) : undefined;
    if (!row) return null;
    const a = Buffer.from(mac), b = Buffer.from(sign(`${payload}.${row.pass_hash}`));
    if (a.length !== b.length || !timingSafeEqual(a, b) || !(Date.now() < exp)) return null;
    return { id: row.id, name: row.name, email: row.email, role: row.role };
  } catch {
    return null;
  }
}

/** For server components, layouts and route handlers. */
export async function getStaff(): Promise<Staff | null> {
  const c = await cookies();
  return readToken(c.get(COOKIE)?.value);
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: MAX_AGE,
};

/** Route-handler guard: returns the staff member or a 401 Response. */
export async function requireStaff(): Promise<Staff | Response> {
  const s = await getStaff();
  return s ?? Response.json({ ok: false, error: "auth" }, { status: 401 });
}

/** Mutating routes also reject cross-site requests (defence in depth on top of SameSite=Lax). */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host"));
  } catch {
    return false;
  }
}
