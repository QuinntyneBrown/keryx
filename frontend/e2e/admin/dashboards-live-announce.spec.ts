// Acceptance Test
// Traces to: L2-107 AC7; L2-110 AC4; decision 26
// Description: New items on the live collection card are announced politely through the page's
// status region as one summary ("3 new items in Live collection"), at most once every 30 seconds;
// items that arrive meanwhile are summed into the next summary, not announced one by one. The
// list itself is not a live region.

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
  runningFeed,
} from '../fixtures/dashboards';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';

const TITLE = 'Live collection';
const CARD = 'crd_l1v3f33d0006';
const STEP_MS = 250;

/** A new item stored `n` seconds after 9:50 AM. */
function arrived(n: number) {
  return feedItem({
    key: `a${String(n).padStart(15, '0')}`,
    title: `Arrival ${n}`,
    at: new Date(Date.parse('2026-11-28T14:50:00Z') + n * 1000).toISOString(),
  });
}

test.describe('Dashboards live collection announcements', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install({ time: DASHBOARDS_NOW });
  });

  test('announces one summary at most every 30 seconds', async ({ page, api }) => {
    let items = runningFeed();
    answerDashboards(api);
    api.on('GET', CARD_DATA, (request) => {
      const card = cardIdOf(request.url());
      if (card !== CARD) return { json: defaultCardData()[card] };
      return { json: liveFeedData(CARD, RUNNING_FEED_RUN, items) };
    });
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);
    const feed = screen.liveFeed(TITLE);
    await expect(feed.items).toHaveCount(5);
    // The first read is what the card holds, not news.
    await expect(screen.announcement).toHaveText('');

    // Three items arrive: one summary.
    items = [arrived(3), arrived(2), arrived(1), ...runningFeed()];
    await expect(async () => {
      await page.clock.runFor(STEP_MS);
      await expect(screen.announcement).toHaveText('3 new items in Live collection', {
        timeout: 0,
      });
    }).toPass({ intervals: [0], timeout: 15_000 });
    const first = await page.evaluate(() => Date.now());

    // Two more arrive within the 30 seconds: they are shown, and not announced yet.
    items = [arrived(5), arrived(4), ...items];
    await expect(async () => {
      await page.clock.runFor(STEP_MS);
      await expect(feed.items).toHaveCount(10, { timeout: 0 });
    }).toPass({ intervals: [0], timeout: 15_000 });
    await expect(screen.announcement).toHaveText('3 new items in Live collection');
    await page.clock.runFor(first + 29_000 - (await page.evaluate(() => Date.now())));
    await expect(screen.announcement).toHaveText('3 new items in Live collection');

    // Once 30 seconds have passed since the summary, the two are announced as one.
    await expect(async () => {
      await page.clock.runFor(STEP_MS);
      await expect(screen.announcement).toHaveText('2 new items in Live collection', {
        timeout: 0,
      });
    }).toPass({ intervals: [0], timeout: 15_000 });
    const second = await page.evaluate(() => Date.now());
    expect(second - first).toBeGreaterThanOrEqual(30_000);
    expect(second - first).toBeLessThanOrEqual(31_000);
    await expect(feed.list).toHaveAttribute('aria-live', 'off');
  });
});
