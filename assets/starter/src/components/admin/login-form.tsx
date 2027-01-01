"use client";
import { useRef, useState } from "react";
import { CircleAlert, Eye, EyeOff } from "lucide-react";
import { Spinner } from "./spinner";
import { _ } from "@/site/text/staff";

type Errors = { email?: string; password?: string; form?: string };

export function LoginForm({ next }: { next: string }) {
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const input = (n: "email" | "password") => formRef.current?.elements.namedItem(n) as HTMLInputElement | null;

  const check = (name: "email" | "password", value: string) => {
    let msg: string | undefined;
    if (!value.trim()) msg = name === "email" ? _("Indiquez votre e-mail.") : _("Indiquez votre mot de passe.");
    else if (name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) msg = _("Cet e-mail n'a pas le bon format.");
    setErrors((e) => ({ ...e, [name]: msg, form: undefined }));
    return !msg;
  };

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    const email = String(fd.get("email") ?? ""), password = String(fd.get("password") ?? "");
    const okEmail = check("email", email), okPw = check("password", password);
    if (!okEmail || !okPw) { input(okEmail ? "password" : "email")?.focus(); return; }
    setBusy(true);
    setErrors({});
    try {
      const r = await fetch("/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password }) });
      if (r.ok) { window.location.assign(next); return; }
      setErrors({ form: r.status === 429 ? _("Trop de tentatives. Réessayez dans 15 minutes.") : r.status === 401 ? _("E-mail ou mot de passe incorrect.") : _("Connexion impossible pour le moment. Réessayez dans un instant.") });
      input("password")?.select();
    } catch {
      setErrors({ form: _("Pas de connexion réseau. Vérifiez votre réseau puis réessayez.") });
    }
    setBusy(false);
  }

  const err = (id: string, text?: string) => text && <p id={id} className="field-error"><CircleAlert size={15} strokeWidth={2} className="shrink-0 mt-0.5" aria-hidden="true" />{text}</p>;
  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-5" data-login-form>
      <div role="alert" className="empty:-mb-5">{errors.form && <p className="flex gap-2 rounded-md bg-danger-soft text-danger px-3.5 py-3 text-[14px]"><CircleAlert size={17} strokeWidth={2} className="shrink-0 mt-0.5" aria-hidden="true" />{errors.form}</p>}</div>
      <div className="field">
        <label htmlFor="email" className="field-label !text-[14px]">{_("E-mail")}</label>
        <input id="email" name="email" type="email" autoComplete="username" required className="input !min-h-12 !text-[16px]" autoFocus
          aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-err" : undefined}
          onBlur={(e) => e.target.value && check("email", e.target.value)}
          onChange={() => errors.email && setErrors((x) => ({ ...x, email: undefined }))} />
        {err("email-err", errors.email)}
      </div>
      <div className="field">
        <label htmlFor="password" className="field-label !text-[14px]">{_("Mot de passe")}</label>
        <div className="relative">
          <input id="password" name="password" type={show ? "text" : "password"} autoComplete="current-password" required className="input !min-h-12 !text-[16px] !pe-12"
            aria-invalid={!!errors.password} aria-describedby={errors.password ? "pw-err" : undefined}
            onChange={() => (errors.password || errors.form) && setErrors((x) => ({ ...x, password: undefined, form: undefined }))} />
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? _("Masquer le mot de passe") : _("Afficher le mot de passe")} aria-pressed={show}
            className="absolute end-0 inset-y-0 w-12 grid place-items-center text-ink-2 hover:text-ink">{show ? <EyeOff size={18} strokeWidth={1.75} /> : <Eye size={18} strokeWidth={1.75} />}</button>
        </div>
        {err("pw-err", errors.password)}
      </div>
      <button type="submit" disabled={busy} className="btn btn-primary w-full !min-h-[50px] !text-[17px] !font-normal [font-family:var(--font-merriweather),serif]" data-login-submit>
        {busy ? <><Spinner />{" "}{_("Connexion…")}</> : _("Se connecter")}
      </button>
    </form>
  );
}
