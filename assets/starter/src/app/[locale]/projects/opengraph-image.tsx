import { ogContentType, ogSize, shareImage } from "@/lib/content/og";
import { brand } from "@/site/brand";
import { listProjects } from "@/lib/content/data";
import { cover } from "@/lib/content/photos";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = brand.name;
export default shareImage((l, d) => ({ title: d.pages.projects.title, kicker: d.pages.projects.lead, photoName: cover(listProjects(l)[0]?.photos ?? [])?.name }));
