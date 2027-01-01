"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { Check, CircleAlert, X } from "lucide-react";

/* Minimal toaster: self-mounting, stacked at the bottom, timers pause while hovered or focused. */
type Toast = { id: number; kind: "success" | "error"; title: string; text?: string };
let list: Toast[] = [];
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
let mounted = false;

export function toast(kind: Toast["kind"], title: string, text?: string) {
  if (typeof document === "undefined") return;
  if (!mounted) {
    mounted = true;
    const host = document.createElement("div");
    host.setAttribute("data-toaster", "");
    document.body.appendChild(host);
    createRoot(host).render(<Toaster />);
  }
  list = [...list.slice(-2), { id: Date.now() + Math.random(), kind, title, text }];
  emit();
}
const dismiss = (id: number) => { list = list.filter((t) => t.id !== id); emit(); };

function Toaster() {
  const items = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => list, () => list);
  const [paused, setPaused] = useState(false);
  return (
    <div role="region" aria-live="polite" aria-label="Notifications"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      className="fixed z-[70] bottom-[calc(88px+env(safe-area-inset-bottom))] inset-x-4 sm:inset-x-auto sm:end-6 sm:w-[380px] grid gap-2">
      {items.map((t) => <Item key={t.id} t={t} paused={paused} />)}
    </div>
  );
}

function Item({ t, paused }: { t: Toast; paused: boolean }) {
  const left = useRef(5000);
  useEffect(() => {
    if (paused) return;
    const start = Date.now();
    const id = setTimeout(() => dismiss(t.id), left.current);
    return () => { clearTimeout(id); left.current -= Date.now() - start; };
  }, [paused, t.id]);
  const Icon = t.kind === "success" ? Check : CircleAlert;
  return (
    <div className="pop-in flex items-start gap-3 rounded-[var(--radius-md)] bg-raised p-4 shadow-[0_12px_32px_-12px_rgb(0_0_0/0.35)] ring-1 ring-line">
      <Icon className={t.kind === "success" ? "size-5 text-ok mt-0.5" : "size-5 text-danger mt-0.5"} strokeWidth={1.75} aria-hidden />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-[17px]">{t.title}</p>
        {t.text && <p className="text-[14px] text-ink-2 mt-0.5">{t.text}</p>}
      </div>
      <button type="button" onClick={() => dismiss(t.id)} className="hit text-ink-3 hover:text-ink" aria-label="×">
        <X className="size-4" strokeWidth={1.75} aria-hidden />
      </button>
    </div>
  );
}
