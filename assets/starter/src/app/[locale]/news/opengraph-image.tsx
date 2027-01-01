import { ogContentType, ogSize, shareImage } from "@/lib/content/og";
import { brand } from "@/site/brand";
import { listPosts } from "@/lib/content/data";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = brand.name;
export default shareImage((l, d) => ({ title: d.pages.news.title, photoName: listPosts(l)[0]?.cover }));
