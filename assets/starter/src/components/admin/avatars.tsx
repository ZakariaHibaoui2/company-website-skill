"use client";
import { initials, shortName } from "./types";

// Initials in a circle. The tone comes from the name, so each person keeps the same one; the name is always available as text.
const TONES = ["bg-blue text-white", "bg-teal text-white", "bg-ink-2 text-white", "bg-navy text-white"];
const tone = (n: string) => TONES[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length];

export function Avatar({ name, size = 24, className = "" }: { name: string; size?: number; className?: string }) {
  return (
    <span title={shortName(name)} className={`inline-grid place-items-center rounded-full font-semibold select-none shrink-0 ${tone(name)} ${className}`}
      style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.4)) }}>
      <span aria-hidden="true">{initials(name)}</span>
      <span className="sr-only">{name}</span>
    </span>
  );
}
