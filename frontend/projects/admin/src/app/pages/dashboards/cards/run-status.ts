import type { CardData, RunDetail } from '@kx/api';
import type { DashCardBody } from '@kx/components';
import { collectionRun, emptyCollection } from '@kx/domain';

/**
 * A collection card's body (L2-102 AC2): Overview's status in its words, the run in progress or
 * the last one, and the next run (L2-043). Before any run, it names the next one (L2-106 AC4).
 */
/** The run in progress the card shows, which the shell's watcher follows. */
export function running(data: CardData): { id: string; started_at: string } | null {
  return data.type === 'run_status' ? data.run.current_run : null;
}

/** A watcher's read of the run in progress: its counts, as on Overview (L2-043 AC3). */
export function advance(data: CardData, run: RunDetail): CardData {
  const current = data.type === 'run_status' ? data.run.current_run : null;
  if (data.type !== 'run_status' || !current || current.id !== run.id) return data;
  const { added, sources_ok, sources_checked, sources_total } = run;
  return {
    ...data,
    run: {
      ...data.run,
      current_run: { ...current, added, sources_ok, sources_checked, sources_total },
    },
  };
}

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
