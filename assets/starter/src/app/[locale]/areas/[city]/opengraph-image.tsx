import { ogContentType, ogSize, shareImage } from "@/lib/content/og";
import { brand } from "@/site/brand";
import { AREAS } from "@/site/business";
import { t } from "@/i18n/config";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = brand.name;
export default shareImage<{ locale: string; city: string }>((l, d, { city }) => {
  const a = AREAS.find((x) => x.slug === city);
  return { title: d.pages.city.title.replace("{city}", a ? t(a.name, l) : "") };
});
