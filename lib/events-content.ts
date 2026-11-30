import "server-only";
import { getList } from "@/lib/cms/client";
import { events as staticEvents, herLeadershipLinks, type EventLink, type LeadershipEvent } from "@/lib/events";

type CmsEvent = Record<string, unknown>;

// These two archived events have unavailable BunnyCDN images. Use their
// bundled originals; other events (including new CMS uploads) keep CMS priority.
// Remove a slug here to let the CMS manage its image again.
const localImageEvents = new Set([
  "speaker-event-2026-09-23",
  "executive-series-collective-judgement-2026-09-18",
]);

function text(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function mapEvent(item: CmsEvent): LeadershipEvent | null {
  const slug = text(item.slug);
  const title = text(item.title);
  const category = text(item.category);
  const kind = text(item.kind);
  const dateLabel = text(item.dateLabel);
  if (!slug || !title || !category || !kind || !dateLabel) return null;

  const links = Array.isArray(item.links)
    ? item.links.flatMap((value): EventLink[] => {
        if (!value || typeof value !== "object") return [];
        const link = value as Record<string, unknown>;
        if (typeof link.label !== "string" || typeof link.href !== "string") return [];
        const action = link.action === "download" || link.action === "link" ? link.action : undefined;
        return [{ label: link.label, href: link.href, action }];
      })
    : [];

  return {
    slug,
    title,
    category,
    kind,
    dateLabel,
    startDate: text(item.startDate),
    endDate: text(item.endDate),
    location: text(item.location) || undefined,
    summary: text(item.summary) ?? "",
    overview: strings(item.overview),
    topics: strings(item.topics),
    image: text(item.imageUrl) || undefined,
    imageAlt: text(item.imageAlt) || undefined,
    imageContain: item.imageContain === true,
    gallery: staticEvents.find((event) => event.slug === slug)?.gallery,
    links: slug === "her-leadership-dna-2027" ? herLeadershipLinks(links) : links,
    status: item.status === "past" ? "past" : "upcoming",
    featured: item.featured === true,
  };
}

export async function getEvents(): Promise<LeadershipEvent[]> {
  // The CMS is the source of truth: an event is listed only when it is
  // published there. The bundled list is used only when the CMS is unreachable
  // and to fill fields the CMS does not store (dates, gallery, bundled images).
  const result = await getList<CmsEvent>("events", { pageSize: 100 });
  if (!result) return staticEvents;
  const managed = result.items.map(mapEvent).filter((event): event is LeadershipEvent => event !== null);

  const staticBySlug = new Map(staticEvents.map((event) => [event.slug, event]));
  return managed.map((event) => {
    const local = staticBySlug.get(event.slug);
    if (!local) return event;
    return {
      ...event,
      links: event.links?.length ? event.links : local.links,
      summary: event.summary || local.summary,
      title: event.slug === "speaker-event-2026-09-23" && event.title === "Speaker event" ? local.title : event.title,
      location: event.slug === "economic-times-philippines-2026-06-05" && event.location === "Philippines" ? local.location : event.location || local.location,
      startDate: event.startDate || (event.dateLabel === local.dateLabel ? local.startDate : undefined),
      endDate: event.endDate || (event.dateLabel === local.dateLabel ? local.endDate : undefined),
      image: localImageEvents.has(event.slug) ? local.image : event.image || local.image,
      imageAlt: event.imageAlt || local.imageAlt,
      imageContain: event.imageContain || local.imageContain,
      overview: event.overview.length > 0 ? event.overview : local.overview,
    };
  });
}

export async function getEvent(slug: string): Promise<LeadershipEvent | undefined> {
  return (await getEvents()).find((event) => event.slug === slug);
}
