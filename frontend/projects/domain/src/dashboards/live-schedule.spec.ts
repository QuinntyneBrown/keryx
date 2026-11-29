import {
  ANNOUNCE_MS,
  cadenceOf,
  FEED_MAX,
  LIVE_POLL_MS,
  LiveSchedule,
  mergeFeed,
  METRIC_POLL_MS,
} from '../public-api';

/** A read that answers when the test says, counting how often it was asked. */
function reader() {
  const pending: (() => void)[] = [];
  const read = vi.fn(() => new Promise<void>((resolve) => pending.push(resolve)));
  return {
    read,
    /** Answers every read in flight and lets their continuations run. */
    async answer() {
      for (const resolve of pending.splice(0)) resolve();
      await vi.advanceTimersByTimeAsync(0);
    },
  };
}

describe('the live constants', () => {
  // L2-107 AC1–AC4, AC7, decision 20: the intervals and the feed's bound the tests read.
  it('are 3 s, 60 s, 30 s and 50 items', () => {
    expect([LIVE_POLL_MS, METRIC_POLL_MS, ANNOUNCE_MS, FEED_MAX]).toEqual([
      3000, 60_000, 30_000, 50,
    ]);
  });
});

// Decision 26: which cards poll, and how often.
describe('cadenceOf', () => {
  it.each([
    ['live_feed', 'live'],
    ['run_status', 'live'],
    ['metric', 'metric'],
    ['latest_event', 'run_end'],
    ['events_list', 'run_end'],
    ['latest_articles', 'run_end'],
    ['source_feed', 'run_end'],
    ['source_health', 'run_end'],
  ] as const)('%s is read %s', (type, cadence) => {
    expect(cadenceOf(type)).toBe(cadence);
  });
});

describe('LiveSchedule', () => {
  let schedule: LiveSchedule;
  beforeEach(() => {
    vi.useFakeTimers();
    schedule = new LiveSchedule();
  });
  afterEach(() => {
    schedule.destroy();
    vi.useRealTimers();
  });

  // L2-107 AC1, AC3, AC4: 3 s and 60 s after the last answer, not a millisecond before.
  it.each([
    ['live', LIVE_POLL_MS],
    ['metric', METRIC_POLL_MS],
  ] as const)('reads a %s card %i ms after its last answer', async (cadence, every) => {
    const card = reader();
    schedule.add('crd_1', cadence, card.read);

    vi.advanceTimersByTime(every - 1);
    expect(card.read).toHaveBeenCalledTimes(0);
    vi.advanceTimersByTime(1);
    expect(card.read).toHaveBeenCalledTimes(1);
    await card.answer();
    vi.advanceTimersByTime(every - 1);
    expect(card.read).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1);
    expect(card.read).toHaveBeenCalledTimes(2);
  });

  // ADR 0016: a slow answer never stacks requests.
  it('waits for an answer before arming the next read', async () => {
    const card = reader();
    schedule.add('crd_1', 'live', card.read);

    vi.advanceTimersByTime(LIVE_POLL_MS);
    vi.advanceTimersByTime(60_000);
    expect(card.read).toHaveBeenCalledTimes(1);
    await card.answer();
    vi.advanceTimersByTime(LIVE_POLL_MS);
    expect(card.read).toHaveBeenCalledTimes(2);
  });

  it('reads again after a failed read, at the same interval', async () => {
    const read = vi.fn(() => Promise.reject(new Error('offline')));
    schedule.add('crd_1', 'live', read);

    await vi.advanceTimersByTimeAsync(LIVE_POLL_MS);
    await vi.advanceTimersByTimeAsync(LIVE_POLL_MS);
    expect(read).toHaveBeenCalledTimes(2);
  });

  // L2-107 AC4: the other types are read when a run ends, and only then.
  it('reads a run-end card once when a run ends, and never on a timer', async () => {
    const card = reader();
    schedule.add('crd_1', 'run_end', card.read);

    vi.advanceTimersByTime(10 * METRIC_POLL_MS);
    expect(card.read).toHaveBeenCalledTimes(0);
    schedule.runEnded();
    expect(card.read).toHaveBeenCalledTimes(1);
    await card.answer();
    vi.advanceTimersByTime(10 * METRIC_POLL_MS);
    expect(card.read).toHaveBeenCalledTimes(1);
  });

  // L2-107 AC3: a live card reads a run's end at once; a metric keeps its minute.
  it.each([
    ['live', 1],
    ['metric', 0],
  ] as const)('reads a %s card %i times at a run end', async (cadence, reads) => {
    const card = reader();
    schedule.add('crd_1', cadence, card.read);

    schedule.runEnded();
    expect(card.read).toHaveBeenCalledTimes(reads);
    await card.answer();
    // The live card's timer starts again from that answer, so it is not read twice.
    vi.advanceTimersByTime(LIVE_POLL_MS - 1);
    expect(card.read).toHaveBeenCalledTimes(reads);
  });

  // L2-107 AC5: paused, no request; resumed, read once and updating again.
  it('makes no request while paused, and reads once on resume', async () => {
    const card = reader();
    schedule.add('crd_1', 'live', card.read);

    schedule.setPaused('crd_1', true);
    expect(schedule.isPaused('crd_1')).toBe(true);
    vi.advanceTimersByTime(10 * LIVE_POLL_MS);
    expect(card.read).toHaveBeenCalledTimes(0);
    schedule.setPaused('crd_1', false);
    expect(card.read).toHaveBeenCalledTimes(1);
    await card.answer();
    vi.advanceTimersByTime(LIVE_POLL_MS);
    expect(card.read).toHaveBeenCalledTimes(2);
  });

  // L2-107 AC6: out of view or in a hidden tab, no request; visible again, read once and resume.
  it.each([
    ['scrolled out of view', (s: LiveSchedule, away: boolean) => s.setInView('crd_1', !away)],
    ['in a hidden tab', (s: LiveSchedule, away: boolean) => s.setHidden(away)],
  ] as const)('makes no request %s, and reads once when visible again', async (_, away) => {
    const card = reader();
    schedule.add('crd_1', 'metric', card.read);

    away(schedule, true);
    vi.advanceTimersByTime(10 * METRIC_POLL_MS);
    expect(card.read).toHaveBeenCalledTimes(0);
    away(schedule, false);
    expect(card.read).toHaveBeenCalledTimes(1);
    await card.answer();
    vi.advanceTimersByTime(METRIC_POLL_MS);
    expect(card.read).toHaveBeenCalledTimes(2);
  });

  // L2-107 AC6: a run-end card that missed the end is read once when visible again; one that
  // missed nothing is not.
  it.each([
    ['paused', (s: LiveSchedule, away: boolean) => s.setPaused('crd_1', away)],
    ['out of view', (s: LiveSchedule, away: boolean) => s.setInView('crd_1', !away)],
    ['in a hidden tab', (s: LiveSchedule, away: boolean) => s.setHidden(away)],
  ] as const)('reads a run-end card %s at a run end once it is back', (_, away) => {
    const card = reader();
    schedule.add('crd_1', 'run_end', card.read);

    away(schedule, true);
    schedule.runEnded();
    expect(card.read).toHaveBeenCalledTimes(0);
    away(schedule, false);
    expect(card.read).toHaveBeenCalledTimes(1);
    away(schedule, true);
    away(schedule, false);
    expect(card.read).toHaveBeenCalledTimes(1);
  });

  it('reads a card added out of view once it is seen, and not before', () => {
    const card = reader();
    schedule.add('crd_1', 'live', card.read, false);

    vi.advanceTimersByTime(10 * LIVE_POLL_MS);
    expect(card.read).toHaveBeenCalledTimes(0);
    schedule.setInView('crd_1', true);
    expect(card.read).toHaveBeenCalledTimes(1);
  });

  // L2-111 AC3: a removed card and a destroyed schedule leave no timer behind.
  it.each([
    ['removed', (s: LiveSchedule) => s.remove('crd_1')],
    ['destroyed', (s: LiveSchedule) => s.destroy()],
  ] as const)('reads nothing once the card is %s', async (_, end) => {
    const card = reader();
    schedule.add('crd_1', 'live', card.read);
    vi.advanceTimersByTime(LIVE_POLL_MS);

    end(schedule);
    await card.answer();
    schedule.runEnded();
    schedule.setHidden(false);
    vi.advanceTimersByTime(10 * LIVE_POLL_MS);

    expect(card.read).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });
});

/** An item stored `minute` minutes after 9:00 AM UTC. */
function item(key: string, minute: number) {
  return { key, at: new Date(Date.UTC(2026, 10, 28, 9, minute)).toISOString() };
}

// L2-107 AC2, ADR 0026: newest first, each key once, the newest `max` kept.
describe('mergeFeed', () => {
  it.each([
    ['puts new items on top', [item('a', 1)], [item('b', 2), item('a', 1)], 50, 'b|a', 1],
    ['keeps what it held', [item('b', 2), item('a', 1)], [item('c', 3)], 50, 'c|b|a', 1],
    [
      'adds nothing for a repeated answer',
      [item('b', 2), item('a', 1)],
      [item('b', 2), item('a', 1)],
      50,
      'b|a',
      0,
    ],
    ['keeps one of each key, as answered', [item('a', 1)], [item('a', 1)], 50, 'a', 0],
    ['cuts to the newest max', [item('b', 2), item('a', 1)], [item('c', 3)], 2, 'c|b', 1],
    ['orders by time, not by arrival', [item('c', 3)], [item('b', 2)], 50, 'c|b', 1],
  ] as const)('%s', (_, held, incoming, max, keys, added) => {
    const merged = mergeFeed(held, incoming, max);
    expect(merged.items.map((each) => each.key).join('|')).toBe(keys);
    expect(merged.added).toBe(added);
  });

  // An hour of a run storing 70 items a minute: the card holds 50, the newest.
  it('holds the 50 newest of an hour of items', () => {
    let held: { key: string; at: string }[] = [];
    for (let minute = 0; minute < 60; minute += 1) {
      const answer = Array.from({ length: 70 }, (_, n) => ({
        key: `${minute}-${n}`,
        at: new Date(Date.UTC(2026, 10, 28, 9, minute, 0, n * 10)).toISOString(),
      })).reverse();
      held = mergeFeed(held, answer.slice(0, FEED_MAX), FEED_MAX).items;
      expect(held.length).toBeLessThanOrEqual(FEED_MAX);
    }
    expect(held).toHaveLength(FEED_MAX);
    expect(held[0].key).toBe('59-69');
    expect(new Set(held.map((each) => each.key)).size).toBe(FEED_MAX);
  });
});
