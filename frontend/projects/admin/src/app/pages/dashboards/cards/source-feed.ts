import type { CardData } from '@kx/api';
import type { DashCardBody } from '@kx/components';
import {
  emptySourceFeed,
  formatRelativeAge,
  safeHttpUrl,
  sourceRemoved,
  titleLabel,
} from '@kx/domain';
import { CARD_ACTIONS } from './card-actions';

/**
 * A source feed card's body (L2-102 AC2): its source's newest articles, each with its age; a
 * title links only to an http(s) source (L2-102 AC7). With none, it names the source (L2-106
 * AC4); once the source is removed, it says so and offers "Configure card" (L2-102 AC6).
 */
export function view(data: CardData, now: Date): DashCardBody {
  if (data.type !== 'source_feed') throw new TypeError('Not a source feed card.');
  if (data.state === 'source_removed')
    return {
      kind: 'empty',
      icon: 'warning',
      ...sourceRemoved(),
      action: { id: CARD_ACTIONS.configureSource, label: 'Configure card' },
    };
  if (data.items.length === 0) {
    return { kind: 'empty', icon: 'info', ...emptySourceFeed(data.source.name ?? 'this source') };
  }
  return {
    kind: 'items',
    items: data.items.map((item) => ({
      id: item.id,
      title: titleLabel(item.title),
      href: safeHttpUrl(item.url),
      lead: null,
      badge: null,
      meta: formatRelativeAge(item.listed_at, now),
    })),
  };
}
