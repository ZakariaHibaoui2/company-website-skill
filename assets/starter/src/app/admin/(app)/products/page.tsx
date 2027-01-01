import { listItems } from "@/lib/db/content";
import { SCHEMAS } from "@/lib/db/content-schema";
import { ContentList } from "@/components/admin/content-list";

export const metadata = { title: SCHEMAS.products.label };

export default function Page() {
  return <ContentList type="products" rows={JSON.parse(JSON.stringify(listItems("products")))} />;
}
