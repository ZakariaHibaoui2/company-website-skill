/*
  FILMS: silent loops in public/video (see scripts/media/). For a film called "main":
    main-720.mp4  main-1080.mp4  main-poster.jpg            always
    main-2160.mp4                                           full-screen slides on large screens   (uhd: true)
    main-2160.av1.mp4                                       lighter 4K for machines that decode it (av1: true)
    band-main-1080.mp4  band-main-poster.jpg                wide strip behind page titles          (band: true)
  A film that is not listed shows its poster only, so a page never asks for a file that does not exist.
*/
export type FilmInfo = { uhd?: boolean; av1?: boolean; band?: boolean; title?: string };
export const FILMS = {
  main: { band: true },
  work: { band: true },
  team: { band: true },
  place: { band: true },
} satisfies Record<string, FilmInfo>;
export type FilmName = keyof typeof FILMS;

/** Film behind the title of each page. undefined = plain brand band. */
export const BANDS: Record<string, FilmName | undefined> = {
  products: "main", solutions: "work", sectors: "place", services: "work", projects: "place", about: "team", news: "team", contact: "team", areas: "place", downloads: "team",
};

/** Pictures used by fixed sections (names from src/data/photos.json). */
export const PICTURES = { share: "sample-01", quote: "sample-02", contact: "sample-03", serviceForm: "sample-04" };
/** Photos never used as a cover (a car in front, a face without consent…). */
export const NOT_COVER = new Set<string>([]);
