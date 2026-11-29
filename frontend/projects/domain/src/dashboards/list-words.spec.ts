import {
  emptyArticlesList,
  emptyEventsList,
  collectionRun,
  emptyCollection,
  emptySourceHealth,
  emptySourceFeed,
  sourceRemoved,
  failingSourceIssue,
  failingSourceSite,
  formatListStart,
} from '../public-api';

const ZONE = 'America/Toronto';
const NOW = new Date('2026-11-28T14:46:00Z'); // Saturday 9:46 AM in Toronto

// An events-list item's start in the event's own zone, as the mock reads it (decision 22).
describe('formatListStart', () => {
  it.each([
    ['2026-11-28T23:00:00Z', ZONE, 'Today · 6:00 PM'],
    ['2026-11-29T12:00:00Z', ZONE, 'Tomorrow · 7:00 AM'],
    // Two to six days ahead: the weekday alone.
    ['2026-11-30T23:30:00Z', ZONE, 'Mon · 6:30 PM'],
    ['2026-12-04T15:00:00Z', ZONE, 'Fri · 10:00 AM'],
    // A week ahead is the same weekday again: it names its date.
    ['2026-12-05T13:30:00Z', ZONE, 'Sat, Dec 5 · 8:30 AM'],
    ['2027-01-09T15:00:00Z', ZONE, 'Sat, Jan 9, 2027 · 10:00 AM'],
    // In another zone, read in that zone: 6:00 PM in London is 1:00 PM in Toronto.
    ['2026-11-29T18:00:00Z', 'Europe/London', 'Tomorrow · 6:00 PM'],
  ] as const)('%s in %s reads %s', (startsAt, zone, words) => {
    expect(formatListStart(startsAt, zone, NOW)).toBe(words);
  });
});

// What an events-list card with nothing to show says (L2-106 AC4, decision 22).
describe('emptyEventsList', () => {
  it.each([
    ['7d', 'Toronto', 'No upcoming events in Toronto in the next 7 days'],
    ['30d', null, 'No upcoming events in the next 30 days'],
    [
      '90d',
      'Greater Toronto Area',
      'No upcoming events in Greater Toronto Area in the next 90 days',
    ],
  ] as const)('%s in %s reads %s', (range, region, title) => {
    expect(emptyEventsList(range, region)).toEqual({
      title,
      text: 'Events show here as Keryx collects them from its sources.',
    });
  });
});

// What a latest-articles card with nothing to show says, by its status (decision 22).
describe('emptyArticlesList', () => {
  it.each([
    ['any', 'No articles yet'],
    ['needs_review', 'No articles need review'],
    ['published', 'No published articles yet'],
    ['hidden', 'No hidden articles'],
  ] as const)('%s reads %s', (status, title) => {
    expect(emptyArticlesList(status)).toEqual({
      title,
      text: 'Articles show here as Keryx collects them from its sources.',
    });
  });
});

// What a failing-sources card says with none failing (L2-106 AC4).
describe('emptySourceHealth', () => {
  it('reads no failing sources', () => {
    expect(emptySourceHealth()).toEqual({
      title: 'No failing sources',
      text: 'Every source responded in the last run.',
    });
  });
});

// A failing source's own link (L2-112 AC2, AC4, decision 27): its site, named by its host,
// in a new tab; a source with no site, or one that is not http(s), is found in Sources by its kind.
describe('failingSourceSite', () => {
  it.each([
    [
      'rss',
      'https://redeemedrun.ca/feed',
      {
        text: 'Open redeemedrun.ca',
        detail: null,
        href: 'https://redeemedrun.ca/feed',
        external: true,
      },
    ],
    [
      'website',
      'http://www.covenantcycling.ca/spring',
      {
        text: 'Open covenantcycling.ca',
        detail: null,
        href: 'http://www.covenantcycling.ca/spring',
        external: true,
      },
    ],
    [
      'news_query',
      null,
      {
        text: 'Find in Sources',
        detail: ': Grace Barbell Club',
        href: '/sources?kind=news_query',
        external: false,
      },
    ],
    [
      'rss',
      'javascript:alert(1)',
      {
        text: 'Find in Sources',
        detail: ': Grace Barbell Club',
        href: '/sources?kind=rss',
        external: false,
      },
    ],
  ] as const)('a %s source at %s links %o', (kind, site, link) => {
    expect(
      failingSourceSite({ source_name: 'Grace Barbell Club', source_kind: kind, site_url: site }),
    ).toEqual(link);
  });
});

// A failing source as an issue card reads it (L2-045 AC2), with its issue or, muted, without.
describe('failingSourceIssue', () => {
  const NOW_IN_TORONTO = new Date('2026-11-28T14:46:00Z');

  it.each([
    [
      {
        id: 'iss_1',
        run_id: 'run_2418',
        severity: 'error',
        kind: 'source_not_found',
        consecutive_runs: 1,
        since: '2026-11-28T11:01:00Z',
      },
      {
        severity: 'error',
        severityWord: 'Error:',
        title: 'Feed returned 404',
        meta: 'Today, 6:01 AM',
        href: '/runs?run=run_2418',
      },
    ],
    [
      {
        id: 'iss_2',
        run_id: 'run_2418',
        severity: 'error',
        kind: 'source_timeout',
        consecutive_runs: 4,
        since: '2026-11-27T11:00:00Z',
      },
      {
        severity: 'error',
        severityWord: 'Error:',
        title: 'Source timed out',
        meta: '4 runs in a row · since Yesterday, 6:00 AM',
        href: '/runs?run=run_2418',
      },
    ],
    [
      null,
      {
        severity: 'warning',
        severityWord: 'Warning:',
        title: 'Issue muted',
        meta: 'Still failing',
        href: null,
      },
    ],
  ] as const)('%j reads %j', (issue, words) => {
    expect(failingSourceIssue(issue, NOW_IN_TORONTO)).toEqual(words);
  });
});

// The collection card reads Overview's status in its own words (L2-043 AC1-AC4, L2-106 AC4).
describe('collectionRun', () => {
  const NOW = new Date('2026-11-28T14:46:00Z');
  const run = {
    id: 'run_2418',
    started_at: '2026-11-28T11:00:00Z',
    finished_at: '2026-11-28T11:04:12Z',
    duration_ms: 252_000,
    outcome: 'completed_with_issues' as const,
    failure_code: null,
    added: 47,
    sources_ok: 62,
    sources_checked: 64,
    sources_total: 64,
  };
  const status = {
    last_run: run,
    current_run: null,
    has_sources: true,
    has_runs: true,
    next_run_at: '2026-11-28T17:00:00Z',
    time_zone: 'America/Toronto',
  };

  it('reads the last run with its time, length and id, and the next run', () => {
    expect(collectionRun(status, NOW)).toEqual({
      tone: 'warning',
      eyebrow: 'Last run',
      headline: 'Completed with 2 failing sources',
      meta: 'Today, 6:00 AM · took 4m 12s',
      reference: 'run_2418',
      progress: null,
      next: { time: '12:00 PM', countdown: 'in 2h 14m' },
    });
  });

  it('reads the run in progress over the last one, with how far it has got', () => {
    const current = {
      ...run,
      id: 'run_2419',
      started_at: '2026-11-28T14:43:00Z',
      finished_at: null,
      duration_ms: null,
      outcome: 'running' as const,
      sources_checked: 38,
    };
    expect(collectionRun({ ...status, current_run: current }, NOW)).toEqual({
      tone: 'info',
      eyebrow: 'Current run',
      headline: 'Collecting news now…',
      meta: 'Started 9:43 AM · 38 of 64 sources checked',
      reference: null,
      progress: { label: 'Sources checked', value: 38, max: 64 },
      next: { time: '12:00 PM', countdown: 'in 2h 14m' },
    });
  });

  it('reads nothing before any run', () => {
    expect(collectionRun({ ...status, last_run: null, has_runs: false }, NOW)).toBeNull();
  });
});

describe('emptyCollection', () => {
  it('names the next run in the schedule’s zone', () => {
    expect(emptyCollection('2026-11-28T17:00:00Z', 'America/Toronto')).toEqual({
      title: 'No collection is running · next at 12:00 PM',
      text: 'Runs show here once the first collection has run.',
    });
  });
});

// A source feed card with no items, and once its source is removed (L2-106 AC4, L2-102 AC6).
describe('source feed words', () => {
  it('names the source with no items', () => {
    expect(emptySourceFeed('Grace Barbell Club')).toEqual({
      title: 'No items from Grace Barbell Club yet',
      text: 'Its articles show here as Keryx collects them.',
    });
  });

  it('says the source was removed', () => {
    expect(sourceRemoved()).toEqual({
      title: 'This card’s source was removed',
      text: 'Pick another source, or remove the card.',
    });
  });
});
