import { ogContentType, ogSize, shareImage } from "@/lib/content/og";
import { brand } from "@/site/brand";
import { FAMILIES } from "@/site/business";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = brand.name;
export default shareImage((_, d) => ({ title: d.pages.products.title, photoName: FAMILIES[0]?.photo }));
