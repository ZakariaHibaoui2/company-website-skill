import "server-only";
import { db } from "./index";
import { locales } from "@/i18n/config";
import { _ } from "@/site/text/staff";
import { SCHEMAS, validateField, type ContentType } from "./content-schema";

export type Values = Record<string, unknown>;
const blank = () => Object.fromEntries(locales.map((l) => [l, ""])) as Record<string, string>;
const parse = (v: unknown): Record<string, string> => { try { return JSON.parse(String(v ?? "{}")) ?? {}; } catch { return {}; } };

/** Row → form values (i18n JSON parsed, photo arrays parsed, bools as booleans). */
export function readItem(type: ContentType, id: number): Values | null {
  const s = SCHEMAS[type];
  const row = db().prepare(`SELECT * FROM ${s.table} WHERE id = ?`).get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  const v: Values = { id: row.id, updated_at: row.updated_at };
  for (const f of s.fields) {
    const raw = f.in ? parse(row[f.in])[f.key.slice(2)] : row[f.key]; // facets and specs live in one JSON column each
    if (f.kind === "i18n" || f.kind === "i18n-md") {
      try { v[f.key] = raw ? { ...blank(), ...JSON.parse(String(raw)) } : blank(); } catch { v[f.key] = { ...blank(), [locales[0]]: String(raw ?? "") }; }
    } else if (f.kind === "photos") {
      try { v[f.key] = JSON.parse(String(raw ?? "[]")); } catch { v[f.key] = []; }
    } else if (f.kind === "bool") v[f.key] = Number(raw) === 1;
    else v[f.key] = raw ?? "";
  }
  return v;
}

export function listItems(type: ContentType) {
  const s = SCHEMAS[type];
  const cols = type === "products" ? "id,slug,name,title,family,figure,sample,published,updated_at,images"
    : type === "projects" ? "id,slug,title,city,sector,sample,published,updated_at,photos"
    : "id,slug,title,category,date,sample,published,updated_at,cover";
  const order = type === "products" ? "sort, name" : type === "posts" ? "date DESC" : "updated_at DESC";
  return db().prepare(`SELECT ${cols} FROM ${s.table} ORDER BY ${order}`).all() as Record<string, unknown>[];
}

/** Validates and writes. Returns errors per field, or the saved id + slug. */
export function saveItem(type: ContentType, id: number | null, input: Values):
  { ok: true; id: number; slug: string; updated_at: number } | { ok: false; errors: Record<string, string>; conflict?: boolean } {
  const s = SCHEMAS[type];
  const errors: Record<string, string> = {};
  const cols: string[] = [];
  const vals: (string | number | null)[] = [];
  const packed: Record<string, Record<string, string>> = Object.fromEntries(s.fields.filter((f) => f.in).map((f) => [f.in!, {}]));
  for (const f of s.fields) {
    const v = input[f.key];
    const err = validateField(f, v);
    if (err) { errors[f.key] = err; continue; }
    let out: string | number | null;
    if (f.kind === "i18n" || f.kind === "i18n-md") {
      const o = (v ?? {}) as Record<string, string>;
      const t = Object.fromEntries(Object.entries({ ...blank(), ...o }).map(([l, x]) => [l, String(x ?? "").trim()]));
      out = !f.required && !Object.values(t).some(Boolean) ? null : JSON.stringify(t);
    } else if (f.kind === "photos") out = JSON.stringify(Array.isArray(v) ? v.map(String).slice(0, 40) : []);
    else if (f.kind === "bool") out = v ? 1 : 0;
    else if (f.kind === "number") out = v === "" || v == null ? null : Number(String(v).replace(",", "."));
    else out = v == null || String(v).trim() === "" ? null : String(v).trim();
    if (f.in) { if (out != null) packed[f.in][f.key.slice(2)] = String(out); continue; }
    cols.push(f.key);
    vals.push(out);
  }
  for (const [col, o] of Object.entries(packed)) { cols.push(col); vals.push(JSON.stringify(o)); }
  const slug = String(input.slug ?? "").trim();
  if (!errors.slug && slug) {
    const clash = db().prepare(`SELECT id FROM ${s.table} WHERE slug = ? AND id IS NOT ?`).get(slug, id) as { id: number } | undefined;
    if (clash) errors.slug = _("Cette adresse est déjà utilisée par un autre élément.");
  }
  if (Object.keys(errors).length) return { ok: false, errors };

  // Someone else saved this item since the form was opened: refuse, so nobody's work disappears in silence.
  // `force` is sent only after the employee has chosen to replace the other version.
  if (id != null && input.updated_at != null && !input.force) {
    const cur = db().prepare(`SELECT updated_at FROM ${s.table} WHERE id = ?`).get(id) as { updated_at: number } | undefined;
    if (cur && Number(cur.updated_at) !== Number(input.updated_at)) return { ok: false, errors: {}, conflict: true };
  }
  const now = Date.now();
  cols.push("updated_at");
  vals.push(now);

  // Columns are NOT NULL with defaults for some fields: never write null into them.
  if (type === "products") {
    const i = cols.indexOf("sort");
    if (i >= 0 && vals[i] == null) vals[i] = 0;
  }

  if (id == null) {
    const r = db().prepare(`INSERT INTO ${s.table} (${cols.join(",")}) VALUES (${cols.map(() => "?").join(",")})`).run(...vals);
    return { ok: true, id: Number(r.lastInsertRowid), slug, updated_at: now };
  }
  db().prepare(`UPDATE ${s.table} SET ${cols.map((c) => `${c} = ?`).join(", ")} WHERE id = ?`).run(...vals, id);
  return { ok: true, id, slug, updated_at: now };
}

export function deleteItem(type: ContentType, id: number) {
  return Number(db().prepare(`DELETE FROM ${SCHEMAS[type].table} WHERE id = ?`).run(id).changes) > 0;
}
