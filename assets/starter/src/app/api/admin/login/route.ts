import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";
import { COOKIE, cookieOptions, createToken, sameOrigin } from "@/lib/auth/session";
import { _ } from "@/site/text/staff";

export const runtime = "nodejs";

// Brute-force brake: 10 failed attempts per IP per 15 min.
const g = globalThis as unknown as { __sitelogin?: Map<string, number[]> };
const fails: Map<string, number[]> = g.__sitelogin ?? (g.__sitelogin = new Map());

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: "origin" }, { status: 403 });
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  const now = Date.now();
  const recent = (fails.get(ip) ?? []).filter((t) => now - t < 15 * 60_000);
  if (recent.length >= 10) return NextResponse.json({ ok: false, error: "rate" }, { status: 429 });

  const body = (await req.json().catch(() => ({}))) as { email?: string; password?: string };
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const errors: Record<string, string> = {};
  if (!email) errors.email = _("Indiquez votre e-mail.");
  if (!password) errors.password = _("Indiquez votre mot de passe.");
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 400 });

  const row = db().prepare("SELECT id, pass_hash FROM staff WHERE lower(email) = ?").get(email) as { id: number; pass_hash: string } | undefined;
  if (!row || !verifyPassword(password, row.pass_hash)) {
    recent.push(now);
    fails.set(ip, recent);
    return NextResponse.json({ ok: false, error: "credentials" }, { status: 401 });
  }
  fails.delete(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, createToken(row.id), cookieOptions);
  return res;
}
