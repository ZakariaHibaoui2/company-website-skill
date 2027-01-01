"use client";
import { useEffect, useRef, useState } from "react";

export type Hit = { type: string; title: string; href: string; snippet?: string };
export type StaticEntry = { type: string; title: string; href: string; keywords?: string };

const RECENT = "site-recent-searches";
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function readRecent(): string[] { try { return JSON.parse(localStorage.getItem(RECENT) ?? "[]"); } catch { return []; } }
export function pushRecent(q: string) {
  const v = q.trim(); if (v.length < 2) return;
  try { localStorage.setItem(RECENT, JSON.stringify([v, ...readRecent().filter((x) => x !== v)].slice(0, 6))); } catch {}
}
export function clearRecent() { try { localStorage.removeItem(RECENT); } catch {} }

/** Debounced site search: API results (products, projects, posts) + local static pages (services, sectors, cities…). */
export function useSearch(q: string, locale: string, pages: StaticEntry[]) {
  const [hits, setHits] = useState<Hit[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const ctrl = useRef<AbortController | null>(null);

  useEffect(() => {
    const v = q.trim();
    if (v.length < 2) { setHits([]); setLoading(false); setError(false); return; }
    const local = pages.filter((p) => norm(`${p.title} ${p.keywords ?? ""}`).includes(norm(v))).slice(0, 8);
    setLoading(true);
    const id = setTimeout(async () => {
      ctrl.current?.abort();
      const c = new AbortController(); ctrl.current = c;
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(v)}&locale=${locale}`, { signal: c.signal });
        if (!res.ok) throw new Error(String(res.status));
        const api = (await res.json()) as Hit[];
        setHits([...api, ...local]); setError(false);
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        setHits(local); setError(true);
      } finally { if (!c.signal.aborted) setLoading(false); }
    }, 220);
    return () => clearTimeout(id);
  }, [q, locale, pages]);

  return { hits, loading, error };
}

export const ORDER = ["product", "service", "sector", "page", "project", "post"];
export function group(hits: Hit[]) {
  const m = new Map<string, Hit[]>();
  for (const h of hits) m.set(h.type, [...(m.get(h.type) ?? []), h]);
  return [...m.entries()].sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0]));
}
