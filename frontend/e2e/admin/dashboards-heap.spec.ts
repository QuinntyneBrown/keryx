// Acceptance Test
// Traces to: L2-111 AC2; L2-089 AC1, AC2
// Description: Opening and leaving the default dashboard 20 times keeps a steady heap: after
// garbage collection nothing of the screen survives leaving (its pool, and no detached DOM), and
// the JavaScript object heap stays within 10 % of its size after the second visit. Run on
// request: KX_SWEEPS=1 npx playwright test --grep @sweep.

import { expect, test } from '../fixtures/test';
import { answerDashboards } from '../fixtures/dashboards';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';
import { OverviewPage } from '../page-objects/admin/overview.page';

const VISITS = 20;
// One per visit while the screen is open; none once it is left.
const SCREEN_CLASSES = ['RequestPool'];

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
        expect((await screen.heapAfterCollection(SCREEN_CLASSES)).instances).toEqual({
          RequestPool: 1,
        });
      }
      await overview.navLink.click();
      await expect(overview.heading).toHaveText('Overview');
      heaps.push(await screen.heapAfterCollection(SCREEN_CLASSES));
    }

    const second = heaps[1];
    const last = heaps[VISITS - 1];
    const growth = (from: number, to: number) => `${(((to - from) / from) * 100).toFixed(1)} %`;
    const summary =
      `objects ${second.objects} → ${last.objects} B (${growth(second.objects, last.objects)}); ` +
      `V8 used ${second.used} → ${last.used} B (${growth(second.used, last.used)})`;
    test.info().annotations.push({ type: 'heap', description: summary });
    console.log(`heap after visit 2 and visit ${VISITS}: ${summary}`);

    expect(last.instances).toEqual({ RequestPool: 0 });
    expect(last.detached).toBe(0);
    expect(last.objects).toBeLessThanOrEqual(second.objects * 1.1);
  });
});
