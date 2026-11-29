import type { CardData, DashboardCard } from '@kx/api';
import type { DashCardBody } from '@kx/components';
import {
  articleStatusLabel,
  articleStatusTone,
  emptyArticlesList,
  formatRelativeAge,
  organizationLabel,
  safeHttpUrl,
  titleLabel,
} from '@kx/domain';

/**
 * A latest-articles card's body (L2-102 AC2): its articles newest first, each with its status in
 * words, "organization · region" and its age; a title links only to an http(s) source (L2-102
 * AC7). With none, it says so by its status (L2-106 AC4).
 */
export function view(data: CardData, now: Date, card: DashboardCard): DashCardBody {
  if (data.type !== 'latest_articles') throw new TypeError('Not a latest-articles card.');
  if (data.articles.length === 0) {
    return {
      kind: 'empty',
      icon: 'info',
      ...emptyArticlesList(String(card.settings['status'] ?? 'any')),
    };
  }
  return {
    kind: 'items',
    items: data.articles.map((article) => ({
      id: article.id,
      title: titleLabel(article.title),
      href: safeHttpUrl(article.url),
      lead: null,
      badge: {
        text: articleStatusLabel(article.status),
        tone: articleStatusTone(article.status) ?? 'neutral',
      },
      meta: `${organizationLabel(article.organization)} · ${article.region} · ${formatRelativeAge(article.listed_at, now)}`,
    })),
  };
}
