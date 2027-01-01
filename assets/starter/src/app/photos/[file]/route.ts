import fs from "node:fs";
import { inData } from "@/lib/data-dir";

export const runtime = "nodejs";

/*
  Photos added in the staff area. The files of public/photos are served by Next itself, but only those that were there when the server
  started: a photo uploaded later would stay invisible until the next restart. This route answers for the uploaded ones.
*/
export async function GET(_req: Request, ctx: RouteContext<"/photos/[file]">) {
  const { file } = await ctx.params;
  if (!/^upload--[0-9a-f]{8}(-800)?\.webp$/.test(file)) return new Response("not found", { status: 404 });
  try {
    return new Response(new Uint8Array(await fs.promises.readFile(inData("photos", file))), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch {
    return new Response("not found", { status: 404 });
  }
}
