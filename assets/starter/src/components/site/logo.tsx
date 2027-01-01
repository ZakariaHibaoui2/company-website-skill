/*
  The company's real logo, in two files (src/site/brand.ts): one for light grounds, one for dark grounds.
  Ask for the vector file. If only a small picture exists, enlarge it with an upscaler and keep its exact shapes; never redraw it.
*/
import { brand } from "@/site/brand";

export function Logo({ className = "" }: { className?: string }) {
  const { src, white, width, height } = brand.logo;
  return (
    <span className={`site-logo relative inline-block min-w-0 leading-none select-none ${className}`} dir="ltr">
      {/* the height follows the font size of the parent: text-[22px] gives a logo about 38px tall. A very wide one shrinks on small phones */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={brand.name} width={width} height={height} decoding="async" fetchPriority="high" className="site-logo-light block h-[1.72em] w-auto max-w-full object-contain" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={white} alt="" aria-hidden="true" width={width} height={height} decoding="async" className="site-logo-dark absolute inset-0 h-[1.72em] w-auto max-w-full object-contain opacity-0" />
    </span>
  );
}
