// Acceptance Test
// Traces to: L2-102 AC4; L2-106 AC1, AC5; L2-111 AC1
// Description: Each metric card of the dashboard reads its own data by the dashboard's and card's
// ids, with no query of its own, and shows its number, its window and its change in words; a
// count now reads "Now" with no change.

import { expect, test } from '../fixtures/test';
import {
  answerDashboards,
  CARD_DATA,
  cardIdOf,
  defaultCardData,
  metricData,
  MY_DASHBOARD_ID,
} from '../fixtures/dashboards';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';

test.describe('Dashboards metric cards', () => {
  test('shows each metric with its window and its change in words', async ({ page, api }) => {
    answerDashboards(api);
    const requested: string[] = [];
    api.on('GET', CARD_DATA, (request) => {
      requested.push(new URL(request.url()).pathname + new URL(request.url()).search);
      return { json: defaultCardData()[cardIdOf(request.url())] };
    });
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    await expect(screen.metricValue('New articles · 24 hours')).toHaveText('59');
    await expect(screen.metricWindow('New articles · 24 hours')).toHaveText('Last 24 hours');
    await expect(screen.metricChange('New articles · 24 hours')).toHaveText(
      'Up 12 on the previous 24 hours',
    );
    await expect(screen.metricValue('Needs review')).toHaveText('6');
    await expect(screen.metricWindow('Needs review')).toHaveText('Now');
    await expect(screen.metricChange('Needs review')).toHaveCount(0);
    // The last row sits at the fold; a card loads when it is seen (L2-106 AC6).
    await screen.reveal('Upcoming events · 30 days');
    await expect(screen.metricValue('Upcoming events · 30 days')).toHaveText('23');
    await expect(screen.metricWindow('Upcoming events · 30 days')).toHaveText('Next 30 days');
    await expect(screen.metricChange('Upcoming events · 30 days')).toHaveText(
      'Up 4 on the previous 30 days',
    );
    await expect(screen.metricValue('API requests · 24 hours')).toHaveText('18,240');
    await expect(screen.metricChange('API requests · 24 hours')).toHaveText(
      'Down 1,212 on the previous 24 hours',
    );
    // Each card asks by its ids alone; the server reads its saved settings (L2-106 AC1). The
    // other built types in view ask too, each once.
    expect(requested).toEqual(
      expect.arrayContaining(
        ['crd_n3wart1cl002', 'crd_r3v13wcnt003', 'crd_upc0m1ng3008', 'crd_ap1r3qu3st09'].map(
          (card) => `/admin/v1/dashboards/${MY_DASHBOARD_ID}/cards/${card}/data`,
        ),
      ),
    );
    expect(requested.every((path) => CARD_DATA.test(path))).toBe(true);
    expect(new Set(requested).size).toBe(requested.length);
  });

  test('reads no change in words when the number is the same', async ({ page, api }) => {
    answerDashboards(api);
    api.on('GET', CARD_DATA, (request) => {
      const card = cardIdOf(request.url());
      return {
        json:
          card === 'crd_n3wart1cl002'
            ? metricData(card, 'new_articles', 0, 0, '24h')
            : defaultCardData()[card],
      };
    });
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    await expect(screen.metricValue('New articles · 24 hours')).toHaveText('0');
    await expect(screen.metricChange('New articles · 24 hours')).toHaveText(
      'No change on the previous 24 hours',
    );
  });
});
