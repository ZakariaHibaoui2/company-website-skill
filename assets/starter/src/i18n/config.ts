import { LANGS } from "@/site/brand";
/* Languages that have a dictionary in src/site/text. To add one: write its file, add it here and in src/i18n/index.ts. */
export const supported = ["fr", "en", "ar"] as const;
export type Locale = (typeof supported)[number];
/** Languages the site really publishes (src/site/brand.ts); the first one is the default. */
export const locales: readonly Locale[] = LANGS;
export const defaultLocale: Locale = LANGS[0];
export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);
export const isRtl = (l: string) => l === "ar";
export const dirOf = (l: Locale) => (isRtl(l) ? "rtl" : "ltr");
export const localeNames: Record<Locale, string> = { fr: "Français", ar: "العربية", en: "English" };

/** A text of the business in each language. A missing language falls back to the default one, then to any other. */
export type Text = Partial<Record<Locale, string>>;
export const t = (x: Text | undefined | null, l: Locale): string => x?.[l] ?? x?.[defaultLocale] ?? Object.values(x ?? {})[0] ?? "";
