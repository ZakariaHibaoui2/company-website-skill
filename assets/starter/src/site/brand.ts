import type { Locale, Text } from "@/i18n/config";

/*
  WHO THE COMPANY IS. Every contact detail of the site comes from here.
  A value nobody has confirmed stays marked: set `confirmed` to true only when the company gave it. Until then the page shows
  "to be completed" beside it and it is not published to search engines as a fact.
*/

/** Published languages, the default one first. Supported out of the box: en, fr, ar (right to left). */
export const LANGS: readonly [Locale, ...Locale[]] = ["en", "fr", "ar"];

export const brand = {
  name: "Sample Company",
  tagline: { en: "What the company does, in one line" } as Text,
  /** One sentence used in the footer and to complete short search descriptions. */
  about: { en: "Sample Company designs, delivers and looks after its products for businesses across the country." } as Text,

  phone: "+00 000 000 000",
  /** Digits only, with the country code. null = no WhatsApp button anywhere. */
  whatsapp: "00000000000" as string | null,
  email: "contact@example.com",
  address: { en: "Street, city, country" } as Text,
  hours: { en: "Monday to Friday, 9:00 to 18:00" } as Text,
  /** What the map searches for. null = no map. */
  map: null as string | null,
  /** ISO code (formats, search engines) and dialling code (WhatsApp links of local numbers). */
  country: { name: "Country", code: "XX", dial: "" },
  confirmed: { phone: false, email: false, address: false, hours: false },

  /** Only real accounts: { name: "LinkedIn", href: "https://…" } */
  social: [] as { name: string; href: string }[],

  /** Shown in the legal notice. null = "to be completed". */
  legal: { entity: null, registration: null, taxId: null, capital: null, publisher: null, host: null } as Record<"entity" | "registration" | "taxId" | "capital" | "publisher" | "host", string | null>,
  legalUpdated: "2026-01-01",

  /** Files in public/brand. `white` is the version for dark grounds, `icon` the square emblem of the browser tab. Never redraw or recolour a client's logo by hand. */
  logo: { src: "/brand/logo.png", white: "/brand/logo-white.png", width: 1200, height: 300, icon: "/brand/icon.png" },

  /** Language of the staff area: "en" or "fr". */
  staffLanguage: "en" as "en" | "fr",
};

/** Parts of the site. Switch off what the business does not need: menu, home page, footer, search and sitemap follow. */
export const features = {
  products: true,
  compare: true,
  estimator: true,
  solutions: true,
  sectors: true,
  services: true,
  projects: true,
  news: true,
  areas: true,
  downloads: true,
  newsletter: true,
};
export type Feature = keyof typeof features;
