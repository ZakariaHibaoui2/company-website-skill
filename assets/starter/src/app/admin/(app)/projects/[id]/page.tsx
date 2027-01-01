import { notFound } from "next/navigation";
import { readItem } from "@/lib/db/content";
import { ContentForm } from "@/components/admin/content-form";
import { photoLibrary } from "@/lib/db/photo-library";
import { _ } from "@/site/text/staff";

export const metadata = { title: _("Modifier") };

export default async function Page({ params }: PageProps<"/admin/projects/[id]">) {
  const id = Number((await params).id);
  const item = Number.isInteger(id) ? readItem("projects", id) : null;
  if (!item) notFound();
  return <ContentForm type="projects" id={id} initial={JSON.parse(JSON.stringify(item))} photos={photoLibrary()} />;
}
