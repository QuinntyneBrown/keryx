import type { CardData } from '@kx/api';
import type { DashCardBody } from '@kx/components';
import { emptyFeed, FEED_MAX, feedCaption, feedItemWords, mergeFeed } from '@kx/domain';

/**
 * A later answer merged into the one shown (L2-107 AC2, ADR 0026): for the same run, each item
 * once, newest first, the 50 newest kept and the rest released; for another run, the answer
 * alone. `added` counts the items not shown before, for the summary (L2-107 AC7).
 */
export function merge(previous: CardData, next: CardData): { data: CardData; added: number } {
  if (previous.type !== 'live_feed' || next.type !== 'live_feed') return { data: next, added: 0 };
  const held = previous.run?.id === next.run?.id ? previous.items : [];
  const { items } = mergeFeed(held, next.items, FEED_MAX);
  const shown = new Set(previous.items.map((item) => item.key));
  const added = items.filter((item) => !shown.has(item.key)).length;
  return { data: { ...next, state: items.length ? 'ready' : 'empty', items }, added };
}

/**
 * A live collection card's body (L2-102 AC2, L2-107 AC1): its caption, the "Live" mark while a run
 * is in progress, and each item newest first with its time, kind and source, as text (L2-102
 * AC7). With none, it says why (L2-106 AC4).
 */
/** The run in progress the feed follows, which the shell's watcher follows too. */
export function running(data: CardData): { id: string; started_at: string } | null {
  return data.type === 'live_feed' && data.run?.running ? data.run : null;
}

export function view(data: CardData, now: Date): DashCardBody {
  if (data.type !== 'live_feed') throw new TypeError('Not a live collection card.');
  if (data.items.length === 0) return { kind: 'empty', icon: 'info', ...emptyFeed(data.run) };
  return {
    kind: 'feed',
    live: data.run?.running ?? false,
    caption: feedCaption(data.run, now),
    items: data.items.slice(0, FEED_MAX).map((item) => ({ key: item.key, ...feedItemWords(item) })),
  };
}
