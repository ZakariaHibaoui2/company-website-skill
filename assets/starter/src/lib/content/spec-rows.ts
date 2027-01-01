import { t, type Locale } from "@/i18n/config";
import { FACETS, FIGURE, SPECS } from "@/site/business";
import { fmt } from "./format";
import type { Product } from "./data";

const facetLabel = (key: string, value: string | undefined, l: Locale) => {
  const o = FACETS.find((f) => f.key === key)?.options.find((x) => x.value === value);
  return o ? t(o.label, l) : null;
};

/** Every line of a product sheet, in a fixed order: key figures (when asked), filters, then specifications. null = not known. */
export function specRows(l: Locale, withFigures = false): { label: string; get: (p: Product) => string | null; key?: boolean }[] {
  const unit = FIGURE ? t(FIGURE.unit, l) : "";
  return [
    ...(FIGURE && withFigures ? [{ label: `${t(FIGURE.label, l)} (${unit})`, get: (p: Product) => (p.figure == null ? null : fmt(p.figure, l, 2)), key: true }] : []),
    ...(FIGURE?.second && withFigures ? [{ label: `${t(FIGURE.second, l)} (${unit})`, get: (p: Product) => (p.figure2 == null ? null : fmt(p.figure2, l, 2)) }] : []),
    ...FACETS.map((f) => ({ label: t(f.label, l), get: (p: Product) => facetLabel(f.key, p.facets[f.key], l) })),
    ...SPECS.map((s) => ({
      label: t(s.label, l),
      get: (p: Product) => {
        const v = p.specs[s.key];
        if (v == null || v === "") return null;
        return `${s.type === "number" && !Number.isNaN(Number(v)) ? fmt(Number(v), l, 2) : v}${s.unit ? ` ${s.unit}` : ""}`;
      },
    })),
  ];
}
