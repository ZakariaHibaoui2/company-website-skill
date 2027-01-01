import { t, type Text } from "@/i18n/config";
import { brand } from "@/site/brand";
import { FIGURE, SECTORS, USES } from "@/site/business";
import { _, staffLocale } from "@/site/text/staff";

export type Lead = {
  id: number; kind: string; status: string; name: string | null; company: string | null; email: string | null;
  phone: string | null; city: string | null; sector: string | null; figure: string | null; usage: string | null;
  deadline: string | null; product_slug: string | null; message: string | null; attachment: string | null;
  locale: string | null; source: string | null; assignee: string | null; notes: string; version: number;
  created_at: number; updated_at: number;
};
export type LeadEvent = { id: number; lead_id: number; actor: string; action: string; detail: string | null; ts: number };
export type Online = { name: string; leadId: number | null };
export type LeadPatch = Partial<Pick<Lead, "status" | "assignee" | "notes">>;
export type LastChange = { id: number; actor: string; ts: number };
export type Flash = { actor: string | null; kind: "created" | "updated"; ts: number };

export const STATUSES = [
  { id: "new", label: _("Nouvelles"), one: _("Nouvelle") },
  { id: "contacted", label: _("Contactées"), one: _("Contactée") },
  { id: "quoted", label: _("Devis envoyé"), one: _("Devis envoyé") },
  { id: "won", label: _("Gagnées"), one: _("Gagnée") },
  { id: "lost", label: _("Perdues"), one: _("Perdue") },
] as const;
export const statusLabel = (s: string) => STATUSES.find((x) => x.id === s)?.one ?? s;

export const KIND_LABEL: Record<string, string> = {
  quote: _("Devis"), callback: _("Rappel"), contact: _("Contact"), support: _("SAV"), newsletter: _("Newsletter"),
};

/* Values stored by the public forms → words the team reads. Unknown values are shown as they are. */
const say = (x: Text) => t(x, brand.staffLanguage);
const USAGE = new Map(USES.map((u) => [u.value, say(u.label)]));
const DEADLINE: Record<string, string> = {
  asap: _("Urgent"), month: _("Sous un mois"), quarter: _("Sous trois mois"), later: _("Plus tard"), morning: _("Matin"), afternoon: _("Après-midi"), any: _("Peu importe"),
};
const LOCALE: Record<string, string> = { fr: _("Français"), en: _("Anglais"), ar: _("Arabe") };
const SECTOR = new Map(SECTORS.map((s) => [s.slug, say(s.name)]));
export const usageLabel = (v: string | null) => (v ? USAGE.get(v) ?? v : null);
export const deadlineLabel = (v: string | null) => (v ? DEADLINE[v] ?? v : null);
export const localeLabel = (v: string | null) => (v ? LOCALE[v] ?? v : null);
export const sectorLabel = (v: string | null) => (v ? SECTOR.get(v) ?? v : null);
/** The key figure with its unit: "120 units". */
export const figureLabel = (v: string | null) => (v ? (FIGURE && /^[\d.,\s]+$/.test(v) ? `${v} ${say(FIGURE.unit)}` : v) : null);

export const leadTitle = (l: Lead) => l.name || l.company || l.email || l.phone || _("Demande {0}", l.id);
/** One line that says what the person wants. */
export function leadNeed(l: Lead) {
  const parts = [l.product_slug?.toUpperCase(), usageLabel(l.usage), l.kind === "quote" ? deadlineLabel(l.deadline) : null].filter(Boolean);
  return parts.length ? parts.join(", ") : l.message?.trim().replace(/\s+/g, " ") || null;
}

/** Links for the contact buttons. A local number (0…) gets the country code WhatsApp needs (brand.country.dial). */
export function phoneLinks(phone: string) {
  let d = phone.replace(/\(0\)/g, "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0") && brand.country.dial) d = `${brand.country.dial}${d.slice(1)}`;
  return { tel: `tel:${phone.replace(/\(0\)/g, "").replace(/[^\d+]/g, "")}`, whatsapp: `https://wa.me/${d}` };
}

export const shortName = (n: string) => n.replace(/\s*\(.*?\)/g, "").trim() || n;
export function initials(name: string) {
  return name.replace(/\(.*?\)/g, "").trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
}

const H = 3_600_000, D = 24 * H;
/** Compact age: "12 min", "5 h", "3 j". */
export function age(ts: number, now = Date.now()) {
  const ms = Math.max(0, now - ts);
  if (ms < 60_000) return _("à l'instant");
  if (ms < H) return _("{0} min", Math.floor(ms / 60_000));
  if (ms < D) return _("{0} h", Math.floor(ms / H));
  return _("{0} j", Math.floor(ms / D));
}
export const fullDate = (ts: number) => new Date(ts).toLocaleString(staffLocale, { dateStyle: "medium", timeStyle: "short" });

/*
  What needs attention, in words:
  - "Nouveau": not handled yet, received less than 24 h ago;
  - "Sans réponse depuis…": still in Nouvelles after 48 h;
  - "Sans suite depuis…": contacted or quoted, nothing changed for 7 days.
*/
export type Attention = { tone: "new" | "late"; label: string } | null;
export function attention(l: Lead, now = Date.now()): Attention {
  if (l.status === "new") {
    const a = now - l.created_at;
    if (a < D) return { tone: "new", label: _("Nouveau") };
    if (a >= 2 * D) return { tone: "late", label: _("Sans réponse depuis {0}", age(l.created_at, now)) };
  }
  if ((l.status === "contacted" || l.status === "quoted") && now - l.updated_at >= 7 * D)
    return { tone: "late", label: _("Sans suite depuis {0}", age(l.updated_at, now)) };
  return null;
}
