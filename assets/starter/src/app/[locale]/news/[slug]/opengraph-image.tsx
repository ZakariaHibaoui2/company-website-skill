import { ogContentType, ogSize, shareImage } from "@/lib/content/og";
import { brand } from "@/site/brand";
import { getPost } from "@/lib/content/data";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = brand.name;
export default shareImage<{ locale: string; slug: string }>((l, d, { slug }) => {
  const p = getPost(slug, l);
  return p ? { title: p.title, kicker: d.pages.news.categories[p.category as keyof typeof d.pages.news.categories], photoName: p.cover } : { title: d.pages.news.title };
});
