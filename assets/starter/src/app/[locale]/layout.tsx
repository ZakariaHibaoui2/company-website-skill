import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Poppins, Manrope, Merriweather, Alexandria, IBM_Plex_Sans_Arabic } from "next/font/google";
import "../globals.css";
import "lenis/dist/lenis.css";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { WhatsAppFloat } from "@/components/site/whatsapp-float";
import { ToTop } from "@/components/site/to-top";
import { LabelsProvider } from "@/components/providers/labels";
import { pageMeta, SITE_URL } from "@/lib/content/seo";
import { locales, isLocale, dirOf, t as tt, type Locale } from "@/i18n/config";
import { brand, features } from "@/site/brand";
import { FAMILIES, SERVICES } from "@/site/business";
import { getDict } from "@/i18n";
import { CookieConsent } from "@/components/pages/cookie-consent";
import { NavProgress } from "@/components/fx/route-transition";

const poppins = Poppins({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"], variable: "--font-poppins", display: "swap" });
const manrope = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope", display: "swap" });
const merriweather = Merriweather({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-merriweather", display: "swap" });
// Arabic: Alexandria for headings, menu and buttons (same build, weight and size as Poppins/Manrope), Plex for paragraphs.
// Not preloaded: pages in other languages never download them.
const alexandria = Alexandria({ subsets: ["arabic"], variable: "--font-alexandria", display: "swap", preload: false });
const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700"], variable: "--font-plex-arabic", display: "swap", preload: false });

// next/font adds an Arial-based fallback right behind each Latin face. Arial has Arabic letters, so it would catch them before the
// Arabic font does. On Arabic pages globals.css uses these bare Latin names instead, followed by the Arabic face.
const bare = (f: { style: { fontFamily: string } }) => f.style.fontFamily.split(",")[0];
const arabicStyle = { "--latin-poppins": bare(poppins), "--latin-manrope": bare(manrope), "--latin-merriweather": bare(merriweather) } as React.CSSProperties;

/** Entries offered on the "page not found" screen: the product ranges, or the services of a company without a catalogue. */
const mainLinks = (l: Locale) => features.products
  ? FAMILIES.map((f) => ({ label: tt(f.name, l), href: `/${l}/products?family=${f.key}` }))
  : SERVICES.slice(0, 4).map((s) => ({ label: tt(s.name, l), href: `/${l}/services/${s.slug}` }));

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  // every page brings its own title and description (routeMeta); this is the safety net for one that forgets
  return { metadataBase: new URL(SITE_URL), icons: { icon: brand.logo.icon, apple: brand.logo.icon }, ...pageMeta(locale, "", brand.name, tt(brand.about, locale)) };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale as Locale);
  return (
    <html data-theme="light" lang={locale} dir={dirOf(locale as Locale)} className={`${poppins.variable} ${manrope.variable} ${merriweather.variable} ${alexandria.variable} ${plexArabic.variable}`} style={locale === "ar" ? arabicStyle : undefined} suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      </head>
      <body className="min-h-dvh flex flex-col" suppressHydrationWarning>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[100] btn btn-primary">{t.nav.skip}</a>
        <LabelsProvider value={{
          locale: locale as Locale, film: t.ui.film, consent: t.pages.consent,
          notFound: { ...t.pages.notFound, search: t.pages.search.title, placeholder: t.pages.search.placeholder, quote: t.pages.common.quote, links: mainLinks(locale as Locale) },
        }}>
        <SmoothScroll>
          <SiteHeader locale={locale as Locale} t={t} />
          <NavProgress />
          <main id="main" className="flex-1">{children}</main>
          <SiteFooter locale={locale as Locale} t={t} />
          <WhatsAppFloat label={t.whatsapp} />
          <ToTop label={t.ui.top} />
          <CookieConsent locale={locale as Locale} />
        </SmoothScroll>
        </LabelsProvider>
      </body>
    </html>
  );
}
