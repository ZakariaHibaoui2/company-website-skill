"use client";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { Notice, TopBar } from "@/components/admin/topbar";
import { _ } from "@/site/text/staff";

export default function AdminNotFound() {
  return (
    <>
      <TopBar title={_("Introuvable")} />
      <div className="p-4 md:p-6 max-w-[760px]">
        <Notice icon={SearchX} title={_("Cet élément n'existe plus")} text={_("Il a peut-être été supprimé par un collègue.")}>
          <Link href="/admin" className="btn btn-primary">{_("Retour aux demandes")}</Link>
        </Notice>
      </div>
    </>
  );
}
