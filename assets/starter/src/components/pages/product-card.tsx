import Link from "next/link";
import Image from "next/image";
import { ViewTransition, type ReactNode } from "react";
import type { Photo } from "@/lib/content/photos";
import { NoPhoto } from "./no-photo";

/** values: what the filters of the catalogue compare, one value per filter key. */
export type CardProduct = { slug: string; name: string; title: string; figure: string | null; photo: Photo | null; sample: boolean; values: Record<string, string> };

/**
 * Product tile: white card with a soft shadow, picture, centred name, key figure, one small button.
 * The image and the name carry view-transition names so they morph into the product page.
 */
export function ProductCard({ p, href, details, action, priority, sizes = "(min-width:1280px) 420px, (min-width:1024px) 42vw, (min-width:480px) 64vw, 130vw" }: {
  p: CardProduct; href: string; details: string; action?: ReactNode; priority?: boolean; sizes?: string;
}) {
  return (
    <article className="co-card group flex h-full flex-col p-2.5 text-center" data-product-card={p.slug}>
      <Link href={href} className="flex flex-1 flex-col items-center">
        <ViewTransition name={`product-img-${p.slug}`} share="morph" default="none">
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface">
            {p.photo ? (
              <Image quality={90} src={p.photo.src} alt={p.title} fill sizes={sizes} priority={priority} className="co-zoom object-cover" />
            ) : (
              <NoPhoto />
            )}
          </div>
        </ViewTransition>
        <ViewTransition name={`product-name-${p.slug}`} share="morph" default="none">
          <h3 className="num mt-5 px-2 text-[17px] font-[500] leading-[1.35]"><bdi>{p.name}</bdi></h3>
        </ViewTransition>
        <p className="mt-1 line-clamp-2 px-3 text-[14px] leading-[1.45] text-ink-2">{p.title}</p>
        {p.figure && <p className="num mt-1.5 text-[14px] font-[600] text-blue"><bdi>{p.figure}</bdi></p>}
        <span className="mt-auto pt-4 pb-1"><span className="co-btn-s">{details}</span></span>
      </Link>
      {action}
    </article>
  );
}
