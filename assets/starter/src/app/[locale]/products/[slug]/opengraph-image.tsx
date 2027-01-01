import { ogContentType, ogSize, shareImage } from "@/lib/content/og";
import { brand } from "@/site/brand";
import { getProduct } from "@/lib/content/data";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = brand.name;
export default shareImage<{ locale: string; slug: string }>((l, d, { slug }) => {
  const p = getProduct(slug, l);
  return p ? { title: p.name, kicker: p.title, photoName: p.images[0], figure: p.figure != null ? String(p.figure) : undefined } : { title: d.pages.products.title };
});
