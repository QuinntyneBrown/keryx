/** A live feed or the collection card is read again this long after its last answer (L2-107 AC1, AC3). */
export const LIVE_POLL_MS = 3000;

/** A metric card is read again this long after its last answer (L2-107 AC4). */
export const METRIC_POLL_MS = 60_000;

/** New items are announced at most once in this long (L2-107 AC7). */
export const ANNOUNCE_MS = 30_000;

/** A live feed holds at most this many items, and is read this many at a time (L2-107 AC2, ADR 0026). */
export const FEED_MAX = 50;

/**
 * How a card is kept current (decision 26): `live` every 3 s (live feed, collection), `metric`
 * every 60 s, `run_end` once when a collection run ends (the other five types).
 */
export type LiveCadence = 'live' | 'metric' | 'run_end';

export function cadenceOf(type: string): LiveCadence {
  if (type === 'live_feed' || type === 'run_status') return 'live';
  return type === 'metric' ? 'metric' : 'run_end';
}

const EVERY: Readonly<Record<LiveCadence, number | null>> = {
  live: LIVE_POLL_MS,
  metric: METRIC_POLL_MS,
  run_end: null,
};

interface Entry {
  readonly cadence: LiveCadence;
  readonly read: () => Promise<unknown>;
  paused: boolean;
  inView: boolean;
  inFlight: boolean;
  /** A run ended while the card could not be read: it is read once when it can. */
  stale: boolean;
  timer: ReturnType<typeof setTimeout> | undefined;
}

/**
 * When each card of a dashboard is read again (Live cards design, L2-107): a `live` or `metric`
 * card on a timer armed only after its last answer, so requests never stack; a `run_end` card
 * once per run end, when a `live` card is also read at once. A card is read only while it is not paused, is in view and its tab is not
 * hidden; when it can be read again, a timed card is read once and resumes, and a `run_end`
 * card is read once if it missed a run end. Removing a card or destroying the schedule clears
 * every timer.
 */
export class LiveSchedule {
  private readonly cards = new Map<string, Entry>();
  private hidden = false;

  add(id: string, cadence: LiveCadence, read: () => Promise<unknown>, inView = true): void {
    this.remove(id);
    const entry: Entry = {
      cadence,
      read,
      paused: false,
      inView,
      inFlight: false,
      // Added out of view, its data has aged by the time it is seen: it is read then.
      stale: !inView,
      timer: undefined,
    };
    this.cards.set(id, entry);
    this.arm(entry);
  }

  remove(id: string): void {
    const entry = this.cards.get(id);
    if (!entry) return;
    clearTimeout(entry.timer);
    this.cards.delete(id);
  }

  isPaused(id: string): boolean {
    return this.cards.get(id)?.paused ?? false;
  }

  setPaused(id: string, paused: boolean): void {
    const entry = this.cards.get(id);
    if (!entry || entry.paused === paused) return;
    this.change(entry, () => (entry.paused = paused));
  }

  setInView(id: string, inView: boolean): void {
    const entry = this.cards.get(id);
    if (!entry || entry.inView === inView) return;
    this.change(entry, () => (entry.inView = inView));
  }

  setHidden(hidden: boolean): void {
    if (this.hidden === hidden) return;
    const before = [...this.cards.values()].map((entry) => [entry, this.active(entry)] as const);
    this.hidden = hidden;
    for (const [entry, was] of before) this.settle(entry, was);
  }

  /**
   * A collection run ended: each `run_end` and `live` card is read now (a live card's end shows
   * at once, not at its next read), or once when it can be; a metric keeps its minute.
   */
  runEnded(): void {
    for (const entry of this.cards.values()) {
      if (entry.cadence === 'metric') continue;
      if (!this.active(entry)) entry.stale = true;
      else if (!entry.inFlight) {
        clearTimeout(entry.timer);
        void this.poll(entry);
      }
    }
  }

  destroy(): void {
    for (const entry of this.cards.values()) clearTimeout(entry.timer);
    this.cards.clear();
  }

  private change(entry: Entry, apply: () => void): void {
    const was = this.active(entry);
    apply();
    this.settle(entry, was);
  }

  /** Stops a card that can no longer be read; wakes one that can again. */
  private settle(entry: Entry, was: boolean): void {
    const now = this.active(entry);
    if (was && !now) {
      clearTimeout(entry.timer);
      entry.timer = undefined;
      // A timed card that misses its reads catches up with one when it is back.
      if (entry.cadence !== 'run_end') entry.stale = true;
    } else if (!was && now && entry.stale) {
      clearTimeout(entry.timer);
      void this.poll(entry);
    } else if (!was && now) {
      this.arm(entry);
    }
  }

  private active(entry: Entry): boolean {
    return !entry.paused && entry.inView && !this.hidden;
  }

  private arm(entry: Entry): void {
    const every = EVERY[entry.cadence];
    if (every === null || !this.active(entry) || entry.inFlight) return;
    clearTimeout(entry.timer);
    entry.timer = setTimeout(() => void this.poll(entry), every);
  }

  private async poll(entry: Entry): Promise<void> {
    entry.timer = undefined;
    entry.stale = false;
    if (entry.inFlight) return;
    entry.inFlight = true;
    try {
      await entry.read();
    } catch {
      // A failed read is tried again at the next interval.
    } finally {
      entry.inFlight = false;
    }
    if ([...this.cards.values()].includes(entry)) this.arm(entry);
  }
}

/**
 * Merges a live feed's answer into the items it holds (L2-107 AC2, ADR 0026): each key once, as
 * last answered, newest first, cut to the newest `max`; `added` counts the keys it did not hold.
 */
export function mergeFeed<T extends { readonly key: string; readonly at: string }>(
  held: readonly T[],
  incoming: readonly T[],
  max: number,
): { items: T[]; added: number } {
  const known = new Set(held.map((each) => each.key));
  const byKey = new Map<string, T>();
  for (const each of [...incoming, ...held]) if (!byKey.has(each.key)) byKey.set(each.key, each);
  const items = [...byKey.values()]
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, max);
  return { items, added: incoming.filter((each) => !known.has(each.key)).length };
}
