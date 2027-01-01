import Link from "next/link";
import { ArrowRight, Mail, MapPin, MessageCircle, Phone, Clock } from "lucide-react";
import { loc } from "@/lib/content/page";
import { routeMeta, orgLd, trail } from "@/lib/content/seo";
import { t } from "@/i18n/config";
import { brand, features } from "@/site/brand";
import { SERVICES } from "@/site/business";
import { BANDS, PICTURES } from "@/site/media";
import { ContactForm } from "@/components/forms/contact-form";
import { JsonLd } from "@/components/pages/json-ld";
import { Figure, H2, PageHead, Placeholder, telLink, waLink } from "@/components/pages/blocks";
import { photo, photoAlt } from "@/lib/content/photos";
import { Reveal } from "@/components/pages/reveal";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">) {
  const { l } = await loc(params);
  return routeMeta(l, "/contact");
}

/** The two fastest routes first (call, WhatsApp), then how to reach the company, the map, the right form, and a message. */
export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { l, p, f, d } = await loc(params);
  const c = p.contact, wa = waLink(p.common.whatsappHello), pic = photo(PICTURES.contact);
  const support = features.services && SERVICES.find((s) => s.slug === "support");
  const routes = [
    { href: `/${l}/quote`, title: c.routeQuote, lead: c.routeQuoteLead },
    ...(support ? [{ href: `/${l}/services/support#request`, title: c.routeSupport, lead: c.routeSupportLead }] : []),
    { href: "#message", title: c.routeOther, lead: c.routeOtherLead },
  ];
  const todo = (known: boolean) => (known ? null : <> <Placeholder>{p.common.placeholder}</Placeholder></>);
  const details = [
    { icon: Phone, label: p.common.phone, value: <><a href={telLink()} data-track="call" className="num hover:underline" dir="ltr">{brand.phone}</a>{todo(brand.confirmed.phone)}</> },
    ...(wa ? [{ icon: MessageCircle, label: p.common.whatsapp, value: <a href={wa} target="_blank" rel="noopener" data-track="whatsapp" className="hover:underline">{d.whatsapp}</a> }] : []),
    { icon: Mail, label: p.common.email, value: <><a href={`mailto:${brand.email}`} className="hover:underline" dir="ltr">{brand.email}</a>{todo(brand.confirmed.email)}</> },
    { icon: MapPin, label: p.common.address, value: <span>{t(brand.address, l)}{todo(brand.confirmed.address)}</span> },
    { icon: Clock, label: p.common.hours, value: <span className="num">{t(brand.hours, l)}{todo(brand.confirmed.hours)}</span> },
  ];
  return (
    <>
      <JsonLd data={[orgLd(), trail(l, p.common.home, [c.title, "/contact"])]} />
      <PageHead title={c.title} lead={c.lead} film={BANDS.contact}>
        <a href={telLink()} data-track="call" className="btn btn-primary"><Phone className="size-[18px]" strokeWidth={1.75} aria-hidden />{p.common.call} <span className="num" dir="ltr">{brand.phone}</span></a>
        {wa && <a href={wa} target="_blank" rel="noopener" data-track="whatsapp" className="btn btn-ghost"><MessageCircle className="size-[18px]" strokeWidth={1.75} aria-hidden />{p.common.whatsapp}</a>}
      </PageHead>

      <section className="container-x pt-14" data-contact-details>
        <dl className={`grid gap-10 sm:grid-cols-2 lg:gap-6 ${details.length === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"}`}>
          {details.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex flex-col items-center text-center">
              <Icon className="size-10 text-blue" strokeWidth={1.5} aria-hidden />
              <dt className="mt-3 font-display text-[19px] font-[700]">{label}</dt>
              <dd className="mt-1.5 text-[16px] leading-[1.6] text-ink-2">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      {brand.map && (
        <div className="relative mt-14 h-[420px] overflow-hidden bg-surface md:h-[534px]" data-map>
          <iframe title={c.map} src={`https://www.google.com/maps?q=${encodeURIComponent(brand.map)}&z=14&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 size-full border-0" />
        </div>
      )}

      <section className="container-x pt-14 pb-16 md:pb-20" aria-labelledby="routes-h">
        <h2 id="routes-h" className="text-center text-[clamp(28px,2.5vw,40px)] font-[600] leading-[1.4]">{c.routes}</h2>
        <Reveal kind="rise" as="ul" className={`mt-8 grid gap-[22px] ${routes.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
          {routes.map((r) => (
            <li key={r.title}>
              <Link href={r.href} className="co-card group flex h-full flex-col items-center px-6 py-8 text-center">
                <span className="font-sans text-[21px] font-[500] leading-[1.3]">{r.title}</span>
                <span className="mt-3 mb-5 text-[16px] leading-[1.6] text-ink-2">{r.lead}</span>
                <span className="co-btn-m mt-auto"><ArrowRight className="size-5 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden /></span>
              </Link>
            </li>
          ))}
        </Reveal>
      </section>

      <section id="message" className="bg-surface">
        <div className="container-x py-16 md:py-24 grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <Reveal kind="rise" className="content-start">
            <h2 className={H2}>{c.formTitle}</h2>
            {pic && <Figure p={pic} alt={photoAlt(PICTURES.contact, l)} ratio="4/3" sizes="(min-width:1024px) 34vw, 100vw" className="mt-8 hidden lg:block" />}
          </Reveal>
          <ContactForm locale={l} t={f} />
        </div>
      </section>
    </>
  );
}
