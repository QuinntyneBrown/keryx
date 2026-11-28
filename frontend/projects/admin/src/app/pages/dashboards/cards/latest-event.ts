import type { CardData, DashboardCard } from '@kx/api';
import type { DashCardBody } from '@kx/components';
import {
  emptyEventCard,
  formatCollectedAt,
  formatEventStart,
  linkHost,
  safeHttpUrl,
} from '@kx/domain';

/** The staff member's own zone, in which "first seen" is read, as Articles reads "collected". */
const LOCAL_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;

/**
 * A latest-event card's body (L2-102 AC2): when it starts in its own zone, where, who published
 * it and when Keryx first saw it. Its link is kept only when it is http(s) (L2-102 AC7).
 */
export function view(data: CardData, now: Date, card: DashboardCard): DashCardBody {
  if (data.type !== 'latest_event') throw new TypeError('Not a latest-event card.');
  const event = data.event;
  if (event === null) {
    return { kind: 'empty', ...emptyEventCard(String(card.settings['order'] ?? 'next_to_start')) };
  }
  const href = safeHttpUrl(event.source_url);
  const { start, until } = formatEventStart(event.starts_at, event.ends_at, event.time_zone, now);
  return {
    kind: 'event',
    category: event.category,
    region: event.region,
    title: event.title,
    href,
    start,
    until,
    place: event.place,
    publisher: event.organization ?? event.source_name,
    firstSeen: formatCollectedAt(event.first_seen_at, now, LOCAL_ZONE),
    host: href ? linkHost(href) : null,
  };
}
