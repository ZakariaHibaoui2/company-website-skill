import { ogContentType, ogSize, shareImage } from "@/lib/content/og";
import { brand } from "@/site/brand";
import { META } from "@/site/seo";
import { defaultLocale } from "@/i18n/config";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = brand.name;
export default shareImage((l) => ({ title: (META[""][l] ?? META[""][defaultLocale])![0] }));
