"use client";
/* Consent-gated analytics. Nothing is sent before the visitor accepts "analytics" in the cookie banner. */
export const CONSENT_KEY = "site-consent";
export type Consent = { analytics: boolean; ts: number };

export function readConsent(): Consent | null {
  try { const v = localStorage.getItem(CONSENT_KEY); return v ? (JSON.parse(v) as Consent) : null; } catch { return null; }
}

export function track(kind: "pageview" | "whatsapp" | "call" | "form_submit" | "download", detail?: string) {
  if (typeof window === "undefined" || !readConsent()?.analytics) return;
  const body = JSON.stringify({ kind, path: location.pathname, detail: detail ?? null });
  try {
    if (navigator.sendBeacon) navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
    else fetch("/api/track", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true });
  } catch { /* analytics must never break the page */ }
}
