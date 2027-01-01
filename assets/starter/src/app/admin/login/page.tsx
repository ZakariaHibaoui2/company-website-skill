import Link from "next/link";
import { redirect } from "next/navigation";
import { getStaff } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { LoginForm } from "@/components/admin/login-form";
import { Logo } from "@/components/site/logo";
import { brand } from "@/site/brand";
import { _ } from "@/site/text/staff";

export const metadata = { title: _("Connexion") };

// Same opening as the public pages: white bar with the logo, title band, white card.
export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  if (await getStaff()) redirect("/admin");
  db();   // the very first visit creates the database, and with it the first account
  const sp = await searchParams;
  const next = typeof sp.next === "string" && /^\/admin(?:[/?#]|$)/.test(sp.next) ? sp.next : "/admin";
  return (
    <div className="min-h-dvh flex flex-col bg-raised" data-login>
      <header className="flex items-center justify-between gap-4 px-5 md:px-10 min-h-[72px] md:min-h-[88px]">
        <Link prefetch={false} href="/" className="flex text-[20px] md:text-[24px]" aria-label={_("{0}, retour au site", brand.name)}><Logo /></Link>
        <Link prefetch={false} href="/" className="link text-[14px] py-3">{_("Retour au site")}</Link>
      </header>
      <main className="flex-1 flex flex-col">
        <div className="adm-band text-white text-center px-5 pt-9 pb-[92px] md:pt-12 md:pb-[112px]">
          <h1 className="text-[28px] md:text-[40px] font-semibold">{_("Espace équipe")}</h1>
          <p className="mt-2 text-[15px] md:text-[16px]">{_("Demandes des clients, catalogue et contenus du site")}</p>
        </div>
        <div className="card w-[min(420px,calc(100vw-32px))] mx-auto -mt-[60px] mb-12 p-6 md:p-8">
          <LoginForm next={next} />
          <p className="mt-5 text-[13px] text-ink-2 text-center">{_("Accès réservé à l'équipe.")}</p>
        </div>
      </main>
    </div>
  );
}
