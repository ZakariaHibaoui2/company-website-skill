import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

// scrypt hash stored as "salt:hash" (hex), N=16384 r=8 p=1, 64-byte key.
export function hashPassword(pw: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(pw, salt, 64);
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

export function verifyPassword(pw: string, stored: string): boolean {
  const [saltHex, hashHex] = stored.split(":");
  if (!saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = scryptSync(pw, Buffer.from(saltHex, "hex"), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** Readable random password, e.g. "site-k7m2-x9qd-4tzw" (no ambiguous chars). */
export function randomPassword(): string {
  const a = "abcdefghjkmnpqrstuvwxyz23456789";
  const b = randomBytes(12);
  let s = "";
  for (let i = 0; i < 12; i++) s += a[b[i] % a.length] + (i % 4 === 3 && i < 11 ? "-" : "");
  return `site-${s}`;
}
