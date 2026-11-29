import type { CardData } from '@kx/api';
import type { DashCardBody } from '@kx/components';
import { emptyFeed, feedCaption, feedItemWords } from '@kx/domain';

/**
 * A live collection card's body (L2-102 AC2, L2-107 AC1): its caption, the "Live" mark while a run
 * is in progress, and each item newest first with its time, kind and source, as text (L2-102
 * AC7). With none, it says why (L2-106 AC4).
 */
export function view(data: CardData, now: Date): DashCardBody {
  if (data.type !== 'live_feed') throw new TypeError('Not a live collection card.');
  if (data.items.length === 0) return { kind: 'empty', icon: 'info', ...emptyFeed(data.run) };
  return {
    kind: 'feed',
    live: data.run?.running ?? false,
    caption: feedCaption(data.run, now),
    items: data.items.map((item) => ({ key: item.key, ...feedItemWords(item) })),
  };
}
