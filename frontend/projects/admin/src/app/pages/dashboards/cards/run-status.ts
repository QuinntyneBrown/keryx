import type { CardData } from '@kx/api';
import type { DashCardBody } from '@kx/components';
import { collectionRun, emptyCollection } from '@kx/domain';

/**
 * A collection card's body (L2-102 AC2): Overview's status in its words, the run in progress or
 * the last one, and the next run (L2-043). Before any run, it names the next one (L2-106 AC4).
 */
export function view(data: CardData, now: Date): DashCardBody {
  if (data.type !== 'run_status') throw new TypeError('Not a collection card.');
  const run = collectionRun(data.run, now);
  if (run === null) {
    return {
      kind: 'empty',
      icon: 'info',
      ...emptyCollection(data.run.next_run_at, data.run.time_zone),
    };
  }
  return { kind: 'run', ...run };
}
