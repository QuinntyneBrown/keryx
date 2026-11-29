// Acceptance Test
// Traces to: L2-111 AC2; L2-107 AC2; L2-089 AC1, AC2
// Description: Opening and leaving the default dashboard 20 times keeps a steady heap: after
// garbage collection nothing of the screen survives leaving (its pool, schedule and announcer, and
// no detached DOM), and the JavaScript object heap stays within 10 % of its size after the second
// visit. Left open for an hour with a collection storing items, the live cards read on their
// cadences and the heap stays within 10 % of its size after the first minute, the live feed
// holding its 50 newest items. Run on request: KX_SWEEPS=1 npx playwright test --grep @sweep.

import { expect, test } from '../fixtures/test';
import {
  answerDashboards,
  CARD_DATA,
  cardIdOf,
  DASHBOARDS_NOW,
  defaultCardData,
  feedItem,
  liveFeedData,
  MY_DASHBOARD_ID,
  RUNNING_FEED_RUN,
  runStatusData,
} from '../fixtures/dashboards';
import { overviewRun, overviewStatus } from '../fixtures/overview';
import { runningDetail } from '../fixtures/runs';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';
import { OverviewPage } from '../page-objects/admin/overview.page';

const VISITS = 20;
// One per visit while the screen is open; none once it is left.
const SCREEN_CLASSES = ['RequestPool', 'LiveSchedule', 'FeedAnnouncer'];
const OPEN = { RequestPool: 1, LiveSchedule: 1, FeedAnnouncer: 1 };
const LEFT = { RequestPool: 0, LiveSchedule: 0, FeedAnnouncer: 0 };
const growth = (from: number, to: number) => `${(((to - from) / from) * 100).toFixed(1)} %`;

test.describe('Dashboards heap', { tag: '@sweep' }, () => {
  test('keeps a steady heap over 20 visits to the default dashboard', async ({ page, api }) => {
    // Class names are kept only by `ng serve`; the production build minifies them.
    test.skip(process.env['KX_SERVE_BUILT'] === '1', 'needs class names: run against ng serve');
    test.setTimeout(180_000);
    // Tall enough that every card comes into view and loads its view and data on each visit.
    await page.setViewportSize({ width: 1280, height: 1400 });
    answerDashboards(api);
    const overview = new OverviewPage(page);
    const screen = new DashboardsPage(page);
    await overview.open();
    await expect(overview.heading).toHaveText('Overview');

    const heaps: Awaited<ReturnType<DashboardsPage['heapAfterCollection']>>[] = [];
    for (let visit = 1; visit <= VISITS; visit += 1) {
      await screen.navLink.click();
      await expect(screen.metricValue('API requests · 24 hours')).toHaveText('18,240');
      await expect(screen.eventCard('Next event').title).toBeVisible();
      if (visit === VISITS) {
        // The count is honest: the class is in the heap while the screen is open.
        expect((await screen.heapAfterCollection(SCREEN_CLASSES)).instances).toEqual(OPEN);
      }
      await overview.navLink.click();
      await expect(overview.heading).toHaveText('Overview');
      heaps.push(await screen.heapAfterCollection(SCREEN_CLASSES));
    }

    const second = heaps[1];
    const last = heaps[VISITS - 1];
    const summary =
      `objects ${second.objects} → ${last.objects} B (${growth(second.objects, last.objects)}); ` +
      `V8 used ${second.used} → ${last.used} B (${growth(second.used, last.used)})`;
    test.info().annotations.push({ type: 'heap', description: summary });
    console.log(`heap after visit 2 and visit ${VISITS}: ${summary}`);

    expect(last.instances).toEqual(LEFT);
    expect(last.detached).toBe(0);
    expect(last.objects).toBeLessThanOrEqual(second.objects * 1.1);
  });

  test('keeps a steady heap with the dashboard open for an hour of a running collection', async ({
    page,
    api,
  }) => {
    test.skip(process.env['KX_SERVE_BUILT'] === '1', 'needs class names: run against ng serve');
    test.setTimeout(30 * 60_000);
    await page.clock.install({ time: DASHBOARDS_NOW });
    await page.setViewportSize({ width: 1280, height: 1400 });
    // The run stores three items before each read of the live feed; the API serves the 50 newest.
    let stored = 0;
    const feed = () =>
      Array.from({ length: Math.min(stored, 50) }, (_, index) => {
        const n = stored - index;
        return feedItem({
          key: `h${String(n).padStart(15, '0')}`,
          title: `Hour item ${n}`,
          at: new Date(DASHBOARDS_NOW.getTime() + n * 1000).toISOString(),
        });
      });
    const reads: Record<string, number> = {};
    answerDashboards(api);
    api.on('GET', CARD_DATA, (request) => {
      const card = cardIdOf(request.url());
      reads[card] = (reads[card] ?? 0) + 1;
      if (card === 'crd_l1v3f33d0006') {
        stored += 3;
        return { json: liveFeedData(card, RUNNING_FEED_RUN, feed()) };
      }
      if (card === 'crd_c0ll3ct10n04') {
        const current = overviewRun({
          id: 'run_2419',
          started_at: '2026-11-28T14:46:00Z',
          finished_at: null,
          duration_ms: null,
          outcome: 'running',
        });
        return { json: runStatusData(card, overviewStatus({ current_run: current })) };
      }
      return { json: defaultCardData()[card] };
    });
    let runReads = 0;
    api.on('GET', '/admin/v1/runs/run_2419', () => {
      runReads += 1;
      return { json: runningDetail({ sources_checked: 38 + (runReads % 26) }) };
    });
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await expect(screen.liveFeed('Live collection').items.first()).toBeVisible();

    /** Runs the clock to `minute`, three seconds at a time, each step's reads answered. */
    let at = 0;
    const runTo = async (minute: number) => {
      for (; at < minute * 60_000; at += 3000) {
        const before = reads['crd_l1v3f33d0006'];
        await page.clock.runFor(3000);
        await expect(async () => {
          await page.clock.runFor(10);
          expect(reads['crd_l1v3f33d0006']).toBeGreaterThan(before);
        }).toPass({ intervals: [0], timeout: 10_000 });
      }
    };

    await runTo(1);
    const minute = await screen.heapAfterCollection(SCREEN_CLASSES);
    await runTo(60);
    const hour = await screen.heapAfterCollection(SCREEN_CLASSES);
    await expect(screen.liveFeed('Live collection').items).toHaveCount(50);

    const summary =
      `objects ${minute.objects} → ${hour.objects} B (${growth(minute.objects, hour.objects)}); ` +
      `V8 used ${minute.used} → ${hour.used} B (${growth(minute.used, hour.used)}); ` +
      `${reads['crd_l1v3f33d0006']} live feed reads, ${runReads} run reads, ` +
      `${reads['crd_n3wart1cl002']} reads of one metric`;
    test.info().annotations.push({ type: 'heap', description: summary });
    console.log(`heap after minute 1 and minute 60: ${summary}`);

    expect(hour.instances).toEqual(OPEN);
    expect(hour.detached).toBe(0);
    expect(hour.objects).toBeLessThanOrEqual(minute.objects * 1.1);
    // A metric read every 60 s: about 60 in the hour, not one per live read.
    expect(reads['crd_n3wart1cl002']).toBeGreaterThanOrEqual(55);
    expect(reads['crd_n3wart1cl002']).toBeLessThanOrEqual(65);
  });
});
