import { ogContentType, ogSize, shareImage } from "@/lib/content/og";
import { brand } from "@/site/brand";
import { getProject } from "@/lib/content/data";
import { cover } from "@/lib/content/photos";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = brand.name;
export default shareImage<{ locale: string; slug: string }>((l, d, { slug }) => {
  const p = getProject(slug, l);
  return p ? { title: p.title, kicker: p.city, photoName: cover(p.photos)?.name, figure: p.figure ? String(p.figure) : undefined } : { title: d.pages.projects.title };
});
