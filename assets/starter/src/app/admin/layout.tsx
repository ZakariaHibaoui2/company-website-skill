import type { Metadata, Viewport } from "next";
import { Poppins, Manrope, Merriweather, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./admin.css";
import { brand } from "@/site/brand";
import { _ } from "@/site/text/staff";

// The back-office is its own root layout (there is no src/app/layout.tsx): one language (brand.staffLanguage), internal, never indexed.
// It loads its own stylesheet and fonts and does not depend on the public globals.css.
const poppins = Poppins({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600"], variable: "--font-poppins", display: "swap" });
const manrope = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope", display: "swap" });
const merriweather = Merriweather({ subsets: ["latin"], weight: "400", variable: "--font-merriweather", display: "swap", preload: false }); // sign-in button
const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "600"], variable: "--font-plex-arabic", display: "swap", preload: false }); // Arabic texts in the editors

export const metadata: Metadata = {
  title: { default: _("Back-office"), template: `%s · ${brand.name}` },
  robots: { index: false, follow: false },
  icons: { icon: brand.logo.icon },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

// Folded or unfolded navigation, applied before the first paint.
const navScript = `try{var n=localStorage.getItem('site-admin-nav');if(n==='full'||n==='rail')document.documentElement.dataset.nav=n}catch(e){}`;

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={brand.staffLanguage} dir="ltr" className={`${poppins.variable} ${manrope.variable} ${merriweather.variable} ${plexArabic.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: navScript }} />
      </head>
      <body className="min-h-dvh">
        {children}
      </body>
    </html>
  );
}
