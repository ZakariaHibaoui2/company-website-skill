import Image from "next/image";
import type { MenuItem } from "./nav-links";

/** Small picture of a menu line. The box is always there, so nothing moves when the photo arrives. */
export function ProductThumb({ item, load = true }: { item: MenuItem; load?: boolean }) {
  return (
    <span className="relative block h-[54px] w-[72px] shrink-0 overflow-hidden bg-surface">
      {load && item.photo && <Image src={item.photo} alt="" fill sizes="144px" className="object-cover" />}
    </span>
  );
}
