import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { requireStaff, sameOrigin } from "@/lib/auth/session";
import { inData } from "@/lib/data-dir";
import { _ } from "@/site/text/staff";

export const runtime = "nodejs";

/*
  Photo upload from the back-office. Converts to WebP in the same shape as the real photo library:
  data/photos/upload--<id>.webp (max 2400 px) and upload--<id>-800.webp (served by app/photos/[file]), and appends the entry to
  data/uploaded-photos.json (name, width, height) so the site can resolve it like any photos.json name.
*/
const MAX = 15 * 1024 * 1024;

export async function POST(req: Request) {
  const s = await requireStaff();
  if (s instanceof Response) return s;
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: "origin" }, { status: 403 });
  const fd = await req.formData().catch(() => null);
  const file = fd?.get("file");
  if (!file || typeof file === "string") return NextResponse.json({ ok: false, error: _("Aucun fichier reçu.") }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ ok: false, error: _("Image trop lourde (15 Mo maximum).") }, { status: 400 });
  if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type)) return NextResponse.json({ ok: false, error: _("Format accepté : JPG, PNG, WebP, AVIF.") }, { status: 400 });
  try {
    const name = `upload--${randomUUID().slice(0, 8)}`;
    const dir = inData("photos");
    fs.mkdirSync(dir, { recursive: true });
    const buf = Buffer.from(await file.arrayBuffer());
    const img = sharp(buf).rotate();
    const big = await img.clone().resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
    await sharp(big.data).resize({ width: 800, withoutEnlargement: true }).webp({ quality: 76 }).toFile(path.join(dir, `${name}-800.webp`));
    fs.writeFileSync(path.join(dir, `${name}.webp`), big.data);
    const entry = { name, group: "upload", width: big.info.width, height: big.info.height };
    const list = inData("uploaded-photos.json");
    let arr: unknown[] = [];
    try { arr = JSON.parse(fs.readFileSync(list, "utf8")); } catch {}
    arr.push(entry);
    fs.writeFileSync(list, JSON.stringify(arr, null, 2));
    return NextResponse.json({ ok: true, photo: entry });
  } catch (e) {
    console.error("[upload]", e);
    return NextResponse.json({ ok: false, error: _("Image illisible.") }, { status: 400 });
  }
}
