import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireStaff, sameOrigin } from "@/lib/auth/session";
import { isContentType } from "@/lib/db/content-schema";
import { saveItem, deleteItem } from "@/lib/db/content";

export const runtime = "nodejs";

// Public pages are dynamic; revalidatePath also clears any cached segment so edits show at once.
export async function PUT(req: Request, ctx: RouteContext<"/api/admin/content/[type]/[id]">) {
  const s = await requireStaff();
  if (s instanceof Response) return s;
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: "origin" }, { status: 403 });
  const { type, id } = await ctx.params;
  if (!isContentType(type)) return NextResponse.json({ ok: false, error: "type" }, { status: 404 });
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ ok: false, error: "body" }, { status: 400 });
  const r = saveItem(type, Number(id), body);
  if (!r.ok) return NextResponse.json(r, { status: r.conflict ? 409 : 400 });
  revalidatePath("/[locale]", "layout");
  return NextResponse.json(r);
}

export async function DELETE(req: Request, ctx: RouteContext<"/api/admin/content/[type]/[id]">) {
  const s = await requireStaff();
  if (s instanceof Response) return s;
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: "origin" }, { status: 403 });
  const { type, id } = await ctx.params;
  if (!isContentType(type)) return NextResponse.json({ ok: false, error: "type" }, { status: 404 });
  const ok = deleteItem(type, Number(id));
  revalidatePath("/[locale]", "layout");
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}
