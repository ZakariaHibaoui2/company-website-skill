import "server-only";
import fs from "node:fs";
import { inData } from "@/lib/data-dir";
import photos from "@/data/photos.json";

export type LibPhoto = { name: string; group: string; width: number; height: number };

/** Real photo library + photos uploaded from the back-office (data/uploaded-photos.json). */
export function photoLibrary(): LibPhoto[] {
  let up: LibPhoto[] = [];
  try { up = JSON.parse(fs.readFileSync(inData("uploaded-photos.json"), "utf8")); } catch {}
  return [...up.reverse(), ...(photos as LibPhoto[]).map(({ name, group, width, height }) => ({ name, group, width, height }))];
}
