// Acceptance Test
// Traces to: L2-102 AC2; L2-106 AC4; L2-043 AC1–AC5; L2-100 AC2 ("Collection")
// Description: The "Collection" card reads Overview's status in Overview's words: the last run's
// outcome, time, length and id, or the run in progress with how far it has got, and the next run
// with its countdown. Before any run it names the next one.

import { expect, test } from '../fixtures/test';
import {
  answerDashboards,
  CARD_DATA,
  cardIdOf,
  DASHBOARDS_NOW,
  defaultCardData,
  MY_DASHBOARD_ID,
  runStatusData,
} from '../fixtures/dashboards';
import { overviewRun, overviewStatus } from '../fixtures/overview';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';

const TITLE = 'Collection';
const CARD = 'crd_c0ll3ct10n04';

test.describe('Dashboards collection card', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(DASHBOARDS_NOW);
  });

  function answerRun(api: Parameters<typeof answerDashboards>[0], data: unknown) {
    answerDashboards(api);
    api.on('GET', CARD_DATA, (request) => {
      const card = cardIdOf(request.url());
      return { json: card === CARD ? data : defaultCardData()[card] };
    });
  }

  test('reads the last run and the next one in Overview’s words', async ({ page, api }) => {
    answerRun(api, runStatusData(CARD));
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    const run = screen.runCard(TITLE);

    await expect(run.eyebrow).toHaveText('Last run');
    await expect(run.headline).toHaveText('Completed with 2 failing sources');
    await expect(run.meta).toHaveText('Today, 6:00 AM · took 4m 12s · run_2418');
    await expect(run.reference).toHaveText('run_2418');
    await expect(run.icon).toHaveAttribute('data-tone', 'warning');
    await expect(run.next).toHaveText(/Next run\s*12:00 PM\s*in 2h 14m/);
    await expect(run.progress).toHaveCount(0);
  });

  test('reads the run in progress with how far it has got', async ({ page, api }) => {
    const current = overviewRun({
      id: 'run_2419',
      started_at: '2026-11-28T14:43:00Z',
      finished_at: null,
      duration_ms: null,
      outcome: 'running',
      sources_checked: 38,
    });
    answerRun(api, runStatusData(CARD, overviewStatus({ current_run: current })));
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    const run = screen.runCard(TITLE);

    await expect(run.eyebrow).toHaveText('Current run');
    await expect(run.headline).toHaveText('Collecting news now…');
    await expect(run.meta).toHaveText('Started 9:43 AM · 38 of 64 sources checked');
    await expect(run.reference).toHaveCount(0);
    await expect(run.progress).toHaveAttribute('aria-valuenow', '38');
    await expect(run.progress).toHaveAttribute('aria-valuemax', '64');
  });

  test('names the next run before any has run', async ({ page, api }) => {
    answerRun(api, runStatusData(CARD, overviewStatus({ last_run: null, has_runs: false })));
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    await expect(screen.cardState(TITLE)).toHaveText('No collection is running · next at 12:00 PM');
    await expect(screen.cardStateText(TITLE)).toHaveText(
      'Runs show here once the first collection has run.',
    );
  });
});
