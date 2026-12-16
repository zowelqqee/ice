import { buildTourMap, MAP_H, MAP_W } from "@/lib/map";
import type { Show, TourDate } from "@/lib/data";
import { tourList } from "@/lib/ticket";
import { publishedEvents } from "@/lib/events";
import { getShows, getSiteSettings } from "@/lib/content";
import { site } from "@/lib/site";
import { TourView } from "./TourView";
import type { Dictionary } from "@/i18n";

/** schema.org events for confirmed dates only (sample dates from tour.json are never published as events). */
export function eventsJsonLd(dates: TourDate[], shows: Show[], ogImage: string | null) {
  return dates
    .filter((d) => !d.placeholder && !d.past)
    .map((d) => {
      const show = shows.find((s) => s.slug === d.show);
      return {
        "@context": "https://schema.org",
        "@type": "TheaterEvent",
        name: `${show?.title ?? ""} ${show?.subtitle ?? ""}: Musical on Ice`.trim(),
        startDate: `${d.date}T${d.time}`,
        eventStatus: `https://schema.org/${d.status === "cancelled" ? "EventCancelled" : "EventScheduled"}`,
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        location: { "@type": "Place", name: d.venue, address: { "@type": "PostalAddress", addressLocality: d.city, addressCountry: d.country } },
        image: [`${site.url}${ogImage ? `${ogImage}.jpg` : "/og.jpg"}`],
        description: show?.logline,
        performer: { "@type": "PerformingGroup", name: site.name },
        organizer: { "@type": "Organization", name: site.name, url: site.url },
        ...(d.tickets && d.status !== "cancelled"
          ? { offers: { "@type": "Offer", url: d.tickets, availability: `https://schema.org/${d.status === "sold_out" ? "SoldOut" : "InStock"}` } }
          : {}),
      };
    });
}

/** The tour: all published events from the admin's database (src/data/tour.json without one). */
export async function TourSection({ t }: { t: Dictionary["tour"] }) {
  const [dates, shows, settings] = await Promise.all([publishedEvents(), getShows(), getSiteSettings()]);
  const { stops, route } = buildTourMap(dates);
  const info = shows.map(({ slug, title, subtitle, accent }) => ({ slug, title, subtitle, accent }));
  const events = eventsJsonLd(dates, shows, settings.ogImage);
  return (
    <section id="tour" aria-labelledby="tour-title" className="relative px-[var(--gutter)] py-28 md:py-40">
      <p className="eyebrow mb-6">{t.eyebrow}</p>
      <h2 id="tour-title" className="display mb-12 text-[10vw] md:text-[4.6vw] md:mb-16">
        {t.title} <em className="text-accent">{t.titleItalic}</em>
      </h2>
      <TourView t={t} dates={tourList(dates)} shows={info} map={{ stops, route }} width={MAP_W} height={MAP_H} />
      {events.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(events) }} />
      )}
    </section>
  );
}
