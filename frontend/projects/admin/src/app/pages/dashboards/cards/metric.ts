import type { CardData } from '@kx/api';
import type { DashCardBody } from '@kx/components';
import { formatCount, metricChange, metricWindowLabel } from '@kx/domain';

/** A metric card's body: its number, its window and its change in words (L2-102 AC4). */
export function view(data: CardData): DashCardBody {
  if (data.type !== 'metric') throw new TypeError('Not a metric card.');
  const { name, value, previous, window } = data.metric;
  return {
    kind: 'metric',
    value: formatCount(value),
    window: metricWindowLabel(name, window),
    change: metricChange(value, previous, window),
  };
}
