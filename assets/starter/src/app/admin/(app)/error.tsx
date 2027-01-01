"use client";
import { ServerCrash } from "lucide-react";
import { Notice, TopBar } from "@/components/admin/topbar";
import { _ } from "@/site/text/staff";

export default function AdminError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <>
      <TopBar title={_("Erreur")} />
      <div className="p-4 md:p-6 max-w-[760px]">
        <Notice icon={ServerCrash} title={_("Cette page n'a pas pu s'afficher")} text={_("Les données ne sont pas perdues. Réessayez ; si le problème continue, prévenez la personne qui gère le site.")}>
          <button type="button" className="btn btn-primary" onClick={() => retry()}>{_("Réessayer")}</button>
        </Notice>
      </div>
    </>
  );
}
