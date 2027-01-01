/*
  Words: what is missing in one of the published languages, what is still sample text, and phrases that say nothing.
    npm run check:text              (add --strict before publishing: every finding then counts as an error)
  Reads src/site and, when it exists, the database (products, projects, articles written in the staff area).
*/
import fs from "node:fs";
import path from "node:path";
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";

// lets Node read the site's TypeScript files directly
const root = process.cwd();
registerHooks({
  resolve(spec, ctx, next) {
    const base = spec.startsWith("@/") ? path.join(root, "src", spec.slice(2)) : spec.startsWith(".") && ctx.parentURL?.startsWith("file:") ? path.resolve(path.dirname(new URL(ctx.parentURL).pathname.replace(/^\/([a-z]:)/i, "$1")), spec) : null;
    if (base) for (const f of [base, `${base}.ts`, path.join(base, "index.ts")]) if (fs.existsSync(f) && fs.statSync(f).isFile()) return next(pathToFileURL(f).href, ctx);
    return next(spec, ctx);
  },
});
process.removeAllListeners("warning"); process.on("warning", () => {});
const load = (f) => import(pathToFileURL(path.join(root, "src/site", f)).href);

const { LANGS, features } = await load("brand.ts");
const strict = process.argv.includes("--strict");
const KNOWN = new Set(["fr", "en", "ar"]);
const isText = (v) => v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).length > 0 && Object.keys(v).every((k) => KNOWN.has(k));
const missing = {}, sample = [], empty = [];

/* Phrases that could sit on any company's site: say what is true of this one instead. */
const HOLLOW = {
  en: /\b(world[- ]class|cutting[- ]edge|state[- ]of[- ]the[- ]art|seamless(ly)?|elevate|unlock|empower|leverage|one[- ]stop|solutions? provider|look no further|second to none|passionate about)\b/i,
  fr: /\b(leader (incontesté|du marché)|à la pointe|sur[- ]mesure et innovant|solutions? innovantes?|clé en main et innovant|n'hésitez pas|savoir[- ]faire unique|de qualité supérieure|au cœur de)\b/i,
  ar: /(رائد(ة)? في السوق|لا تترددوا?|بلا منازع|أحدث التقنيات العالمية)/,
};
const SAMPLE = /\b(sample|lorem|to be (completed|replaced|confirmed)|à compléter)\b|exemple\.com|example\.com|\[(TO BE|À COMPL|يُستكمل)/i;

function look(value, where) {
  if (typeof value === "string") { if (SAMPLE.test(value)) sample.push(where); return; }
  if (!value || typeof value !== "object") return;
  if (isText(value)) {
    for (const l of LANGS) if (value[l] == null || value[l] === "") (missing[l] ??= []).push(where);
    for (const [l, x] of Object.entries(value)) {
      const s = Array.isArray(x) ? x.join(" ") : String(x ?? "");
      if (SAMPLE.test(s)) sample.push(`${where} (${l})`);
      const m = HOLLOW[l]?.exec(s); if (m) empty.push(`${where} (${l}): "${m[0]}"`);
    }
    return;
  }
  for (const [k, v] of Object.entries(value)) look(v, `${where}${Array.isArray(value) ? `[${v?.slug ?? v?.key ?? k}]` : `.${k}`}`);
}

const off = { PRODUCTS: "products", FAMILIES: "products", FACETS: "products", SPECS: "products", ESTIMATOR: "estimator", SERVICES: "services", SOLUTIONS: "solutions", SECTORS: "sectors", AREAS: "areas", PROJECTS: "projects", POSTS: "news" };
const dbFile = process.env.SITE_DB || path.join("data", "site.db");
const useDb = fs.existsSync(dbFile);
for (const f of ["brand.ts", "business.ts", "legal.ts", "seo.ts", ...(useDb ? [] : ["seed.ts"])]) {
  const m = await load(f);
  for (const [name, v] of Object.entries(m)) if (typeof v === "object" && name !== "LANGS" && features[off[name]] !== false) look(v, name);
}

// the interface dictionaries must have the same entries
const flat = (o, p = "") => Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" && !Array.isArray(v) ? flat(v, `${p}${k}.`) : [`${p}${k}`]));
const dicts = await Promise.all(LANGS.map(async (l) => { const m = await load(`text/${l}.ts`); return [l, new Set(flat(m.default ?? m[l] ?? Object.values(m)[0]))]; }));
for (const [l, keys] of dicts) for (const k of dicts[0][1]) if (!keys.has(k)) (missing[l] ??= []).push(`text/${l}.ts ${k}`);

if (useDb) {
  const { DatabaseSync } = await import("node:sqlite");
  const db = new DatabaseSync(dbFile, { readOnly: true });
  for (const [table, feature] of [["products", "products"], ["projects", "projects"], ["posts", "news"]]) {
    if (features[feature] === false) continue;
    let rows = []; try { rows = db.prepare(`SELECT * FROM ${table}`).all(); } catch { continue; }
    for (const r of rows) for (const [k, v] of Object.entries(r)) {
      if (typeof v !== "string" || v[0] !== "{") continue;
      try { const o = JSON.parse(v); if (isText(o)) look(o, `${table}/${r.slug}.${k}`); } catch { /* not JSON */ }
    }
  }
  db.close();
}

const list = (title, items, max = 14) => { if (!items.length) return; console.log(`\n${title}: ${items.length}`); for (const i of items.slice(0, max)) console.log(`  ${i}`); if (items.length > max) console.log(`  and ${items.length - max} more`); };
for (const l of LANGS) list(`Missing in ${l}`, missing[l] ?? []);
list("Still sample or unfilled", [...new Set(sample)]);
list("Phrases that say nothing", empty);
const gaps = Object.values(missing).flat().length, total = gaps + new Set(sample).size + empty.length;
console.log(total ? `\n${gaps} gaps, ${new Set(sample).size} sample texts, ${empty.length} hollow phrases.` : "\nEvery text exists in every published language, and none is a sample.");
process.exit(strict ? (total ? 1 : 0) : 0);
