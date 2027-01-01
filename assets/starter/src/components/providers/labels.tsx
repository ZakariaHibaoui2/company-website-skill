"use client";
import { createContext, useContext, type ReactNode } from "react";
import type { Dict } from "@/i18n";
import type { Locale } from "@/i18n/config";

/* The few words that deep client components need, in the language of the page only (the other languages are never downloaded). */
type Labels = {
  locale: Locale; film: Dict["ui"]["film"]; consent: Dict["pages"]["consent"];
  notFound: Dict["pages"]["notFound"] & { search: string; placeholder: string; quote: string; links: { label: string; href: string }[] };
};
const Ctx = createContext<Labels | null>(null);
export const LabelsProvider = ({ value, children }: { value: Labels; children: ReactNode }) => <Ctx value={value}>{children}</Ctx>;
export function useLabels() {
  const v = useContext(Ctx);
  if (!v) throw new Error("LabelsProvider is missing");
  return v;
}
