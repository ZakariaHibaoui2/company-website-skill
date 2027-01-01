"use client";

import { useEffect, useRef, useState } from "react";
import NumberFlow, { type Format } from "@number-flow/react";
import { useInView, useReducedMotion } from "motion/react";

/**
 * RollingNumber — digits roll one by one to the new value. Tabular, no layout jump.
 * Built on @number-flow/react (accessible: the real number is exposed, the digit wheels are aria-hidden).
 *
 * @prop value     the number to show
 * @prop from      starting value for the count-up when it scrolls into view (default 0); set null to skip the count-up
 * @prop locale    "fr" | "en" | "ar" → number formatting (ar uses Western digits, as the site does)
 * @prop format    Intl.NumberFormat options (e.g. { maximumFractionDigits: 0 })
 * @prop suffix    text after the number (e.g. " m²")
 */
export function RollingNumber({ value, from = 0, locale = "fr", format, suffix, prefix, className }:
  { value: number; from?: number | null; locale?: string; format?: Format; suffix?: string; prefix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "-15% 0px -15% 0px" });
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(from === null ? value : from);
  useEffect(() => { if (seen || from === null) setShown(value); }, [seen, value, from]);
  const loc = locale === "ar" ? "ar-MA-u-nu-latn" : locale === "en" ? "en-GB" : "fr-FR";
  // the digit reels are drawn for the eye only; assistive tech and text tools read the real value once
  const real = `${prefix ?? ""}${new Intl.NumberFormat(loc, format).format(value)}${suffix ?? ""}`;
  return (
    <span ref={ref} className={`tabular-nums ${className ?? ""}`}>
      <span className="sr-only">{real}</span>
      <NumberFlow aria-hidden="true" value={shown} locales={loc} format={format} suffix={suffix} prefix={prefix} animated={!reduced}
        transformTiming={{ duration: 900, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }} spinTiming={{ duration: 900, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }} willChange />
    </span>
  );
}
