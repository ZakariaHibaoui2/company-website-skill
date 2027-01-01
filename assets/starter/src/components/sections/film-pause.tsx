"use client";
import "./sections.css";
import { setFilmsPaused, useFilmsPaused } from "@/components/site/loop-video";

/*
  WCAG 2.2.2 without a visible player button (client's wish): one control, hidden until the keyboard reaches it.
  It pauses every film of the page, and the choice is kept while the visitor browses.
*/
export function FilmPause({ labels, className = "" }: { labels: { pause: string; play: string; paused: string }; className?: string }) {
  const paused = useFilmsPaused();
  return (
    <>
      <button type="button" className={`co-pause ${className}`} onClick={() => setFilmsPaused(!paused)}>{paused ? labels.play : labels.pause}</button>
      <span role="status" className="sr-only">{paused ? labels.paused : ""}</span>
    </>
  );
}
