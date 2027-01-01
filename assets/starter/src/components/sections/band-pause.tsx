"use client";
import { useLabels } from "@/components/providers/labels";
import { FilmPause } from "./film-pause";

export const BandPause = () => <FilmPause labels={useLabels().film} className="top-3 ms-3" />;
