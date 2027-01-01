"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { useLabels } from "@/components/providers/labels";
import { CONSENT_KEY, readConsent, track, type Consent } from "./track";
import { cn } from "@/lib/utils";

const OPEN_EVENT = "site:consent-open";

/**
 * Cookie banner + consent-gated tracker. Mount once in the [locale] layout: <CookieConsent locale={locale} />
 * - Accept / Refuse / Customise (analytics toggle), choice stored in localStorage.
 * - After consent: a pageview per route, and clicks on [data-track] elements (whatsapp, call, download) are sent to /api/track.
 */
export function CookieConsent({ locale }: { locale: Locale }) {
  const t = useLabels().consent;
  const path = usePathname();
  const [show, setShow] = useState(false);
  const [custom, setCustom] = useState(false);
  const [analytics, setAnalytics] = useState(true);

  useEffect(() => {
    if (!readConsent()) setShow(true);
    const open = () => { setAnalytics(readConsent()?.analytics ?? true); setCustom(true); setShow(true); };
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  // pageview per route (only with consent; track() checks it)
  useEffect(() => { track("pageview"); }, [path]);

  // conversion clicks: any element with data-track="whatsapp|call|download"
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-track]");
      if (!el) return;
      const kind = el.dataset.track as "whatsapp" | "call" | "download";
      if (["whatsapp", "call", "download"].includes(kind)) track(kind, el.dataset.trackDetail);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  const save = (a: boolean) => {
    const c: Consent = { analytics: a, ts: Date.now() };
    localStorage.setItem(CONSENT_KEY, JSON.stringify(c));
    setShow(false); setCustom(false);
    if (a) track("pageview");
  };

  if (!show) return null;
  return (
    <div role="dialog" aria-modal="false" aria-labelledby="cc-title" data-cookie-consent
      className="cc-bar fixed z-[39] inset-x-0 bottom-0 sm:inset-x-auto sm:start-4 sm:bottom-[calc(16px+env(safe-area-inset-bottom))] sm:w-[400px] rounded-t-[var(--radius-lg)] sm:rounded-[var(--radius-lg)] bg-raised shadow-[0_24px_60px_-24px_rgb(0_0_0/0.45)] pb-[env(safe-area-inset-bottom)] sm:pb-0">
      {/* compact card: bottom-left on desktop, a bottom sheet on phones (it leaves room for the WhatsApp button) */}
      <div className="p-4 sm:p-5 pe-20 sm:pe-5 flex flex-wrap items-center gap-x-4 gap-y-3">
        <p className="basis-full text-[14px] leading-[1.45] text-ink-2">
          <span id="cc-title" className="font-semibold text-ink">{t.title}</span>{locale === "fr" ? " : " : ": "}{t.text} <Link href={`/${locale}/cookies`} className="underline underline-offset-2">{t.more}</Link>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {custom ? (
            <button type="button" onClick={() => save(analytics)} className="btn btn-primary min-h-10">{t.save}</button>
          ) : (
            <>
              <button type="button" onClick={() => save(true)} className="btn btn-primary min-h-10">{t.accept}</button>
              <button type="button" onClick={() => save(false)} className="btn btn-ghost min-h-10">{t.refuse}</button>
              <button type="button" onClick={() => setCustom(true)} className="min-h-10 px-2 text-[14px] text-ink-2 underline underline-offset-2 hover:text-ink">{t.customise}</button>
            </>
          )}
        </div>
        {custom && (
          <div className="basis-full grid gap-3 sm:grid-cols-2 pb-1">
            <Row label={t.necessary} lead={t.necessaryLead} checked disabled />
            <Row label={t.analytics} lead={t.analyticsLead} checked={analytics} onChange={setAnalytics} />
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, lead, checked, disabled, onChange }: { label: string; lead: string; checked: boolean; disabled?: boolean; onChange?: (v: boolean) => void }) {
  return (
    <label className={cn("flex items-start gap-3", disabled ? "opacity-70" : "cursor-pointer")}>
      <span className="flex-1"><span className="block text-[17px] font-semibold">{label}</span><span className="block text-[14px] text-ink-2">{lead}</span></span>
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange?.(e.target.checked)} />
      {/* toggle: knob slides, track tints; ease-in-out (on-screen move) */}
      <span aria-hidden className="mt-1 relative h-7 w-12 shrink-0 rounded-full bg-line transition-colors duration-200 peer-checked:bg-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-break peer-focus-visible:outline-offset-2
        after:absolute after:top-1 after:start-1 after:size-5 after:rounded-full after:bg-bg after:transition-transform after:duration-200 after:ease-[var(--ease-in-out)] peer-checked:after:translate-x-5 rtl:peer-checked:after:-translate-x-5" />
    </label>
  );
}

/** Re-open the banner from anywhere (e.g. the cookies page). */
export function ConsentSettingsButton({ label }: { label: string }) {
  return <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))} className="btn btn-ghost">{label}</button>;
}
