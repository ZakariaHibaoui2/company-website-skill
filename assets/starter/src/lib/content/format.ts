import type { Locale } from "@/i18n/config";
import { brand } from "@/site/brand";

export const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));

/** Regional formats of the country, always with 0-9 digits (phone numbers and model codes stay readable in Arabic). */
const numLocale = (l: Locale) => `${l}-${/^[A-Z]{2}$/.test(brand.country.code) && brand.country.code !== "XX" ? brand.country.code : l === "en" ? "GB" : l === "ar" ? "MA" : "FR"}-u-nu-latn`;

export const fmt = (n: number | null | undefined, l: Locale, digits = 0) =>
  n == null ? "–" : new Intl.NumberFormat(numLocale(l), { maximumFractionDigits: digits }).format(n);

export const fmtDate = (iso: string, l: Locale, month: "long" | "short" = "long") => {
  const d = new Date(iso.length === 7 ? iso + "-01" : iso);
  return new Intl.DateTimeFormat(numLocale(l), iso.length === 7 ? { month, year: "numeric" } : { day: "numeric", month, year: "numeric" }).format(d);
};

type Plural = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };
/** The right word for a number: Arabic has six forms. */
export const plural = (l: Locale, n: number, forms: Plural) => forms[new Intl.PluralRules(l).select(n)] ?? forms.other;
