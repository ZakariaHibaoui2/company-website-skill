import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/content/seo";

/** Search and compare pages stay crawlable on purpose: they carry "noindex", which a crawler must be able to read. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
