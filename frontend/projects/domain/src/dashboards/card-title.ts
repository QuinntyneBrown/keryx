import type { DashboardCard } from '@kx/api';

/** The metrics' names (Card catalogue and data design). */
const METRIC_NAMES: Readonly<Record<string, string>> = {
  new_articles: 'New articles',
  articles_published: 'Articles published',
  needs_review: 'Needs review',
  failing_sources: 'Failing sources',
  upcoming_events: 'Upcoming events',
  api_requests: 'API requests',
  failed_runs: 'Failed runs',
};

/** The metrics counted now, which take no window. */
const COUNTS_NOW = new Set(['needs_review', 'failing_sources']);

/** A latest-articles card's one status, as its title names it; `any` names none. */
const ARTICLE_STATUSES: Readonly<Record<string, string>> = {
  needs_review: 'Needs review',
  published: 'Published',
  hidden: 'Hidden',
};

/** A window or range as a title reads it. */
const SPANS: Readonly<Record<string, string>> = {
  '24h': '24 hours',
  '7d': '7 days',
  '30d': '30 days',
  '90d': '90 days',
};

/** The card's type and settings and the title staff gave it, if any. */
export type TitledCard = Pick<DashboardCard, 'type' | 'title' | 'settings' | 'source_name'>;

/**
 * A card's title: the one staff gave it, or the title made from its type and settings, as the
 * card catalogue gives it ("Next event", "New articles · 24 hours", "Needs review").
 */
export function cardTitle(card: TitledCard): string {
  if (card.title) return card.title;
  const setting = (name: string) => String(card.settings[name] ?? '');
  switch (card.type) {
    case 'latest_event':
      return setting('order') === 'newest_collected' ? 'Newest event' : 'Next event';
    case 'events_list':
      return `Upcoming events · ${SPANS[setting('range')] ?? SPANS['7d']}`;
    case 'metric': {
      const metric = setting('metric');
      const name = METRIC_NAMES[metric] ?? METRIC_NAMES['new_articles'];
      return COUNTS_NOW.has(metric)
        ? name
        : `${name} · ${SPANS[setting('window')] ?? SPANS['24h']}`;
    }
    case 'run_status':
      return 'Collection';
    case 'live_feed':
      return 'Live collection';
    case 'source_health':
      return 'Failing sources';
    case 'latest_articles': {
      const status = ARTICLE_STATUSES[setting('status')];
      return status ? `Latest articles · ${status}` : 'Latest articles';
    }
    case 'source_feed':
      return card.source_name ?? 'Source feed';
  }
}
