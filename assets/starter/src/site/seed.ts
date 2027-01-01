import type { Text } from "@/i18n/config";

/*
  FIRST CONTENT of the database, written once when data/site.db does not exist. Afterwards the staff area is the place to edit.
  To start again during the build: stop the server, delete data/site.db*, start the server.
  sample: true = indicative, shown with a notice and left out of the figures and of search-engine data.
*/
type P = { slug: string; family: string; name: string; title: Text; summary: Text; figure?: number; figure2?: number; facets?: Record<string, string>; specs?: Record<string, string>; images: string[]; datasheet?: string; sample: boolean };
export const PRODUCTS: P[] = ([
  ["model-20", "compact", "Model 20", 20, 16, "indoor", "standard", "sample-01"], ["model-40", "compact", "Model 40", 40, 32, "both", "standard", "sample-02"],
  ["model-100", "standard", "Model 100", 100, 80, "both", "standard", "sample-03"], ["model-150", "standard", "Model 150", 150, 120, "outdoor", "reinforced", "sample-04"],
  ["model-300", "large", "Model 300", 300, 240, "outdoor", "reinforced", "sample-05"], ["model-500", "large", "Model 500", 500, 400, "outdoor", "reinforced", "sample-06"],
] as const).map(([slug, family, name, figure, figure2, use, finish, img]) => ({
  slug, family, name, figure, figure2, facets: { use, finish }, specs: { material: "Steel", weight: String(figure * 4) }, images: [img, "sample-07", "sample-08"], sample: true,
  title: { en: `${name}, ${figure} units` }, summary: { en: "Sample product. Two sentences on what it is for and who chooses it, in the words a customer would use." },
}));

type J = { slug: string; title: Text; sector: string; city: string; client?: Text; need: Text; solution: Text; figure?: number; photos: string[]; date?: string; sample: boolean };
export const PROJECTS: J[] = [
  { slug: "sample-project-one", title: { en: "Sample project in North City" }, sector: "industry", city: "North City", need: { en: "What the customer lacked, in one or two sentences." }, solution: { en: "What was delivered and how the site works today." }, figure: 300, photos: ["sample-05", "sample-06", "sample-07"], date: "2026-03", sample: true },
  { slug: "sample-project-two", title: { en: "Sample project in South City" }, sector: "construction", city: "South City", need: { en: "What the customer lacked, in one or two sentences." }, solution: { en: "What was delivered and how the site works today." }, figure: 100, photos: ["sample-07", "sample-08", "sample-01"], date: "2026-02", sample: true },
  { slug: "sample-project-three", title: { en: "Sample project for a hotel" }, sector: "hospitality", city: "South City", need: { en: "What the customer lacked, in one or two sentences." }, solution: { en: "What was delivered and how the site works today." }, figure: 40, photos: ["sample-08", "sample-02", "sample-03"], date: "2026-01", sample: true },
];

type A = { slug: string; category: "advice" | "guides" | "news"; title: Text; excerpt: Text; body: Text; cover: string; date: string; sample: boolean };
const BODY = { en: "Open with the answer. A reader in a hurry should be able to stop here.\n\n## A question the customer asks\n\nTwo or three short paragraphs, with **the figure that matters** in bold.\n\n- A first criterion\n- A second criterion\n\n## What to do next\n\nSay what to prepare before calling." };
export const POSTS: A[] = [
  { slug: "sample-guide", category: "guides", title: { en: "Sample guide: how to choose the right model" }, excerpt: { en: "The three questions to answer before asking for a quote." }, body: BODY, cover: "sample-06", date: "2026-03-10", sample: true },
  { slug: "sample-advice", category: "advice", title: { en: "Sample advice: preparing the site before delivery" }, excerpt: { en: "Access, floor and connections: what to check the week before." }, body: BODY, cover: "sample-07", date: "2026-02-12", sample: true },
  { slug: "sample-news", category: "news", title: { en: "Sample news: the team at a trade fair" }, excerpt: { en: "Where the company was and what it showed." }, body: BODY, cover: "sample-08", date: "2026-01-20", sample: true },
];
