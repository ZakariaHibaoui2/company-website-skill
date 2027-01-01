import { loc } from "@/lib/content/page";
import { routeMeta, trail } from "@/lib/content/seo";
import { figureText, listProjects } from "@/lib/content/data";
import { cover } from "@/lib/content/photos";
import { BANDS } from "@/site/media";
import { Close, PageHead } from "@/components/pages/blocks";
import { Reveal } from "@/components/pages/reveal";
import { ProjectCard } from "@/components/sections/cards";
import { JsonLd } from "@/components/pages/json-ld";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[locale]/projects">) {
  const { l } = await loc(params, "projects");
  return routeMeta(l, "/projects");
}

export default async function ProjectsPage({ params }: PageProps<"/[locale]/projects">) {
  const { l, p, d } = await loc(params, "projects");
  const projects = listProjects(l);
  return (
    <>
      <JsonLd data={trail(l, p.common.home, [p.projects.title, "/projects"])} />
      <PageHead title={p.projects.title} lead={p.projects.lead} film={BANDS.projects} />
      <section className="container-x pt-10 md:pt-14" data-projects-hero>
        {projects.length ? (
          <Reveal kind="rise" as="ul" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-2.5">
            {projects.map((x) => (
              <li key={x.slug}><ProjectCard href={`/${l}/projects/${x.slug}`} title={x.title} meta={[x.city, figureText(x.figure, l)].filter(Boolean).join(" · ")} src={cover(x.photos)?.src ?? null} more={d.ui.viewProject} /></li>
            ))}
          </Reveal>
        ) : <p className="py-16 text-center text-ink-2">{p.projects.empty}</p>}
      </section>
      <Close locale={l} title={p.common.closeTitle} lead={p.common.closeLead} quoteLabel={p.common.quote} />
    </>
  );
}
