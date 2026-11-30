"use client";

import { COOKIE_CONSENT_KEY } from "@/lib/analytics";

function recordDownload(slug: string) {
  try {
    if (localStorage.getItem(COOKIE_CONSENT_KEY) !== "accepted") return;
  } catch {
    return;
  }
  const analytics = window as Window & {
    dataLayer?: IArguments[];
    gtag?: (command: string, name: string, params: Record<string, string>) => void;
  };
  const params = { content_type: "event_download", content_id: slug };
  if (analytics.gtag) {
    analytics.gtag("event", "select_content", params);
  } else {
    // Queue in the same format as gtag while the consented Google tag loads.
    const queue = analytics.dataLayer ??= [];
    function enqueue(..._args: unknown[]) { queue.push(arguments); }
    enqueue("event", "select_content", params);
  }
}

export default function EventDownloadLink({ slug, href, className, children }: {
  slug: string; href: string; className: string; children: React.ReactNode;
}) {
  return <a href={href} download className={className} onClick={() => recordDownload(slug)}>{children}</a>;
}
