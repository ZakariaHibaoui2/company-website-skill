import type { Text } from "@/i18n/config";
import type { FilmName } from "./media";

/*
  WHAT THE COMPANY SELLS AND SAYS. Texts are { en, fr, ar }: write every published language (scripts/check-text.mjs lists gaps).
  Everything below is a SAMPLE that shows the shape. Replace it all; never publish a sentence the company has not confirmed.
*/

/* ---------- catalogue ---------- */
export type Family = { key: string; name: Text; text: Text; photo: string };
/** Product ranges. The first three with published products are the cards of the home page. */
export const FAMILIES: Family[] = [
  { key: "compact", name: { en: "Compact range" }, text: { en: "For small sites that need something ready quickly." }, photo: "sample-01" },
  { key: "standard", name: { en: "Standard range" }, text: { en: "The core of the catalogue, for everyday professional use." }, photo: "sample-02" },
  { key: "large", name: { en: "Large range" }, text: { en: "Sized with you for demanding sites and long service." }, photo: "sample-03" },
];

/**
 * THE KEY FIGURE: the one number buyers compare first (kVA, m², kg/h, seats, litres…). Shown large on the product page, on the
 * cards, in filters, comparison, quote form and staff area. null = this business has no such number.
 * second = an optional companion value (for instance "continuous" beside "peak").
 */
export type Figure = { unit: Text; label: Text; second?: Text; question: Text; ranges: { key: string; max: number; label: Text }[] };
export const FIGURE: Figure | null = {
  unit: { en: "units" }, label: { en: "Capacity" }, second: { en: "Continuous" }, question: { en: "Capacity needed" },
  ranges: [
    { key: "s", max: 50, label: { en: "Up to 50" } },
    { key: "m", max: 200, label: { en: "50 to 200" } },
    { key: "l", max: Infinity, label: { en: "Over 200" } },
  ],
};

/** Filters of the catalogue besides the range and the key figure. Staff pick the values in the product form. */
export type Facet = { key: string; label: Text; options: { value: string; label: Text }[] };
export const FACETS: Facet[] = [
  { key: "use", label: { en: "Use" }, options: [{ value: "indoor", label: { en: "Indoor" } }, { value: "outdoor", label: { en: "Outdoor" } }, { value: "both", label: { en: "Indoor and outdoor" } }] },
  { key: "finish", label: { en: "Finish" }, options: [{ value: "standard", label: { en: "Standard" } }, { value: "reinforced", label: { en: "Reinforced" } }] },
];

/** Rows of the specification table, in order. A product without a value shows a dash, never a guess. */
export type Spec = { key: string; label: Text; unit?: string; type?: "number" | "text" };
export const SPECS: Spec[] = [
  { key: "material", label: { en: "Material" } },
  { key: "dimensions", label: { en: "Dimensions (L × W × H)" }, unit: "mm" },
  { key: "weight", label: { en: "Weight" }, unit: "kg", type: "number" },
  { key: "warranty", label: { en: "Warranty" } },
];

/**
 * ESTIMATOR: visitors often do not know the key figure. They add what they have, the page adds the values up, applies the
 * margin and rounds to the next standard size. null = no estimator.
 */
export type Estimator = { items: { key: string; label: Text; value: number }[]; margin: number; sizes: number[]; note: Text };
export const ESTIMATOR: Estimator | null = {
  items: [
    { key: "desk", label: { en: "Desk (1)" }, value: 1 },
    { key: "room", label: { en: "Meeting room (8)" }, value: 8 },
    { key: "workshop", label: { en: "Workshop (25)" }, value: 25 },
    { key: "warehouse", label: { en: "Warehouse (60)" }, value: 60 },
  ],
  margin: 1.2, sizes: [10, 20, 50, 100, 150, 200, 300, 500, 1000],
  note: { en: "Includes a 20% margin." },
};
/** Second question of the quote form. Empty = not asked. */
export const USES: { value: string; label: Text }[] = [
  { value: "new", label: { en: "New installation" } }, { value: "replace", label: { en: "Replacement" } }, { value: "unsure", label: { en: "I don't know" } },
];

/* ---------- services ---------- */
export type Service = { slug: string; name: Text; h1?: Text; lead: Text; body: Text; photo: string; bodyPhoto?: string; bodyFilm?: FilmName; band?: FilmName; steps: { title: Text; text: Text }[] };
const STEPS = [
  { title: { en: "You describe the need" }, text: { en: "By form, phone or message." } },
  { title: { en: "We study it" }, text: { en: "A specialist checks the site and the constraints." } },
  { title: { en: "We do the work" }, text: { en: "On the agreed date, with one contact." } },
  { title: { en: "We stay reachable" }, text: { en: "The same team follows up afterwards." } },
];
export const SERVICES: Service[] = [
  { slug: "installation", name: { en: "Installation" }, h1: { en: "Installation on your site" }, lead: { en: "Delivery, fitting and first start by our own team." }, body: { en: "The team that prepared your order installs it. We check the site beforehand, agree on access and dates, then hand over with a short training session." }, photo: "sample-02", bodyFilm: "work", steps: STEPS },
  { slug: "maintenance", name: { en: "Maintenance" }, h1: { en: "Maintenance and servicing" }, lead: { en: "Planned visits that keep everything working as it should." }, body: { en: "A visit follows a written checklist. You receive the report the same day, with what was done and what to plan next." }, photo: "sample-03", bodyPhoto: "sample-05", steps: STEPS },
  { slug: "support", name: { en: "Support and parts" }, h1: { en: "Support, repairs and parts" }, lead: { en: "A question, a fault or a part: one number to call." }, body: { en: "Tell us the model and what you see. We answer by phone first, then send a technician or the part if needed." }, photo: "sample-04", bodyPhoto: "sample-06", steps: STEPS },
];

/* ---------- solutions ---------- */
export type Solution = { slug: string; name: Text; h1?: Text; lead: Text; photo: string; when: Text[]; includes: Text[] };
export const SOLUTIONS: Solution[] = [
  { slug: "custom", name: { en: "Made to order" }, lead: { en: "When the catalogue does not fit your site, we design the right version with you." }, photo: "sample-05", when: [{ en: "Unusual dimensions" }, { en: "Several sites to equip alike" }, { en: "A constraint no standard model answers" }], includes: [{ en: "Site survey" }, { en: "Drawings for approval" }, { en: "Installation and handover" }] },
  { slug: "turnkey", name: { en: "Turnkey project" }, lead: { en: "One contact from the first drawing to the first day of use." }, photo: "sample-06", when: [{ en: "New building or full renovation" }, { en: "Several trades to coordinate" }, { en: "A fixed opening date" }], includes: [{ en: "Planning and coordination" }, { en: "Supply and installation" }, { en: "Maintenance plan" }] },
];

/* ---------- sectors: icon = a name from src/components/pages/sector-icon.tsx ---------- */
export type Sector = { slug: string; name: Text; h1?: Text; lead: Text; icon: string; matters: Text[]; families: string[]; figure?: [number, number]; band?: FilmName };
export const SECTORS: Sector[] = [
  { slug: "industry", name: { en: "Industry" }, lead: { en: "Equipment that follows the pace of production." }, icon: "factory", matters: [{ en: "No stop in production" }, { en: "Easy access for maintenance" }, { en: "Parts available quickly" }], families: ["standard", "large"], figure: [50, 1000] },
  { slug: "construction", name: { en: "Construction" }, lead: { en: "Solid equipment, moved from one site to the next." }, icon: "hardhat", matters: [{ en: "Quick to set up" }, { en: "Resists dust and weather" }, { en: "Delivered to the site" }], families: ["compact", "standard"], figure: [10, 300] },
  { slug: "hospitality", name: { en: "Hotels and restaurants" }, lead: { en: "Quiet, clean and ready before the guests arrive." }, icon: "hotel", matters: [{ en: "Discreet for guests" }, { en: "Work planned out of season" }, { en: "One contact" }], families: ["compact", "standard"], figure: [10, 300] },
];

/* ---------- areas served: one page per city, only where the company really works ---------- */
export type Area = { slug: string; name: Text; text: Text; needs: { sector: string; text: Text }[]; delivery: Text; services: { slug: string; text: Text }[]; products: string[]; faq: { q: Text; a: Text }[]; also?: string };
export const AREAS: Area[] = [
  {
    slug: "north-city", name: { en: "North City" }, text: { en: "Delivery, installation and follow-up in North City and the surrounding towns." },
    needs: [{ sector: "industry", text: { en: "Workshops of the port area." } }, { sector: "construction", text: { en: "Sites that change place every few months." } }, { sector: "hospitality", text: { en: "Seafront hotels that prepare the season in spring." } }],
    delivery: { en: "Delivery dates depend on the distance and the access. They are confirmed in the quote." },
    services: [{ slug: "installation", text: { en: "Fitting and first start on your site." } }, { slug: "maintenance", text: { en: "Planned visits, with a written report." } }],
    products: ["model-20", "model-100", "model-300"],
    faq: [{ q: { en: "How long does delivery take?" }, a: { en: "It depends on the model and the distance. The date is written in the quote." } }, { q: { en: "Do you install what you sell?" }, a: { en: "Yes, with our own team." } }],
  },
  {
    slug: "south-city", name: { en: "South City" }, text: { en: "The same team and the same service in South City." },
    needs: [{ sector: "construction", text: { en: "New districts under construction." } }, { sector: "hospitality", text: { en: "Restaurants open late." } }, { sector: "industry", text: { en: "Food processing plants." } }],
    delivery: { en: "Deliveries are grouped every week. The date is confirmed in the quote." },
    services: [{ slug: "installation", text: { en: "Fitting and first start on your site." } }, { slug: "support", text: { en: "Phone help first, then a visit." } }],
    products: ["model-20", "model-100", "model-300"],
    faq: [{ q: { en: "Can I see a model before ordering?" }, a: { en: "Yes, by appointment." } }],
  },
];

/* ---------- home page ---------- */
export type HomeCard = { title: Text; text: Text; href: string; photo: string };
export const HOME = {
  /** Three to five films or pictures: one short line, then the promise. The first title is the h1 of the site. */
  slides: [
    { film: "main", kicker: { en: "Designed and checked in our workshop" }, title: { en: "The promise that makes a buyer stay" } },
    { film: "work", kicker: { en: "Delivery and installation" }, title: { en: "The second reason to choose this company" } },
    { film: "place", kicker: { en: "Close to our customers" }, title: { en: "The third reason, in ten words or fewer" } },
  ] as { film?: FilmName; image?: string; kicker: Text; title: Text }[],
  about: {
    film: "team" as FilmName, alt: { en: "The team at work" } as Text, title: { en: "Your partner, from the first call to the follow-up" } as Text,
    /** **bold** marks the few words worth finding when scanning. */
    text: [
      { en: "**Sample Company** designs, delivers and installs its products for businesses." },
      { en: "We do more than sell: the people who prepare your order also install it and answer afterwards." },
      { en: "The catalogue runs from **compact models to large projects**, with the same care for each." },
      { en: "Every order is checked in our workshop before it leaves." },
    ] as Text[],
  },
  /** null = the first three product ranges. A company without a catalogue lists three services or subjects here. */
  cards: null as HomeCard[] | null,
  /** Sentence under the title of the cards. null = the one of src/site/text (ui.homeProductsLead), which speaks of a product range. */
  cardsLead: null as Text | null,
  /** Exactly three commitments the company can keep. icon = lucide name listed in src/app/[locale]/page.tsx */
  commitments: [
    { icon: "factory", title: { en: "Made with care" }, text: { en: "Each order is prepared and checked by the same team." } },
    { icon: "sliders", title: { en: "Fitted to your site" }, text: { en: "We start from your constraints, not from a price list." } },
    { icon: "wrench", title: { en: "Followed over time" }, text: { en: "Maintenance, parts and advice after the handover." } },
  ] as { icon: string; title: Text; text: Text }[],
  /** Figures somebody can prove: write where each one comes from. Projects and cities are counted from the site itself. */
  figures: [
    { value: 3, label: { en: "product ranges" }, source: "FAMILIES above" },
    { value: 6, label: { en: "models in the catalogue" }, source: "sample products" },
  ] as { value: number; prefix?: Text; unit?: Text; label: Text; source: string }[],
  statement: { title: { en: "One sentence the whole company agrees with" } as Text, text: { en: "For us a delivery is not the end of the project. It is the start of a relationship, with people who know your site." } as Text },
  film: { name: "place" as FilmName, alt: { en: "Company film" } as Text, text: { en: "We do not only sell products. We prepare them, install them and look after them." } as Text },
};

/* ---------- about page ---------- */
export const ABOUT = {
  film: "main" as FilmName,
  story: { en: "How the company started, what it does today and where. Three or four plain sentences, checked by the owner." } as Text,
  /** Still missing in the story (shown as a visible placeholder). null once complete. */
  storyMissing: { en: "Year of creation and founder to be confirmed" } as Text | null,
  values: [
    { title: { en: "We say what we know" }, text: { en: "A date or a value we have not checked is marked as such." }, photo: "sample-01" },
    { title: { en: "We finish what we start" }, text: { en: "The same team follows the order to the end." }, photo: "sample-02" },
    { title: { en: "We stay reachable" }, text: { en: "You keep the same contact after the handover." }, photo: "sample-03" },
  ] as { title: Text; text: Text; photo: string }[],
  /** Real words said by a real person, with their agreement. null = section hidden. */
  quote: null as { text: Text; name: string; role: Text; photo: string; context?: Text } | null,
  /** A partner or supplier the company may name. null = section hidden. */
  partner: null as { name: string; text: Text; photo: string; alt: Text } | null,
};
