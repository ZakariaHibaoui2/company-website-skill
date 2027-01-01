"use client";
import { useId, useRef } from "react";
import type { Locale } from "@/i18n/config";
import { useLeadForm, type FormsDict, type Rules, Hidden, SubmitButton, RequestError, FieldError } from "./core";
import { Check } from "lucide-react";

const rules: Rules = { email: ["required", "email"] };

/** One-field newsletter signup. Usage: <NewsletterForm locale={l} t={d.forms} /> */
export function NewsletterForm({ locale, t, className }: { locale: Locale; t: FormsDict; className?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const f = useLeadForm({ formRef, kind: "newsletter", locale, t, rules });
  const id = useId();
  if (f.status === "success")
    return (
      <p role="status" className={`pop-in flex items-center gap-2 font-semibold ${className ?? ""}`}>
        <Check className="size-5 text-ok" strokeWidth={1.75} aria-hidden />{t.success.newsletterTitle}. <span className="font-normal text-ink-2">{t.success.newsletterLead}</span>
      </p>
    );
  return (
    <form ref={formRef} noValidate onBlur={f.onBlur} onInput={f.onInput} onSubmit={(e) => { e.preventDefault(); f.send(); }} className={className} data-newsletter-form>
      <Hidden startedAt={f.startedAt} />
      <label htmlFor={id} className="block text-[14px] font-semibold mb-1.5">{t.newsletterLabel}</label>
      <div className="flex flex-wrap gap-2">
        <input id={id} name="email" type="email" inputMode="email" autoComplete="email" dir="ltr" className="input flex-1 min-w-[220px]" aria-invalid={!!f.errors.email || undefined} />
        <SubmitButton busy={f.status === "submitting"} label={t.submit.newsletter} sending={t.sending} className="min-w-[140px]" />
      </div>
      <div className="mt-1.5"><FieldError id={`${id}-e`} error={f.errors.email} /></div>
      <p className="mt-2 text-[14px] text-ink-3">{t.newsletterLead}</p>
      <div className="mt-2"><RequestError error={f.reqError} t={t} onRetry={() => f.send()} /></div>
    </form>
  );
}
