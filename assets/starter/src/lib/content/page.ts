import "server-only";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n";
import { features, type Feature } from "@/site/brand";

/** Resolve and check the [locale] of the address, and return the texts. Pages of a part that is switched off do not exist. */
export async function loc(params: Promise<{ locale: string }>, part?: Feature) {
  const { locale } = await params;
  if (!isLocale(locale) || (part && !features[part])) notFound();
  const l = locale as Locale;
  const d = getDict(l);
  return { l, d, p: d.pages, f: d.forms };
}
