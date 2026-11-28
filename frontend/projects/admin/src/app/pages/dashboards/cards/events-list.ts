import type { CardData, DashboardCard } from '@kx/api';
import type { DashCardBody } from '@kx/components';
import { emptyEventsList, formatListStart, safeHttpUrl } from '@kx/domain';

/**
 * An events-list card's body (L2-102 AC2): its events soonest first, each start in the event's own
 * zone and its place; a title links only to an http(s) source (L2-102 AC7). With none, it says
 * what it would show, by its range and its one region (L2-106 AC4).
 */
export function view(data: CardData, now: Date, card: DashboardCard): DashCardBody {
  if (data.type !== 'events_list') throw new TypeError('Not an events-list card.');
  if (data.events.length === 0) {
    return {
      kind: 'empty',
      ...emptyEventsList(String(card.settings['range'] ?? '7d'), data.region),
    };
  }
  return {
    kind: 'items',
    items: data.events.map((event) => ({
      id: event.id,
      title: event.title,
      href: safeHttpUrl(event.source_url),
      lead: formatListStart(event.starts_at, event.time_zone, now),
      badge: null,
      meta: event.place,
    })),
  };
}
