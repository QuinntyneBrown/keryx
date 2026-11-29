import { emptyFeed, feedCaption, feedItemWords } from '../public-api';

const NOW = new Date('2026-11-28T14:46:00Z'); // Saturday 9:46 AM in Toronto
const RUNNING = { id: 'run_2419', started_at: '2026-11-28T14:46:00Z', running: true };
const LAST = { id: 'run_2418', started_at: '2026-11-28T11:00:00Z', running: false };

// A live feed's caption, by its run (L2-102 AC2, the default and running mocks).
describe('feedCaption', () => {
  it.each([
    [RUNNING, { run: 'run_2419', text: 'storing as it collects' }],
    [LAST, { run: null, text: 'No collection running · last run today, 6:00 AM' }],
    [
      { ...LAST, started_at: '2026-11-27T23:00:00Z' },
      { run: null, text: 'No collection running · last run yesterday, 6:00 PM' },
    ],
    [
      { ...LAST, started_at: '2026-11-20T11:00:00Z' },
      { run: null, text: 'No collection running · last run Fri, Nov 20, 6:00 AM' },
    ],
    [null, null],
  ] as const)('%o reads %o', (run, words) => {
    expect(feedCaption(run, NOW)).toEqual(words);
  });
});

// One item: its time in Toronto, its title (or "Untitled post") and its kind and source.
describe('feedItemWords', () => {
  it.each([
    [
      { kind: 'article', title: 'Temple Fit adds classes', at: '2026-11-28T14:49:10Z' },
      { time: '9:49 AM', title: 'Temple Fit adds classes', meta: 'Article · Temple Fit' },
    ],
    [
      { kind: 'event', title: 'Advent walk', at: '2026-11-28T11:03:05Z' },
      { time: '6:03 AM', title: 'Advent walk', meta: 'Event · Temple Fit' },
    ],
    [
      { kind: 'article', title: null, at: '2026-11-28T11:01:00Z' },
      { time: '6:01 AM', title: 'Untitled post', meta: 'Article · Temple Fit' },
    ],
  ] as const)('%o reads %o', (fields, words) => {
    expect(feedItemWords({ key: 'k', source_name: 'Temple Fit', ...fields })).toEqual(words);
  });
});

// Why it is empty, by its run (L2-106 AC4).
describe('emptyFeed', () => {
  it.each([
    [
      null,
      'No collection has run yet',
      'Each article and event shows here as the collection stores it.',
    ],
    [RUNNING, 'Nothing stored yet', 'Each article and event shows here as run_2419 stores it.'],
    [
      LAST,
      'The last run stored nothing new',
      'Each article and event shows here as the next collection stores it.',
    ],
  ] as const)('%o reads %s', (run, title, text) => {
    expect(emptyFeed(run)).toEqual({ title, text });
  });
});
