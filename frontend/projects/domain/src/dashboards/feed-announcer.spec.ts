import { ANNOUNCE_MS, FeedAnnouncer, newItemsSummary } from '../public-api';

// L2-107 AC7: the summary's words, one card or two.
describe('newItemsSummary', () => {
  it.each([
    [[['Live collection', 1]], '1 new item in Live collection'],
    [[['Live collection', 3]], '3 new items in Live collection'],
    [
      [
        ['Live collection', 3],
        ['Events as they arrive', 1],
      ],
      '3 new items in Live collection; 1 new item in Events as they arrive',
    ],
  ] as const)('%o reads %s', (counts, words) => {
    expect(newItemsSummary(new Map(counts))).toBe(words);
  });
});

describe('FeedAnnouncer', () => {
  let said: string[];
  let announcer: FeedAnnouncer;
  beforeEach(() => {
    vi.useFakeTimers();
    said = [];
    announcer = new FeedAnnouncer((summary) => said.push(summary));
  });
  afterEach(() => {
    announcer.destroy();
    vi.useRealTimers();
  });

  it('announces the first arrivals at once', () => {
    announcer.arrived('Live collection', 3);
    expect(said).toEqual(['3 new items in Live collection']);
  });

  it('sums what arrives within 30 s into one summary when they are up', () => {
    announcer.arrived('Live collection', 3);
    vi.advanceTimersByTime(3000);
    announcer.arrived('Live collection', 1);
    vi.advanceTimersByTime(3000);
    announcer.arrived('Live collection', 1);
    vi.advanceTimersByTime(ANNOUNCE_MS - 6001);
    expect(said).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(said).toEqual(['3 new items in Live collection', '2 new items in Live collection']);
  });

  it('announces at once again after a quiet 30 s, and never for none', () => {
    announcer.arrived('Live collection', 1);
    announcer.arrived('Live collection', 0);
    vi.advanceTimersByTime(ANNOUNCE_MS);
    announcer.arrived('Live collection', 2);
    expect(said).toEqual(['1 new item in Live collection', '2 new items in Live collection']);
  });

  it('says nothing once destroyed', () => {
    announcer.arrived('Live collection', 1);
    announcer.arrived('Live collection', 1);
    announcer.destroy();
    vi.advanceTimersByTime(ANNOUNCE_MS);
    expect(said).toHaveLength(1);
    expect(vi.getTimerCount()).toBe(0);
  });
});
