// Acceptance Test
// Traces to: L2-107 AC3; L2-043 AC3; L2-058 AC2; decision 26; ADR 0016
// Description: The "Collection" card follows a run: a run that starts shows within 5 seconds; while
// it runs, the card takes the shell's watcher's reads of it, so the run is read by one poll and the
// card's data is not read meanwhile; when the run ends, the card reads its end within 5 seconds.
// Its countdown to the next run follows the shell's clock.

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
import { runDetail, runningDetail } from '../fixtures/runs';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';
import type { ApiHandlers } from '../fixtures/test';
import type { Page } from '@playwright/test';

const TITLE = 'Collection';
const CARD = 'crd_c0ll3ct10n04';
const STEP_MS = 250;

/** run_2419, in progress since 9:46 AM with `checked` of 64 sources checked. */
function current(checked: number) {
  return overviewRun({
    id: 'run_2419',
    started_at: '2026-11-28T14:46:00Z',
    finished_at: null,
    duration_ms: null,
    outcome: 'running',
    added: 21,
    sources_ok: checked,
    sources_checked: checked,
    sources_total: 64,
  });
}

/** run_2419 completed at 9:50 AM, with nothing failing. */
const ENDED = overviewRun({
  id: 'run_2419',
  started_at: '2026-11-28T14:46:00Z',
  finished_at: '2026-11-28T14:50:12Z',
  duration_ms: 252_000,
  outcome: 'completed',
  sources_failed: 0,
});

/** Answers the collection card with `status` (read each time), counting its reads. */
function answerCard(api: ApiHandlers, status: () => Record<string, unknown>) {
  const reads = { count: 0 };
  answerDashboards(api);
  api.on('GET', CARD_DATA, (request) => {
    const card = cardIdOf(request.url());
    if (card !== CARD) return { json: defaultCardData()[card] };
    reads.count += 1;
    return { json: runStatusData(CARD, status()) };
  });
  return reads;
}

/** Steps the clock until `check` passes, returning how long it took. */
async function within(page: Page, check: () => Promise<void>): Promise<number> {
  let waited = 0;
  await expect(async () => {
    await page.clock.runFor(STEP_MS);
    waited += STEP_MS;
    await check();
  }).toPass({ intervals: [0], timeout: 15_000 });
  return waited;
}

test.describe('Dashboards collection card, live', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install({ time: DASHBOARDS_NOW });
  });

  test('shows a run that starts within 5 seconds', async ({ page, api }) => {
    let status = overviewStatus();
    answerCard(api, () => status);
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    const run = screen.runCard(TITLE);
    await expect(run.eyebrow).toHaveText('Last run');

    status = overviewStatus({ current_run: current(38) });
    const waited = await within(page, () =>
      expect(run.eyebrow).toHaveText('Current run', { timeout: 0 }),
    );

    expect(waited).toBeLessThanOrEqual(5000);
    await expect(run.meta).toHaveText('Started 9:46 AM · 38 of 64 sources checked');
  });

  test('takes the watcher’s reads while the run is in progress, and reads its end', async ({
    page,
    api,
  }) => {
    let status = overviewStatus({ current_run: current(38) });
    const cardReads = answerCard(api, () => status);
    let detail = runningDetail({ added: 30, sources_ok: 50, sources_checked: 52 });
    let runReads = 0;
    api.on('GET', '/admin/v1/runs/run_2419', () => {
      runReads += 1;
      return { json: detail };
    });
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    const run = screen.runCard(TITLE);
    await expect(run.meta).toHaveText('Started 9:46 AM · 38 of 64 sources checked');
    const first = cardReads.count;

    // The watcher reads the run: the card advances within 5 seconds, from that read alone.
    const waited = await within(page, () =>
      expect(run.meta).toHaveText('Started 9:46 AM · 52 of 64 sources checked', { timeout: 0 }),
    );
    expect(waited).toBeLessThanOrEqual(5000);
    await expect(run.progress).toHaveAttribute('aria-valuenow', '52');
    const once = runReads;
    await within(page, async () => expect(runReads).toBeGreaterThanOrEqual(once + 2));
    expect(cardReads.count).toBe(first);

    // The run ends: the card reads its end within 5 seconds.
    status = overviewStatus({ last_run: ENDED });
    detail = runDetail('run_2419', {
      outcome: 'completed',
      finished_at: '2026-11-28T14:50:12Z',
      duration_ms: 252_000,
    });
    const ended = await within(page, () =>
      expect(run.eyebrow).toHaveText('Last run', { timeout: 0 }),
    );
    expect(ended).toBeLessThanOrEqual(5000);
    await expect(run.meta).toHaveText('Today, 9:46 AM · took 4m 12s · run_2419');
    await expect(run.progress).toHaveCount(0);
  });

  test('counts down to the next run on the shell’s clock', async ({ page, api }) => {
    answerCard(api, () => overviewStatus({ current_run: current(38) }));
    api.on('GET', '/admin/v1/runs/run_2419', () => ({ json: runningDetail() }));
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    const run = screen.runCard(TITLE);
    await expect(run.next).toHaveText(/in 2h 14m/);

    // The card's data is not read while the watcher follows the run; its countdown still moves.
    await page.clock.runFor(60_000);
    await expect(run.next).toHaveText(/in 2h 13m/);
  });
});
