import { cardTitle } from '../public-api';

// The made titles of the card catalogue (Card catalogue and data design), one case per row.
describe('cardTitle', () => {
  it.each([
    ['latest_event', { order: 'next_to_start', region: 'any' }, 'Next event'],
    ['latest_event', { order: 'newest_collected' }, 'Newest event'],
    ['events_list', { range: '7d', count: 5 }, 'Upcoming events · 7 days'],
    ['events_list', { range: '30d' }, 'Upcoming events · 30 days'],
    ['events_list', { range: '90d' }, 'Upcoming events · 90 days'],
    ['metric', { metric: 'new_articles', window: '24h' }, 'New articles · 24 hours'],
    ['metric', { metric: 'articles_published', window: '7d' }, 'Articles published · 7 days'],
    ['metric', { metric: 'upcoming_events', window: '30d' }, 'Upcoming events · 30 days'],
    ['metric', { metric: 'api_requests', window: '24h' }, 'API requests · 24 hours'],
    ['metric', { metric: 'failed_runs', window: '30d' }, 'Failed runs · 30 days'],
    ['metric', { metric: 'needs_review' }, 'Needs review'],
    ['metric', { metric: 'failing_sources' }, 'Failing sources'],
    ['run_status', {}, 'Collection'],
    ['live_feed', { show: 'all' }, 'Live collection'],
    ['source_health', { count: 5 }, 'Failing sources'],
    ['latest_articles', { count: 5, status: 'any' }, 'Latest articles'],
    ['latest_articles', { status: 'needs_review' }, 'Latest articles · Needs review'],
    ['latest_articles', { status: 'published' }, 'Latest articles · Published'],
    ['latest_articles', { status: 'hidden' }, 'Latest articles · Hidden'],
  ] as const)('%s %j reads %s', (type, settings, title) => {
    expect(cardTitle({ type, title: null, settings })).toBe(title);
  });

  // A source feed is made its source's name, which the dashboard read gives (decision 22).
  it.each([
    [{ source_name: 'Grace Barbell Club' }, 'Grace Barbell Club'],
    [{}, 'Source feed'],
  ] as const)('a source feed %j reads %s', (named, title) => {
    expect(
      cardTitle({ type: 'source_feed', title: null, settings: { source: 'src_1' }, ...named }),
    ).toBe(title);
  });

  it('reads the title staff gave a card in place of its made title', () => {
    expect(
      cardTitle({ type: 'metric', title: 'Sunday sign-ups', settings: { metric: 'new_articles' } }),
    ).toBe('Sunday sign-ups');
  });
});
