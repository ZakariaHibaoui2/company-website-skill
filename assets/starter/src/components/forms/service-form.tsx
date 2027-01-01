"use client";
import type { Locale } from "@/i18n/config";
import { useLeadForm, type FormsDict, type Rules, Field, TextArea, Hidden, SubmitButton, RequestError, Success } from "./core";
import { FileDrop } from "./file-drop";
import { useState, useRef } from "react";

const rules: Rules = { name: ["required"], phone: ["required", "phone"], city: ["required"], message: ["required"], email: ["email"] };

/** Service request. kind = "support" for faults and parts, "quote" for the other services. */
export function ServiceForm({ locale, t, kind = "support", service }: { locale: Locale; t: FormsDict; kind?: "support" | "quote"; service?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const f = useLeadForm({ formRef, kind, locale, t, rules });
  const [file, setFile] = useState<File | null>(null);
  if (f.status === "success")
    return <Success t={t} title={kind === "support" ? t.success.supportTitle : t.success.quoteTitle} lead={kind === "support" ? t.success.supportLead : t.success.quoteLead}
      id={f.result?.id} recap={[[t.name, f.result?.data.name ?? ""], [t.phone, f.result?.data.phone ?? ""], [t.city, f.result?.data.city ?? ""]]} onAgain={() => { setFile(null); f.reset(); }} />;
  return (
    <form ref={formRef} noValidate onBlur={f.onBlur} onInput={f.onInput} onSubmit={(e) => { e.preventDefault(); f.send({ attachment: file }); }} className="grid gap-4" data-service-form>
      <Hidden startedAt={f.startedAt} />
      {service && <input type="hidden" name="usage" value={service} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t.name} name="name" autoComplete="name" error={f.errors.name} required />
        <Field label={t.phone} name="phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" error={f.errors.phone} required />
        <Field label={t.city} name="city" autoComplete="address-level2" error={f.errors.city} required />
        <Field label={t.email} name="email" type="email" inputMode="email" autoComplete="email" dir="ltr" error={f.errors.email} optional={t.optional} />
      </div>
      <TextArea label={t.message} name="message" rows={4} hint={t.messageHint} error={f.errors.message} required />
      <FileDrop t={t} file={file} onFile={setFile} />
      <RequestError error={f.reqError} t={t} onRetry={() => f.send({ attachment: file })} />
      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton busy={f.status === "submitting"} label={kind === "support" ? t.submit.support : t.submit.quote} sending={t.sending} />
        <p className="text-[14px] text-ink-3">{t.privacy}</p>
      </div>
    </form>
  );
}
