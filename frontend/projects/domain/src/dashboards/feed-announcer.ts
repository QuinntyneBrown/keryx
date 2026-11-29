import { ANNOUNCE_MS } from './live-schedule';

/** New items as one summary (L2-107 AC7): "1 new item in Live collection", "3 new items in …". */
export function newItemsSummary(counts: ReadonlyMap<string, number>): string {
  return [...counts]
    .map(([title, count]) => `${count} new ${count === 1 ? 'item' : 'items'} in ${title}`)
    .join('; ');
}

/**
 * Announces a dashboard's new feed items through `say` (L2-107 AC7): the first arrivals at once,
 * then at most one summary every 30 seconds, summing what arrived meanwhile by card title.
 */
export class FeedAnnouncer {
  private readonly pending = new Map<string, number>();
  private last = Number.NEGATIVE_INFINITY;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly say: (summary: string) => void) {}

  arrived(title: string, count: number): void {
    if (count <= 0) return;
    this.pending.set(title, (this.pending.get(title) ?? 0) + count);
    if (this.timer !== undefined) return;
    const wait = this.last + ANNOUNCE_MS - Date.now();
    if (wait <= 0) this.flush();
    else this.timer = setTimeout(() => this.flush(), wait);
  }

  destroy(): void {
    clearTimeout(this.timer);
    this.timer = undefined;
    this.pending.clear();
  }

  private flush(): void {
    this.timer = undefined;
    this.last = Date.now();
    const summary = newItemsSummary(this.pending);
    this.pending.clear();
    this.say(summary);
  }
}
