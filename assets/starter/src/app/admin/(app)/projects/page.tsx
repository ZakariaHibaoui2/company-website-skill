import { listItems } from "@/lib/db/content";
import { SCHEMAS } from "@/lib/db/content-schema";
import { ContentList } from "@/components/admin/content-list";

export const metadata = { title: SCHEMAS.projects.label };

export default function Page() {
  return <ContentList type="projects" rows={JSON.parse(JSON.stringify(listItems("projects")))} />;
}
