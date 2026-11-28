import { metricChange, metricWindowLabel } from '../public-api';

// The words of a metric card (Card catalogue and data design, L2-102 AC4), one case per row.
describe('metricWindowLabel', () => {
  it.each([
    ['new_articles', '24h', 'Last 24 hours'],
    ['articles_published', '7d', 'Last 7 days'],
    ['failed_runs', '30d', 'Last 30 days'],
    ['api_requests', '24h', 'Last 24 hours'],
    ['upcoming_events', '30d', 'Next 30 days'],
    ['upcoming_events', '7d', 'Next 7 days'],
    ['needs_review', null, 'Now'],
    ['failing_sources', null, 'Now'],
  ] as const)('%s over %s reads %s', (name, window, label) => {
    expect(metricWindowLabel(name, window)).toBe(label);
  });
});

describe('metricChange', () => {
  it.each([
    [59, 47, '24h', 'up', 'Up 12 on the previous 24 hours'],
    [18_240, 19_452, '24h', 'down', 'Down 1,212 on the previous 24 hours'],
    [23, 19, '30d', 'up', 'Up 4 on the previous 30 days'],
    [6, 6, '7d', 'none', 'No change on the previous 7 days'],
    [0, 0, '24h', 'none', 'No change on the previous 24 hours'],
  ] as const)('%i after %i over %s is %s: %s', (value, previous, window, direction, text) => {
    expect(metricChange(value, previous, window)).toEqual({ direction, text });
  });

  it('has no change for a count now, which has no previous value', () => {
    expect(metricChange(6, null, null)).toBeNull();
  });
});
