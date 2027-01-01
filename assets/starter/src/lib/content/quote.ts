import { t, type Locale } from "@/i18n/config";
import { ESTIMATOR, FIGURE, SECTORS, USES } from "@/site/business";
import { features } from "@/site/brand";

/** What the quote form asks, in the language of the page: the key figure, the estimator and the kinds of project. */
export function quoteNeed(l: Locale) {
  const unit = FIGURE ? t(FIGURE.unit, l) : "";
  return {
    figure: FIGURE && { label: `${t(FIGURE.question, l)} (${unit})`, unit },
    estimator: FIGURE && ESTIMATOR && features.estimator ? { ...ESTIMATOR, items: ESTIMATOR.items.map((i) => ({ ...i, label: t(i.label, l) })), note: t(ESTIMATOR.note, l), unit } : null,
    uses: USES.map((u) => ({ value: u.value, label: t(u.label, l) })),
    sectors: SECTORS.map((s) => ({ value: s.slug, label: t(s.name, l) })),
  };
}
export type QuoteNeed = ReturnType<typeof quoteNeed>;
