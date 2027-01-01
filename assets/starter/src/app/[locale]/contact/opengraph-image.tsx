import { ogContentType, ogSize, shareImage } from "@/lib/content/og";
import { brand } from "@/site/brand";
import { PICTURES } from "@/site/media";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = brand.name;
export default shareImage((_, d) => ({ title: d.pages.contact.title, photoName: PICTURES.contact }));
