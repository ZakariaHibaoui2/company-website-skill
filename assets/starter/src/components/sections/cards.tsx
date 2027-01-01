import Link from "next/link";
import Image from "next/image";

// wider than the card on purpose: the pictures are cropped to fill, so they need spare pixels to stay sharp
const SIZES = "(min-width:1024px) 640px, (min-width:640px) 75vw, 140vw";

/* Project card: picture, light grey foot, title, small button. */
export function ProjectCard({ href, title, meta, src, more }: { href: string; title: string; meta?: string; src: string | null; more: string }) {
  return (
    <Link href={href} className="group co-card flex h-full flex-col bg-white">
      <span className="relative block aspect-[426/261] overflow-hidden bg-line">
        {src && <Image src={src} alt="" fill quality={90} sizes={SIZES} className="co-zoom object-cover" />}
      </span>
      <span className="flex flex-1 flex-col items-start px-[30px] pt-[30px] pb-[30px]">
        <span className="font-sans text-[15px] leading-[1.2] tracking-[0.2px] text-ink">{title}</span>
        {meta && <span className="mt-1 text-[14px] text-ink-2">{meta}</span>}
        <span className="co-btn-s mt-[10px]">{more}</span>
      </span>
    </Link>
  );
}

/* Article card: picture, light grey foot, title, quiet text link. */
export function PostCard({ href, title, meta, src, more }: { href: string; title: string; meta?: string; src: string | null; more: string }) {
  return (
    <Link href={href} className="group co-card flex h-full flex-col bg-white">
      <span className="relative block aspect-[413/273] overflow-hidden bg-line">
        {src && <Image src={src} alt="" fill quality={90} sizes={SIZES} className="co-zoom object-cover" />}
      </span>
      <span className="flex flex-1 flex-col px-[10px] pt-[30px] pb-[18px]">
        <span className="font-sans text-[18px] leading-[1.2] text-ink">{title}</span>
        {meta && <span className="mt-1.5 text-[13px] text-ink-2">{meta}</span>}
        <span className="mt-2 text-[13px] font-[700] text-ink-3 transition-colors duration-200 group-hover:text-blue">{more} »</span>
      </span>
    </Link>
  );
}

export const SectionHeading = ({ children, id, className = "" }: { children: React.ReactNode; id?: string; className?: string }) => (
  <h2 id={id} data-reveal className={`text-center text-[clamp(28px,2.5vw,40px)] font-[600] leading-[1.4] text-ink ${className}`}>{children}</h2>
);
