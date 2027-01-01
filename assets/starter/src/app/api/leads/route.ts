import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";
import { getLead, addEvent } from "@/lib/db/leads";
import { notify } from "@/lib/db/mailer";
import { inData } from "@/lib/data-dir";
import { brand } from "@/site/brand";
import { FIGURE } from "@/site/business";
import { t } from "@/i18n/config";
import { _ } from "@/site/text/staff";
import { publish } from "@/lib/realtime/bus";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/*
  PUBLIC CONTRACT (forms on the site rely on it):
  POST multipart/form-data or JSON → 200 {ok:true,id} | 400 {ok:false,errors:{field:key},messages:{key:{fr,en,ar}}}
  | 429 {ok:false,error:"rate"} | 500 {ok:false,error:"server"}
  Anti-spam: hp (honeypot) must be empty; t = ms timestamp when the form was rendered (reject if < 2.5 s ago).
*/
const KINDS = ["quote", "callback", "contact", "support", "newsletter"] as const;
type Kind = (typeof KINDS)[number];
const FIELDS = ["kind", "name", "company", "email", "phone", "city", "sector", "figure", "usage", "deadline", "product_slug", "message", "locale", "source"] as const;
const MAX_FILE = 10 * 1024 * 1024;
const EXT = [".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png", ".webp", ".xlsx"];

const MESSAGES = {
  required: { fr: "Ce champ est obligatoire.", en: "This field is required.", ar: "هذا الحقل إلزامي." },
  email: { fr: "Adresse e-mail invalide.", en: "Invalid email address.", ar: "عنوان البريد الإلكتروني غير صالح." },
  phone: { fr: "Numéro de téléphone invalide.", en: "Invalid phone number.", ar: "رقم الهاتف غير صالح." },
  contact: { fr: "Indiquez un téléphone ou un e-mail.", en: "Give a phone number or an email.", ar: "أدخل رقم هاتف أو بريداً إلكترونياً." },
  kind: { fr: "Type de demande inconnu.", en: "Unknown request type.", ar: "نوع الطلب غير معروف." },
  too_long: { fr: "Texte trop long.", en: "Text is too long.", ar: "النص طويل جداً." },
  file_size: { fr: "Fichier trop lourd (10 Mo maximum).", en: "File too large (10 MB max).", ar: "الملف كبير جداً (10 ميغابايت كحد أقصى)." },
  file_type: { fr: "Format non accepté (PDF, Word, Excel, JPG, PNG, WebP).", en: "File type not accepted (PDF, Word, Excel, JPG, PNG, WebP).", ar: "صيغة الملف غير مقبولة (PDF، Word، Excel، JPG، PNG، WebP)." },
  spam: { fr: "Envoi trop rapide, réessayez dans un instant.", en: "Sent too fast, please try again in a moment.", ar: "الإرسال سريع جداً، حاول مجدداً بعد لحظة." },
} as const;
type Key = keyof typeof MESSAGES;

const g = globalThis as unknown as { __siterate?: Map<string, number[]> };
const hits: Map<string, number[]> = g.__siterate ?? (g.__siterate = new Map());
function limited(ip: string) {
  const now = Date.now();
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  if (arr.length >= 5) { hits.set(ip, arr); return true; }
  arr.push(now); hits.set(ip, arr);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < 600_000)) hits.delete(k);
  return false;
}

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
const isPhone = (s: string) => /^[+()\d\s.-]{8,20}$/.test(s) && s.replace(/\D/g, "").length >= 8;

function bad(errors: Record<string, Key>) {
  const messages: Record<string, (typeof MESSAGES)[Key]> = {};
  for (const k of Object.values(errors)) messages[k] = MESSAGES[k];
  return NextResponse.json({ ok: false, errors, messages }, { status: 400 });
}

export async function POST(req: Request) {
  try {
    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
    const ctype = req.headers.get("content-type") ?? "";
    const v: Record<string, string> = {};
    let file: File | null = null;
    let hp = "", at = "";
    if (ctype.includes("multipart/form-data") || ctype.includes("application/x-www-form-urlencoded")) {
      const fd = await req.formData();
      for (const f of FIELDS) { const x = fd.get(f); if (typeof x === "string") v[f] = x.trim(); }
      hp = String(fd.get("hp") ?? ""); at = String(fd.get("t") ?? "");
      const a = fd.get("attachment");
      if (a && typeof a !== "string" && a.size > 0) file = a;
    } else {
      const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
      for (const f of FIELDS) if (body[f] != null) v[f] = String(body[f]).trim();
      hp = String(body.hp ?? ""); at = String(body.t ?? "");
    }

    // Honeypot: pretend success so bots learn nothing.
    if (hp) return NextResponse.json({ ok: true, id: 0 });
    const rendered = Number(at);
    if (!rendered || Date.now() - rendered < 2500) return bad({ form: "spam" });
    if (limited(ip)) return NextResponse.json({ ok: false, error: "rate" }, { status: 429 });

    const kind = v.kind as Kind;
    if (!KINDS.includes(kind)) return bad({ kind: "kind" });
    const errors: Record<string, Key> = {};
    const need = (f: string) => { if (!v[f]) errors[f] = "required"; };
    if (kind === "quote") { need("name"); /* the key figure is optional: many customers do not know it */ if (!v.phone && !v.email) errors.phone = "contact"; }
    if (kind === "callback") { need("name"); need("phone"); }
    if (kind === "contact") { need("name"); need("email"); need("message"); }
    if (kind === "support") { need("name"); need("phone"); need("message"); }
    if (kind === "newsletter") need("email");
    if (v.email && !errors.email && !isEmail(v.email)) errors.email = "email";
    if (v.phone && !errors.phone && !isPhone(v.phone)) errors.phone = "phone";
    for (const f of FIELDS) if (v[f] && v[f].length > (f === "message" ? 5000 : 200) && !errors[f]) errors[f] = "too_long";
    if (file) {
      const ext = path.extname(file.name).toLowerCase();
      if (file.size > MAX_FILE) errors.attachment = "file_size";
      else if (!EXT.includes(ext)) errors.attachment = "file_type";
    }
    if (Object.keys(errors).length) return bad(errors);

    let attachment: string | null = null;
    if (file) {
      fs.mkdirSync(inData("uploads"), { recursive: true });
      const safe = file.name.normalize("NFKD").replace(/[^\w.-]+/g, "-").replace(/-+/g, "-").slice(-80) || "file";
      attachment = `${randomUUID()}-${safe}`;
      fs.writeFileSync(inData("uploads", attachment), Buffer.from(await file.arrayBuffer()));
    }

    const now = Date.now();
    const r = db().prepare(`INSERT INTO leads (kind,status,name,company,email,phone,city,sector,figure,usage,deadline,product_slug,message,attachment,locale,source,notes,version,created_at,updated_at)
      VALUES (?, 'new', ?,?,?,?,?,?,?,?,?,?,?,?,?,?, '', 1, ?, ?)`).run(
      kind, v.name ?? null, v.company ?? null, v.email ?? null, v.phone ?? null, v.city ?? null, v.sector ?? null, v.figure ?? null,
      v.usage ?? null, v.deadline ?? null, v.product_slug ?? null, v.message ?? null, attachment, v.locale ?? null, v.source ?? null, now, now);
    const id = Number(r.lastInsertRowid);
    addEvent(id, "site", "created", kind);
    const lead = getLead(id);
    publish({ type: "lead.created", lead });

    const labels: Record<Kind, string> = { quote: "Demande de devis", callback: "Demande de rappel", contact: "Message de contact", support: "Demande d'assistance", newsletter: "Inscription newsletter" };
    const lines = FIELDS.filter((f) => f !== "kind" && v[f]).map((f) => `${f}: ${v[f]}`);
    notify({
      subject: `[${brand.name}] ${_(labels[kind])}${v.name ? ` – ${v.name}` : ""}${v.figure && FIGURE ? ` (${v.figure} ${t(FIGURE.unit, brand.staffLanguage)})` : ""}`,
      text: `${_(labels[kind])} ${id}\n\n${lines.join("\n")}\n\n/admin?lead=${id}`,
      replyTo: v.email || null,
      attachmentPath: attachment ? inData("uploads", attachment) : null,
    }).catch((e) => console.error("[leads] notify failed", e));

    return NextResponse.json({ ok: true, id });
  } catch (e) {
    console.error("[leads]", e);
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }
}
