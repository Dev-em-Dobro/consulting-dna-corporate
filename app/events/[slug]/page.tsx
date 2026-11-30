import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import SiteShell from "@/components/SiteShell";
import SolutionHero from "@/components/solutions/SolutionHero";
import TypeLabel from "@/components/TypeLabel";
import EventMeta from "@/components/events/EventMeta";
import { eventContext } from "@/lib/events";
import EventVisual from "@/components/events/EventVisual";
import { getEvent, getEvents } from "@/lib/events-content";
import { editorialFontClass, editorialFontVars } from "@/lib/fonts";
import { localeAlternates, withPageSocial } from "@/lib/seo/alternates";

type LanguageQuery = { searchParams: Promise<{ lang?: string | string[] }> };

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getEvents()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();
  return withPageSocial({
    title: `${event.title} · ${eventContext(event, "en-GB")} | Events | CorporateDNA`,
    description: event.summary,
    alternates: localeAlternates(`/events/${event.slug}`),
    robots: { index: false, follow: true },
  });
}

export default async function EventPage({ params, searchParams }: Props & LanguageQuery) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();
  const locale = (await searchParams).lang === "pt-BR" ? "pt-BR" : "en-GB";
  return (
    <div className={`${editorialFontClass} font-sans`} style={editorialFontVars}>
      <SiteShell footerTopBorder floatingNav>
        <SolutionHero eyebrow={event.kind} title={event.title} titleAccent={eventContext(event, locale)} noImage />
        <section data-event-slug={slug} className="bg-white">
          <div className="mx-auto max-w-[1440px] px-6 py-12 md:px-10 md:py-20">
            <Link href="/events" className="inline-flex min-h-11 items-center gap-3 text-[12px] font-semibold uppercase tracking-[1px] text-ink transition-colors hover:text-brand-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"><ArrowLeft aria-hidden="true" className="h-4 w-4" /> All events</Link>
              <div className="relative mt-8 aspect-[4/3] overflow-hidden bg-paper md:aspect-[16/9]">
                <EventVisual image={event.image} alt={event.imageAlt ?? event.title} sizes="(min-width: 1440px) 1360px, 100vw" contain />
              </div>
            <div className="mt-10 grid gap-12 lg:grid-cols-[1.4fr_0.6fr] lg:gap-24">
              <div>
                <TypeLabel>{event.category}</TypeLabel>
                <h2 className="font-serif text-[34px] font-semibold leading-[1.08] tracking-[-0.6px] text-ink sm:text-[42px]">About the event</h2>
                {event.overview.length > 0 && (
                  <div className="mt-7 max-w-[720px] space-y-5 text-[16px] leading-[1.75] text-muted">{event.overview.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
                )}
                {event.topics.length > 0 && (
                  <>
                    <h3 className="font-serif mt-12 text-[27px] font-semibold text-ink">In the conversation</h3>
                    <ul className="mt-5 max-w-[720px] divide-y divide-line border-y border-line">
                      {event.topics.map((topic, index) => <li key={topic} className="flex items-start gap-5 py-5 text-[15px] leading-[1.6] text-ink"><span aria-hidden="true" className="text-[12px] font-semibold text-brand-dark">{String(index + 1).padStart(2, "0")}</span>{topic}</li>)}
                    </ul>
                  </>
                )}
                {event.links && event.links.length > 0 && (
                  <div className="mt-8 flex flex-col gap-3">
                    {event.links.map((link) => (
                      <a key={link.href} href={link.href} className={link.href === "/contact" ? "contact-action" : "text-[15px] font-semibold text-brand underline underline-offset-4"} target={link.href.startsWith("http") ? "_blank" : undefined} rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}>
                        {link.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
              <aside aria-label="Event information" className="self-start border-t-2 border-brand bg-paper p-7 sm:p-9">
                <h2 className="font-serif mb-7 text-[26px] font-semibold text-ink">Event details</h2>
                <EventMeta event={event} />
                {event.status === "upcoming" && (
                  <p className="mt-7 border-t border-line pt-6 text-[14px] leading-[1.65] text-muted">The full programme and further details will be announced here.</p>
                )}
              </aside>
            </div>
            {event.gallery && event.gallery.length > 0 && (
              <div aria-label="Event photos" className="mt-12 grid gap-6 md:grid-cols-2">
                {event.gallery.map((photo) => (
                  <div key={photo.src} className="relative aspect-[4/3] overflow-hidden bg-paper">
                    <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 768px) 45vw, 100vw" className="object-contain" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </SiteShell>
    </div>
  );
}
