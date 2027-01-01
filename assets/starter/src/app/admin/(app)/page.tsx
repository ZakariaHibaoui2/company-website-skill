import { db } from "@/lib/db";
import { LeadsBoard } from "@/components/admin/leads-board";
import { _ } from "@/site/text/staff";

export const metadata = { title: _("Demandes") };

export default function AdminHome() {
  const staff = (db().prepare("SELECT name FROM staff ORDER BY name").all() as { name: string }[]).map((s) => s.name);
  return <LeadsBoard staff={staff} />;
}
