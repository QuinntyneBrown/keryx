import { dashboardCountLabel } from '../public-api';

// The switcher's count after the dashboard's name (L2-100 AC6).
describe('dashboardCountLabel', () => {
  it.each([
    [1, '· 1 dashboard'],
    [2, '· 2 dashboards'],
    [20, '· 20 dashboards'],
  ] as const)('%i reads %s', (count, words) => {
    expect(dashboardCountLabel(count)).toBe(words);
  });
});
