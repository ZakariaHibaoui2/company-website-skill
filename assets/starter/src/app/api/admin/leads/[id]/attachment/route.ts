import fs from "node:fs";
import path from "node:path";
import { getLead } from "@/lib/db/leads";
import { requireStaff } from "@/lib/auth/session";
import { inData } from "@/lib/data-dir";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TYPES: Record<string, string> = {
  ".pdf": "application/pdf", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp",
  ".doc": "application/msword", ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

// Attachments live outside public/ (data/uploads) and are only served to signed-in staff.
export async function GET(_req: Request, ctx: RouteContext<"/api/admin/leads/[id]/attachment">) {
  const s = await requireStaff();
  if (s instanceof Response) return s;
  const lead = getLead(Number((await ctx.params).id));
  if (!lead?.attachment) return new Response("not found", { status: 404 });
  const name = path.basename(lead.attachment);
  const file = inData("uploads", name);
  if (!fs.existsSync(file)) return new Response("not found", { status: 404 });
  const ext = path.extname(name).toLowerCase();
  const display = name.replace(/^[0-9a-f-]{36}-/, "");
  return new Response(fs.readFileSync(file), {
    headers: {
      "Content-Type": TYPES[ext] ?? "application/octet-stream",
      "Content-Disposition": `attachment; filename="${display.replace(/"/g, "")}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
