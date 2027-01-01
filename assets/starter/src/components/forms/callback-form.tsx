"use client";
import { useRef } from "react";
import type { Locale } from "@/i18n/config";
import { useLeadForm, type FormsDict, type Rules, Field, Hidden, Choice, SubmitButton, RequestError, Success } from "./core";

const rules = { name: ["required"], phone: ["required", "phone"] } as const;

/**
 * "We call you back": name, phone, preferred time. Usage: <CallbackForm locale={l} t={d.forms} />
 * Optional `productSlug` attaches the model being viewed.
 */
export function CallbackForm({ locale, t, productSlug, className }: { locale: Locale; t: FormsDict; productSlug?: string; className?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const f = useLeadForm({ formRef, kind: "callback", locale, t, rules: rules as unknown as Rules });
  if (f.status === "success")
    return (
      <div className={className}>
        <Success compact t={t} title={t.success.callbackTitle} lead={t.success.callbackLead} id={f.result?.id}
          recap={[[t.name, f.result?.data.name ?? ""], [t.phone, f.result?.data.phone ?? ""]]} onAgain={f.reset} />
      </div>
    );
  return (
    <form ref={formRef} noValidate onBlur={f.onBlur} onInput={f.onInput} data-callback-form
      onSubmit={(e) => { e.preventDefault(); f.send(); }} className={className}>
      <Hidden startedAt={f.startedAt} />
      {productSlug && <input type="hidden" name="product_slug" value={productSlug} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t.name} name="name" autoComplete="name" error={f.errors.name} required />
        <Field label={t.phone} name="phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" error={f.errors.phone} required />
      </div>
      <div className="mt-4">
        <Choice name="deadline" label={t.preferredTime} defaultValue="any"
          options={[{ value: "morning", label: t.times.morning }, { value: "afternoon", label: t.times.afternoon }, { value: "any", label: t.times.any }]} />
      </div>
      <div className="mt-5 grid gap-3">
        <RequestError error={f.reqError} t={t} onRetry={() => f.send()} />
        <div className="flex flex-wrap items-center gap-4">
          <SubmitButton busy={f.status === "submitting"} label={t.submit.callback} sending={t.sending} />
          <p className="text-[14px] text-ink-3 max-w-[36ch]">{t.privacy}</p>
        </div>
      </div>
    </form>
  );
}
