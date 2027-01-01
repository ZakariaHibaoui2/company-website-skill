import { ContentForm } from "@/components/admin/content-form";
import { photoLibrary } from "@/lib/db/photo-library";
import { _ } from "@/site/text/staff";

export const metadata = { title: _("Nouveau") };

export default function Page() {
  return <ContentForm type="projects" id={null} initial={null} photos={photoLibrary()} />;
}
