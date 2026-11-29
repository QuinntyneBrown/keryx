// Acceptance Test
// Traces to: L2-107 AC4; decision 26; ADR 0016
// Description: A metric card is read again 60 seconds after its last answer, not sooner. The
// other card types are not read on a timer: they are read once when the collection run the shell
// follows ends.

import { expect, test } from '../fixtures/test';
import {
  answerDashboards,
  CARD_DATA,
  cardIdOf,
  DASHBOARDS_NOW,
  defaultCardData,
  metricData,
  MY_DASHBOARD_ID,
  runStatusData,
} from '../fixtures/dashboards';
import { overviewRun, overviewStatus } from '../fixtures/overview';
import { runDetail, runningDetail } from '../fixtures/runs';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';
import type { ApiHandlers } from '../fixtures/test';

const METRIC = 'crd_n3wart1cl002';
const METRIC_TITLE = 'New articles · 24 hours';
const EVENT = 'crd_n3xt3v3nt001';
const COLLECTION = 'crd_c0ll3ct10n04';
const STEP_MS = 250;

/**
 * Answers every card, counting each card's reads: the metric answers `value()`, a card in `given`
 * its data there, the rest as usual.
 */
function answerCounted(api: ApiHandlers, value: () => number, given: Record<string, unknown> = {}) {
  const reads: Record<string, number> = {};
  answerDashboards(api);
  api.on('GET', CARD_DATA, (request) => {
    const card = cardIdOf(request.url());
    reads[card] = (reads[card] ?? 0) + 1;
    if (card === METRIC) return { json: metricData(METRIC, 'new_articles', value(), 47, '24h') };
    return { json: given[card] ?? defaultCardData()[card] };
  });
  return reads;
}

test.describe('Dashboards card cadence', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install({ time: DASHBOARDS_NOW });
  });

  test('reads a metric again 60 seconds after its answer', async ({ page, api }) => {
    let value = 59;
    const reads = answerCounted(api, () => value);
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await expect(screen.metricValue(METRIC_TITLE)).toHaveText('59');

    value = 61;
    await page.clock.runFor(59_000);
    expect(reads[METRIC]).toBe(1);
    await expect(async () => {
      await page.clock.runFor(STEP_MS);
      await expect(screen.metricValue(METRIC_TITLE)).toHaveText('61', { timeout: 0 });
    }).toPass({ intervals: [0], timeout: 15_000 });
    expect(reads[METRIC]).toBe(2);
  });

  test('reads the other types once when a run ends, and not on a timer', async ({ page, api }) => {
    // The collection card names run_2419 in progress, which the shell's watcher then follows.
    const reads = answerCounted(api, () => 59, {
      [COLLECTION]: runStatusData(
        COLLECTION,
        overviewStatus({
          current_run: overviewRun({
            id: 'run_2419',
            started_at: '2026-11-28T14:46:00Z',
            finished_at: null,
            duration_ms: null,
            outcome: 'running',
          }),
        }),
      ),
    });
    let detail = runningDetail();
    api.on('GET', '/admin/v1/runs/run_2419', () => ({ json: detail }));
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await expect(screen.eventCard('Next event').title).toBeVisible();

    // Ten minutes pass with the run in progress: the event card is not read again.
    await page.clock.runFor(10 * 60_000);
    expect(reads[EVENT]).toBe(1);

    // The run ends: the event card is read once. The collection card's next answer is late and
    // still names the run in progress; the watcher, having seen it end, does not follow it again.
    detail = runDetail('run_2419', { outcome: 'completed', finished_at: '2026-11-28T14:57:00Z' });
    await expect(async () => {
      await page.clock.runFor(STEP_MS);
      expect(reads[EVENT]).toBe(2);
    }).toPass({ intervals: [0], timeout: 15_000 });
    await page.clock.runFor(10 * 60_000);
    expect(reads[EVENT]).toBe(2);
  });
});
