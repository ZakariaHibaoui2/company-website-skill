import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireStaff, sameOrigin } from "@/lib/auth/session";
import { isContentType } from "@/lib/db/content-schema";
import { saveItem } from "@/lib/db/content";

export const runtime = "nodejs";

export async function POST(req: Request, ctx: RouteContext<"/api/admin/content/[type]">) {
  const s = await requireStaff();
  if (s instanceof Response) return s;
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: "origin" }, { status: 403 });
  const { type } = await ctx.params;
  if (!isContentType(type)) return NextResponse.json({ ok: false, error: "type" }, { status: 404 });
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ ok: false, error: "body" }, { status: 400 });
  const r = saveItem(type, null, body);
  if (!r.ok) return NextResponse.json(r, { status: 400 });
  revalidatePath("/[locale]", "layout");
  return NextResponse.json(r);
}
