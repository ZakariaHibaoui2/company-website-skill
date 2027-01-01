"use client";
import { useRef } from "react";
import type { Locale } from "@/i18n/config";
import { useLeadForm, type FormsDict, type Rules, Field, TextArea, Hidden, SubmitButton, RequestError, Success } from "./core";

const rules: Rules = { name: ["required"], email: ["required", "email"], phone: ["phone"], message: ["required"] };

export function ContactForm({ locale, t }: { locale: Locale; t: FormsDict }) {
  const formRef = useRef<HTMLFormElement>(null);
  const f = useLeadForm({ formRef, kind: "contact", locale, t, rules });
  if (f.status === "success")
    return <Success t={t} title={t.success.contactTitle} lead={t.success.contactLead} id={f.result?.id}
      recap={[[t.name, f.result?.data.name ?? ""], [t.email, f.result?.data.email ?? ""]]} onAgain={f.reset} />;
  return (
    <form ref={formRef} noValidate onBlur={f.onBlur} onInput={f.onInput} onSubmit={(e) => { e.preventDefault(); f.send(); }} className="grid gap-4" data-contact-form>
      <Hidden startedAt={f.startedAt} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t.name} name="name" autoComplete="name" error={f.errors.name} required />
        <Field label={t.company} name="company" autoComplete="organization" optional={t.optional} />
        <Field label={t.email} name="email" type="email" inputMode="email" autoComplete="email" dir="ltr" error={f.errors.email} required />
        <Field label={t.phone} name="phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" error={f.errors.phone} optional={t.optional} />
      </div>
      <TextArea label={t.message} name="message" rows={5} error={f.errors.message} required />
      <RequestError error={f.reqError} t={t} onRetry={() => f.send()} />
      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton busy={f.status === "submitting"} label={t.submit.contact} sending={t.sending} />
        <p className="text-[14px] text-ink-3">{t.privacy}</p>
      </div>
    </form>
  );
}
