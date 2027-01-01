import { locales, t, type Text } from "@/i18n/config";
import { FACETS, FAMILIES, FIGURE, SECTORS, SPECS } from "@/site/business";
import { brand } from "@/site/brand";
import { _ } from "@/site/text/staff";

/*
  Back-office content schema (shared by the admin forms and the /api/admin/content routes).
  Field kinds: text | i18n (JSON, one text per language) | i18n-md (markdown, long) | number | select | photos (JSON array) | photo | bool | date
*/
export type Field = {
  key: string;
  /** JSON column that holds this value (facets, specs); the key is then prefixed with "f_" or "s_". */
  in?: "facets" | "specs";
  label: string;
  kind: "text" | "i18n" | "i18n-md" | "number" | "select" | "photos" | "photo" | "bool" | "date" | "month";
  required?: boolean;
  options?: { value: string; label: string }[];
  unit?: string;
  hint?: string;
  group: string;
  min?: number;
  max?: number;
  pattern?: string;
};
export type ContentType = "products" | "projects" | "posts";

const o = (pairs: [string, string][]) => pairs.map(([value, label]) => ({ value, label }));
const say = (x: Text) => t(x, brand.staffLanguage);
const SLUG = "^[a-z0-9]+(-[a-z0-9]+)*$";

export const SCHEMAS: Record<ContentType, { table: string; label: string; one: string; path: string; publicPath: string; titleKey: string; fields: Field[] }> = {
  products: {
    table: "products", label: _("Produits"), one: _("produit"), path: "/admin/products", publicPath: "products", titleKey: "name",
    fields: [
      { key: "name", label: _("Code modèle"), kind: "text", required: true, group: _("Identité"), hint: _("Non traduit.") },
      { key: "slug", label: _("Adresse (slug)"), kind: "text", required: true, group: _("Identité"), pattern: SLUG, hint: _("Minuscules et tirets.") },
      { key: "title", label: _("Nom affiché"), kind: "i18n", required: true, group: _("Identité") },
      { key: "summary", label: _("Résumé"), kind: "i18n-md", required: true, group: _("Identité") },
      { key: "family", label: _("Gamme"), kind: "select", required: true, group: _("Classement"), options: FAMILIES.map((f) => ({ value: f.key, label: say(f.name) })) },
      ...FACETS.map((f): Field => ({ key: `f_${f.key}`, in: "facets", label: say(f.label), kind: "select", group: _("Classement"), options: f.options.map((x) => ({ value: x.value, label: say(x.label) })) })),
      ...(FIGURE ? [
        { key: "figure", label: say(FIGURE.label), kind: "number", unit: say(FIGURE.unit), group: _("Caractéristiques"), min: 0 } as Field,
        ...(FIGURE.second ? [{ key: "figure2", label: say(FIGURE.second), kind: "number", unit: say(FIGURE.unit), group: _("Caractéristiques"), min: 0 } as Field] : []),
      ] : []),
      ...SPECS.map((x): Field => ({ key: `s_${x.key}`, in: "specs", label: say(x.label), kind: x.type ?? "text", unit: x.unit, group: _("Caractéristiques"), hint: _("Laissez vide si la valeur n'est pas confirmée.") })),
      { key: "images", label: _("Photos"), kind: "photos", group: _("Photos") },
      { key: "datasheet", label: _("Fiche PDF"), kind: "text", group: _("Publication"), hint: _("Chemin public, ex. /downloads/modele.pdf") },
      { key: "sort", label: _("Ordre d'affichage"), kind: "number", group: _("Publication"), min: 0, max: 9999 },
      { key: "sample", label: _("Données indicatives (à confirmer)"), kind: "bool", group: _("Publication") },
      { key: "published", label: _("Publié sur le site"), kind: "bool", group: _("Publication") },
    ],
  },
  projects: {
    table: "projects", label: _("Réalisations"), one: _("réalisation"), path: "/admin/projects", publicPath: "projects", titleKey: "title",
    fields: [
      { key: "title", label: _("Titre"), kind: "i18n", required: true, group: _("Identité") },
      { key: "slug", label: _("Adresse (slug)"), kind: "text", required: true, group: _("Identité"), pattern: SLUG },
      { key: "sector", label: _("Secteur"), kind: "select", required: true, group: _("Identité"), options: SECTORS.map((x) => ({ value: x.slug, label: say(x.name) })) },
      { key: "city", label: _("Ville"), kind: "text", required: true, group: _("Identité") },
      { key: "client", label: _("Client (laisser vide si confidentiel)"), kind: "i18n", group: _("Identité") },
      { key: "need", label: _("Besoin"), kind: "i18n-md", required: true, group: _("Contenu") },
      { key: "solution", label: _("Solution"), kind: "i18n-md", required: true, group: _("Contenu") },
      ...(FIGURE ? [{ key: "figure", label: say(FIGURE.label), kind: "number", unit: say(FIGURE.unit), group: _("Contenu"), min: 0 } as Field] : []),
      { key: "date", label: _("Date"), kind: "month", group: _("Contenu") },
      { key: "photos", label: _("Photos"), kind: "photos", group: _("Photos") },
      { key: "sample", label: _("Exemple (à remplacer)"), kind: "bool", group: _("Publication") },
      { key: "published", label: _("Publié sur le site"), kind: "bool", group: _("Publication") },
    ],
  },
  posts: {
    table: "posts", label: _("Articles"), one: _("article"), path: "/admin/news", publicPath: "news", titleKey: "title",
    fields: [
      { key: "title", label: _("Titre"), kind: "i18n", required: true, group: _("Identité") },
      { key: "slug", label: _("Adresse (slug)"), kind: "text", required: true, group: _("Identité"), pattern: SLUG },
      { key: "category", label: _("Catégorie"), kind: "select", required: true, group: _("Identité"), options: o([["advice", _("Conseils")], ["guides", _("Guides")], ["news", _("Actualités")]]) },
      { key: "date", label: _("Date de publication"), kind: "date", required: true, group: _("Identité") },
      { key: "excerpt", label: _("Chapô"), kind: "i18n-md", required: true, group: _("Contenu") },
      { key: "body", label: _("Texte (Markdown : ## titre, **gras**, - liste)"), kind: "i18n-md", required: true, group: _("Contenu") },
      { key: "cover", label: _("Image de couverture"), kind: "photo", group: _("Photos") },
      { key: "sample", label: _("Exemple (à remplacer)"), kind: "bool", group: _("Publication") },
      { key: "published", label: _("Publié sur le site"), kind: "bool", group: _("Publication") },
    ],
  },
};

export const isContentType = (t: string): t is ContentType => t in SCHEMAS;
export const slugify = (s: string) =>
  s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

/** Validates one value; returns an error message or null. Shared by client (on blur) and server. */
export function validateField(f: Field, v: unknown): string | null {
  if (f.kind === "i18n" || f.kind === "i18n-md") {
    const o = (v ?? {}) as Record<string, string>;
    if (f.required && !String(o[locales[0]] ?? "").trim()) return _("Le texte dans la langue principale est obligatoire.");
    for (const l of locales) if (String(o[l] ?? "").length > (f.kind === "i18n" ? 300 : 40000)) return _("Texte trop long.");
    return null;
  }
  if (f.kind === "bool" || f.kind === "photos") return null;
  const s = v == null ? "" : String(v).trim();
  if (!s) return f.required ? _("Ce champ est obligatoire.") : null;
  if (f.kind === "number") {
    const n = Number(s.replace(",", "."));
    if (!Number.isFinite(n)) return _("Indiquez un nombre.");
    if (f.min != null && n < f.min) return `Minimum ${f.min}.`;
    if (f.max != null && n > f.max) return `Maximum ${f.max}.`;
  }
  if (f.kind === "select" && f.options && !f.options.some((o) => o.value === s)) return _("Choisissez une valeur de la liste.");
  if (f.pattern && !new RegExp(f.pattern).test(s)) return _("Minuscules, chiffres et tirets uniquement.");
  if (f.kind === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(s)) return _("Date au format AAAA-MM-JJ.");
  if (f.kind === "month" && !/^\d{4}-\d{2}$/.test(s)) return _("Mois au format AAAA-MM.");
  if (s.length > 300) return _("Texte trop long.");
  return null;
}
