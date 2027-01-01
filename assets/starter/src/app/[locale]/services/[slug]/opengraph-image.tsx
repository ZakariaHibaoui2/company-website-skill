import { ogContentType, ogSize, shareImage } from "@/lib/content/og";
import { brand } from "@/site/brand";
import { SERVICES } from "@/site/business";
import { t } from "@/i18n/config";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = brand.name;
export default shareImage<{ locale: string; slug: string }>((l, d, { slug }) => {
  const s = SERVICES.find((x) => x.slug === slug);
  return s ? { title: t(s.name, l), kicker: t(s.lead, l), photoName: s.photo } : { title: d.pages.services.title };
});
