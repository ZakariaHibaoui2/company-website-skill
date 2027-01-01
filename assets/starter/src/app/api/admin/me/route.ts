import { getStaff } from "@/lib/auth/session";
export const dynamic = "force-dynamic";
export async function GET() {
  const s = await getStaff();
  return s ? Response.json({ ok: true, staff: s }) : Response.json({ ok: false }, { status: 401 });
}
