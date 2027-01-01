"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useState } from "react";
import { Menu } from "@base-ui/react/menu";
import { Dialog } from "@base-ui/react/dialog";
import { Toaster } from "sonner";
import { Inbox, Package, HardHat, Newspaper, ChartNoAxesColumn, LogOut, ChevronsUpDown, ExternalLink, PanelLeft, X } from "lucide-react";
import { Logo } from "@/components/site/logo";
import { brand, features } from "@/site/brand";
import { LiveProvider, useLive } from "./live-store";
import { Avatar } from "./avatars";
import { shortName, type LastChange } from "./types";
import { _ } from "@/site/text/staff";

const NAV = [
  { title: null, items: [{ href: "/admin", label: _("Demandes"), icon: Inbox }] },
  { title: _("Contenu du site"), items: [
    { href: "/admin/products", label: _("Produits"), icon: Package, on: features.products },
    { href: "/admin/projects", label: _("Réalisations"), icon: HardHat, on: features.projects },
    { href: "/admin/news", label: _("Articles"), icon: Newspaper, on: features.news },
  ].filter((x) => x.on) },
  { title: _("Suivi"), items: [{ href: "/admin/stats", label: _("Statistiques"), icon: ChartNoAxesColumn }] },
];

type Me = { name: string; role: string };
const NavCtx = createContext<() => void>(() => {});
/** Opens the navigation panel on phones and tablets. */
export const useMobileNav = () => useContext(NavCtx);

export function AdminShell({ me, lastChanges, children }: { me: Me; lastChanges: LastChange[]; children: React.ReactNode }) {
  const [nav, setNav] = useState(false);
  const path = usePathname();
  return (
    <LiveProvider lastChanges={lastChanges}>
      <NavCtx.Provider value={() => setNav(true)}>
        <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:z-[90] focus:top-2 focus:start-2 focus:bg-white focus:px-4 focus:py-3 focus:shadow-lg">{_("Aller au contenu")}</a>
        <div className="adm-shell">
          <aside className="adm-nav on-dark hidden lg:flex flex-col sticky top-0 h-dvh bg-navy text-white z-30" data-admin-sidebar>
            <NavContent me={me} path={path} foldable />
          </aside>
          <main id="contenu" tabIndex={-1} className="min-w-0 flex flex-col outline-none pb-[env(safe-area-inset-bottom)]">{children}</main>
        </div>
        <Dialog.Root open={nav} onOpenChange={setNav}>
          <Dialog.Portal>
            <Dialog.Backdrop className="scrim" />
            <Dialog.Popup className="sheet sheet-start adm-nav on-dark w-[min(300px,86vw)] bg-navy text-white" data-mobile-nav>
              <Dialog.Title className="sr-only">{_("Menu")}</Dialog.Title>
              <Dialog.Close aria-label={_("Fermer le menu")} className="absolute end-2 top-3 grid place-items-center size-11 rounded-md text-on-navy hover:bg-navy-2 hover:text-white"><X size={20} strokeWidth={1.75} /></Dialog.Close>
              <NavContent me={me} path={path} onNavigate={() => setNav(false)} />
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      </NavCtx.Provider>
      <Toaster position="bottom-right" closeButton
        toastOptions={{ classNames: {
          toast: "!bg-raised !text-ink !border-line !shadow-[var(--shadow-pop)] !rounded-[4px] !font-sans !text-[14px]",
          description: "!text-ink-2", closeButton: "!bg-raised !border-line !text-ink-2",
          error: "[&_[data-icon]]:!text-danger", success: "[&_[data-icon]]:!text-ok",
        } }} />
    </LiveProvider>
  );
}

const isActive = (path: string, href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));

function toggleFold() {
  const el = document.documentElement;
  const folded = el.dataset.nav ? el.dataset.nav === "rail" : window.innerWidth < 1400;
  el.dataset.nav = folded ? "full" : "rail";
  try { localStorage.setItem("site-admin-nav", el.dataset.nav); } catch {}
}

function NavContent({ me, path, foldable, onNavigate }: { me: Me; path: string; foldable?: boolean; onNavigate?: () => void }) {
  const { leads } = useLive();
  const fresh = leads.filter((l) => l.status === "new").length;
  return (
    <>
      <div className="adm-row flex items-center h-16 px-5 shrink-0">
        <Link href="/admin" onClick={onNavigate} className="adm-nav-full text-[17px] rounded-sm" aria-label={_("{0}, demandes", brand.name)}><Logo /></Link>
        {/* folded: the start of the logo (its emblem), cropped from the same file */}
        <Link href="/admin" className="adm-nav-mark w-[34px] h-[34px] overflow-hidden rounded-sm" aria-label={_("{0}, demandes", brand.name)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={brand.logo.white} alt="" width={brand.logo.width} height={brand.logo.height} className="h-[34px] w-auto max-w-none" />
        </Link>
      </div>
      <nav aria-label={_("Back-office")} className="flex-1 min-h-0 overflow-y-auto px-3 pt-2 pb-4">
        {NAV.map((g) => (
          <div key={g.title ?? "main"} className="mt-5 first:mt-0">
            {g.title && <p className="adm-hide px-3 pb-1.5 text-[12px] text-on-navy">{g.title}</p>}
            <ul className="grid gap-0.5">
              {g.items.map(({ href, label, icon: Icon }) => {
                const active = isActive(path, href);
                return (
                  <li key={href}>
                    <Link href={href} onClick={onNavigate} aria-current={active ? "page" : undefined} title={label}
                      className={`adm-row relative flex items-center gap-3 rounded-md px-3 min-h-11 lg:min-h-10 text-[14px] transition-colors duration-150 ${active ? "bg-white text-navy font-semibold" : "text-on-navy hover:bg-navy-2 hover:text-white"}`}>
                      <Icon size={18} strokeWidth={active ? 2.1 : 1.75} className="shrink-0" aria-hidden="true" />
                      <span className="adm-lbl">{label}</span>
                      {href === "/admin" && fresh > 0 && (
                        <span className="adm-count num ms-auto grid place-items-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-break text-on-break text-[12px] font-semibold">
                          {fresh}<span className="sr-only">{" "}{_("à traiter")}</span>
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <Account me={me} foldable={foldable} />
    </>
  );
}

function Account({ me, foldable }: { me: Me; foldable?: boolean }) {
  const { online, conn } = useLive();
  const others = online.filter((o) => o.name !== me.name);
  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    // a full page load on purpose: nothing of the signed-in session stays in memory
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/admin/login");
  };
  return (
    <div className="shrink-0 px-3 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] border-t !border-navy-2" data-admin-account>
      <div aria-live="polite" className="px-3 pt-1 pb-3 adm-row text-[13px]">
        <div className="adm-row flex items-center justify-between gap-2"><p className="adm-lbl text-on-navy">{conn === "live" ? (others.length ? _("Aussi en ligne") : _("Seul en ligne")) : conn === "connecting" ? _("Connexion…") : _("Reconnexion…")}</p>
        {foldable && (
          <button type="button" onClick={toggleFold} aria-label={_("Plier ou déplier le menu")} title={_("Plier ou déplier le menu")} className="grid place-items-center size-9 -my-2 -me-2 shrink-0 rounded-md text-on-navy hover:bg-navy-2 hover:text-white">
            <PanelLeft size={17} strokeWidth={1.75} />
          </button>
        )}</div>
        {others.length > 0 && conn === "live" && (
          <ul className="mt-2 grid gap-1.5 max-h-[132px] overflow-y-auto">
            {others.map((o) => (
              <li key={o.name} className="adm-row flex items-center gap-2.5">
                <Avatar name={o.name} size={24} className="ring-1 ring-on-navy/60" />
                <span className="adm-lbl min-w-0 leading-tight">
                  <span className="block truncate">{shortName(o.name)}</span>
                  {o.leadId != null && <span className="block truncate text-[12px] text-on-navy">{_("lit la demande n° {0}", o.leadId)}</span>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex items-center">
        <Menu.Root>
          <Menu.Trigger className="adm-row flex-1 min-w-0 w-full flex items-center gap-2.5 rounded-md px-2 min-h-12 text-start hover:bg-navy-2 data-[popup-open]:bg-navy-2 transition-colors duration-150" data-account-trigger title={_("Mon compte")}>
            <Avatar name={me.name} size={32} className="ring-1 ring-on-navy/60" />
            <span className="adm-lbl min-w-0 flex-1 leading-tight">
              <span className="block truncate font-semibold text-[14px]">{me.name}</span>
              <span className="block truncate text-[12px] text-on-navy">{me.role === "admin" ? _("Administrateur") : _("Équipe")}, {conn === "live" ? _("en direct") : _("hors ligne")}</span>
            </span>
            <ChevronsUpDown size={15} strokeWidth={1.75} className="adm-hide text-on-navy shrink-0" aria-hidden="true" />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner side="top" align="start" sideOffset={6} className="z-[70] outline-none">
              <Menu.Popup className="pop min-w-[212px]">
                <Menu.Item render={<a href="/" target="_blank" rel="noreferrer" />} className="pop-item"><ExternalLink size={16} strokeWidth={1.75} />{" "}{_("Voir le site")}</Menu.Item>
                <Menu.Item onClick={logout} className="pop-item" data-logout><LogOut size={16} strokeWidth={1.75} />{" "}{_("Se déconnecter")}</Menu.Item>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      </div>
    </div>
  );
}
