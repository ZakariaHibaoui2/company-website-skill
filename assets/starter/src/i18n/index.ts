import type { Locale } from "./config";
import en, { type Dict } from "@/site/text/en";
import fr from "@/site/text/fr";
import ar from "@/site/text/ar";
export type { Dict };
const dicts: Record<Locale, Dict> = { fr, en, ar };
export const getDict = (l: Locale) => dicts[l];
