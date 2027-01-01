import { loc } from "@/lib/content/page";
import { routeMeta, breadcrumbLd } from "@/lib/content/seo";
import { LEGAL } from "@/site/legal";
import { t } from "@/i18n/config";
import { LegalPage } from "@/components/pages/legal-page";
import { JsonLd } from "@/components/pages/json-ld";

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">) {
  const { l } = await loc(params);
  return routeMeta(l, "/privacy");
}

export default async function Page({ params }: PageProps<"/[locale]/privacy">) {
  const { l, p } = await loc(params);
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: p.common.home, path: `/${l}` }, { name: t(LEGAL.privacy.title, l), path: `/${l}/privacy` }])} />
      <LegalPage doc="privacy" l={l} p={p} />
    </>
  );
}
