import photos from "@/data/photos.json";
import { NOT_COVER } from "@/site/media";
import { t, type Locale, type Text } from "@/i18n/config";

/** alt = what the picture shows, in each language. */
export type PhotoEntry = { name: string; group: string; width: number; height: number; alt?: Text };
export type Photo = { name: string; src: string; small: string; width: number; height: number };

const byName = new Map<string, PhotoEntry>((photos as PhotoEntry[]).map((p) => [p.name, p]));

/** Server side registers photos uploaded from the staff area (data/uploaded-photos.json) so photo() resolves them. */
export function addPhotos(list: PhotoEntry[]) {
  for (const p of list) if (p?.name && !byName.has(p.name)) byName.set(p.name, p);
}

/** Resolve a photo name (from photos.json or a DB images array) to its sizes. */
export function photo(name: string | undefined | null): Photo | null {
  if (!name) return null;
  const clean = name.replace(/^\/?photos\//, "").replace(/(-800)?\.webp$/, "");
  const p = byName.get(clean);
  if (!p) return null;
  return { name: clean, src: `/photos/${clean}.webp`, small: `/photos/${clean}-800.webp`, width: p.width, height: p.height };
}
export const photosOf = (names: string[]): Photo[] => names.map(photo).filter((p): p is Photo => !!p);
/** Description of a photo; fallback is the title of what it illustrates. */
export const photoAlt = (name: string, l: Locale, fallback = "") => t(byName.get(name)?.alt, l) || fallback;

/** First photo that can open a page, else the first one. */
export const cover = (names: string[]) => photo(names.find((n) => !NOT_COVER.has(n)) ?? names[0]);
/** Same list with the photos that make poor covers at the end. */
export const coversFirst = (names: string[]) => [...names.filter((n) => !NOT_COVER.has(n)), ...names.filter((n) => NOT_COVER.has(n))];
