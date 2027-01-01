import type { NextConfig } from "next";
// a direct path: the "@/" shortcut does not exist yet when this file is read
import { LANGS } from "./src/site/brand";

const dev = process.env.NODE_ENV === "development";
/*
  Security headers for every page. Next writes small inline scripts, so script-src allows 'unsafe-inline'; everything else is limited to
  this site. Add a domain here only when a feature really needs it (the contact page map needs www.google.com).
*/
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "font-src 'self' data:",
  `connect-src 'self'${dev ? " ws:" : ""}`,
  "frame-src https://www.google.com",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");
const headers = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  async headers() { return [{ source: "/:path*", headers }]; },
  async redirects() { return [{ source: "/", destination: `/${LANGS[0]}`, permanent: false }]; },
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 90, 100], deviceSizes: [640, 828, 1080, 1280, 1600, 1920, 2400, 3840] },
  turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } },
};

export default nextConfig;
