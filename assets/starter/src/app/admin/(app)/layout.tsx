import { redirect } from "next/navigation";
import { getStaff } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { AdminShell } from "@/components/admin/shell";
import type { LastChange } from "@/components/admin/types";

// Every page in this group requires a signed-in staff member (checked on the server, per request).
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const me = await getStaff();
  if (!me) redirect("/admin/login");
  // Who last changed each request. The live stream keeps this up to date afterwards.
  const last = db().prepare(`SELECT e.lead_id AS id, e.actor, e.ts FROM lead_events e
    JOIN (SELECT lead_id, MAX(id) AS m FROM lead_events WHERE actor <> 'site' GROUP BY lead_id) x ON x.m = e.id`).all() as LastChange[];
  return <AdminShell me={{ name: me.name, role: me.role }} lastChanges={last.map((l) => ({ ...l }))}>{children}</AdminShell>;
}
