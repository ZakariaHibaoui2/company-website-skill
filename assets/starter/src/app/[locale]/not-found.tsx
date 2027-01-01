"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import "@/components/pages/pages.css";
import { useLabels } from "@/components/providers/labels";
import { PageBand } from "@/components/sections/band";

/** Useful 404: says the page isn't here, offers search, the main entries and the quote. */
export default function NotFound() {
  const { locale: l, notFound: w } = useLabels();
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <div data-not-found>
      <PageBand title={w.title} lead={w.lead} />
      <section className="container-x grid justify-items-center gap-8 pt-10 pb-20 text-center md:pb-28">
        <form role="search" className="relative w-full max-w-[520px]" onSubmit={(e) => { e.preventDefault(); router.push(`/${l}/search?q=${encodeURIComponent(q)}`); }}>
          <label htmlFor="nf-q" className="sr-only">{w.search}</label>
          <Search className="absolute start-4 top-1/2 -translate-y-1/2 size-5 text-ink-3" strokeWidth={1.75} aria-hidden />
          <input id="nf-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={w.placeholder} className="input !ps-12" />
        </form>
        <div>
          <h2 className="text-[17px] font-semibold text-ink-2">{w.ranges}</h2>
          <ul className="mt-1 flex flex-wrap justify-center gap-x-6">
            {w.links.map((x) => <li key={x.href}><Link href={x.href} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 decoration-line hover:decoration-ink">{x.label}</Link></li>)}
          </ul>
        </div>
        <Link href={`/${l}/quote`} className="btn btn-primary">{w.quote}</Link>
      </section>
    </div>
  );
}
