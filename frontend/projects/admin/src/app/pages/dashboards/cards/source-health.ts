import type { CardData } from '@kx/api';
import type { DashCardBody } from '@kx/components';
import { emptySourceHealth, failingSourceIssue, failingSourceSite } from '@kx/domain';

/**
 * A failing-sources card's body (L2-102 AC2): each failing source as Overview's issue card, its
 * worst open issue in words leading to the run it last occurred in (L2-045 AC3), and its own
 * link: its site, or Sources for one with none (L2-112 AC2). With none failing, it says so
 * (L2-106 AC4).
 */
export function view(data: CardData, now: Date): DashCardBody {
  if (data.type !== 'source_health') throw new TypeError('Not a failing-sources card.');
  if (data.sources.length === 0) return { kind: 'empty', icon: 'success', ...emptySourceHealth() };
  return {
    kind: 'issues',
    issues: data.sources.map((source) => ({
      id: source.source_id,
      source: source.source_name,
      ...failingSourceIssue(source.issue, now),
      site: failingSourceSite(source),
    })),
  };
}
