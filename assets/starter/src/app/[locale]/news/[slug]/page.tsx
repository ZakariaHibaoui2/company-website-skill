import { notFound } from "next/navigation";
import Image from "next/image";
import "@/components/pages/pages.css";
import { loc } from "@/lib/content/page";
import { contentMeta, trail, articleLd } from "@/lib/content/seo";
import { getPost, listPosts } from "@/lib/content/data";
import { photo, photoAlt } from "@/lib/content/photos";
import { fmtDate, fill } from "@/lib/content/format";
import { markdown } from "@/lib/content/markdown";
import { Close, ArrowLink, SampleNotice } from "@/components/pages/blocks";
import { JsonLd } from "@/components/pages/json-ld";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[locale]/news/[slug]">) {
  const { l } = await loc(params, "news");
  const { slug } = await params;
  const post = getPost(slug, l);
  return post ? contentMeta(l, `/news/${slug}`, post.title, post.excerpt) : {};
}

export default async function PostPage({ params }: PageProps<"/[locale]/news/[slug]">) {
  const { l, p } = await loc(params, "news");
  const { slug } = await params;
  const post = getPost(slug, l);
  if (!post) notFound();
  const ph = photo(post.cover);
  const { html } = markdown(post.body);
  const next = listPosts(l).filter((x) => x.slug !== slug).slice(0, 2);
  return (
    <>
      <JsonLd data={[
        trail(l, p.common.home, [p.news.title, "/news"], [post.title, `/news/${slug}`]),
        articleLd({ l, path: `/news/${slug}`, title: post.title, text: post.excerpt, image: ph?.src, published: post.date, modified: post.updated_at }),
      ]} />
      <article data-article>
        <header className="container-x pt-10 md:pt-16 max-w-[980px]">
          <p className="text-[14px] text-ink-3">{p.news.categories[post.category as keyof typeof p.news.categories]} · <time dateTime={post.date} className="num">{fill(p.news.published, { date: fmtDate(post.date, l) })}</time></p>
          <h1 className="mt-4 font-display font-[700] leading-[1.1] text-[clamp(34px,4.4vw,56px)]">{post.title}</h1>
          <p className="mt-6 text-[21px] text-ink-2 max-w-[56ch] leading-[1.5]">{post.excerpt}</p>
          {post.sample && <div className="mt-4"><SampleNotice>{p.common.sampleNotice}</SampleNotice></div>}
        </header>
        {ph && (
          <div className="container-x mt-10">
            <div className="relative aspect-[21/9] overflow-hidden rounded-[var(--radius-lg)] bg-surface">
              <Image quality={90} src={ph.src} alt={photoAlt(ph.name, l)} fill priority sizes="100vw" className="object-cover" />
            </div>
          </div>
        )}
        <div className="container-x mt-12 flex justify-center">
          <div className="prose-site w-full" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </article>
      <section className="container-x mt-16 md:mt-24 max-w-[980px]">
        {next.length > 0 && <>
          <h2 className="text-[17px] font-semibold text-ink-2">{p.news.next}</h2>
          <ul className="mt-3 mb-6 grid gap-1">{next.map((n) => <li key={n.slug}><ArrowLink href={`/${l}/news/${n.slug}`}>{n.title}</ArrowLink></li>)}</ul>
        </>}
        <ArrowLink href={`/${l}/news`}>{p.news.back}</ArrowLink>
      </section>
      <Close locale={l} title={p.common.closeTitle} lead={p.common.closeLead} quoteLabel={p.common.quote} />
    </>
  );
}
