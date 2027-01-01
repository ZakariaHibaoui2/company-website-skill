import Image from "next/image";
import { brand } from "@/site/brand";

/** A product without a photo shows the logo, faded: honest, and never a picture of something else. */
export const NoPhoto = () => (
  <span className="absolute inset-0 grid place-items-center bg-surface">
    <Image src={brand.logo.src} alt="" width={brand.logo.width} height={brand.logo.height} className="h-auto w-1/2 opacity-25 grayscale" />
  </span>
);
