// Acceptance Test
// Traces to: L2-107 AC1, AC2; L2-106 AC7; ADR 0016; ADR 0026
// Description: While a collection runs, the "Live collection" card is read again 3 seconds after
// each answer, so an item the run stores appears at its top within 5 seconds without a reload. It
// merges each answer into what it holds, keeps its 50 newest items and releases the rest, and
// never asks again before the last answer is in.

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
import type { ApiHandlers, ApiReply } from '../fixtures/test';

const TITLE = 'Live collection';
const CARD = 'crd_l1v3f33d0006';
const STEP_MS = 250;

/** Answers the live feed with `answer` (read each time), counting its reads; the rest as usual. */
function answerFeed(api: ApiHandlers, answer: () => ApiReply | Promise<ApiReply>) {
  const reads = { count: 0 };
  answerDashboards(api);
  api.on('GET', CARD_DATA, (request) => {
    const card = cardIdOf(request.url());
    if (card !== CARD) return { json: defaultCardData()[card] };
    reads.count += 1;
    return answer();
  });
  return reads;
}

/** Item `n` of a long run, stored `n` seconds after 9:46 AM: the higher, the newer. */
function numbered(n: number) {
  return feedItem({
    key: `k${String(n).padStart(15, '0')}`,
    title: `Item ${n}`,
    at: new Date(DASHBOARDS_NOW.getTime() + n * 1000).toISOString(),
  });
}

/** Items `from` to `to`, newest first. */
function range(from: number, to: number) {
  return Array.from({ length: to - from + 1 }, (_, index) => numbered(to - index));
}

test.describe('Dashboards live collection updates', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install({ time: DASHBOARDS_NOW });
  });

  test(
    'shows an item the run stores at its top within 5 seconds',
    { tag: '@critical' },
    async ({ page, api }) => {
      const stored = feedItem({
        key: 'f00dfeedf00dfeed',
        title: 'Kingdom Strong opens a Saturday WOD and devotional',
        source_name: 'Kingdom Strong CrossFit',
        at: '2026-11-28T14:49:40Z',
      });
      let items = runningFeed();
      const reads = answerFeed(api, () => ({ json: liveFeedData(CARD, RUNNING_FEED_RUN, items) }));
      const screen = new DashboardsPage(page);
      await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
      await screen.reveal(TITLE);
      const feed = screen.liveFeed(TITLE);
      await expect(feed.items).toHaveCount(5);
      const first = reads.count;

      // The run stores an item: the card shows it within 5 seconds of the clock.
      items = [stored, ...runningFeed()];
      let waited = 0;
      await expect(async () => {
        await page.clock.runFor(STEP_MS);
        waited += STEP_MS;
        await expect(feed.titles.first()).toHaveText(`${stored.title}(opens in a new tab)`, {
          timeout: 0,
        });
      }).toPass({ intervals: [0], timeout: 15_000 });

      expect(waited).toBeLessThanOrEqual(5000);
      expect(reads.count).toBe(first + 1);
      await expect(feed.items).toHaveCount(6);
      await expect(feed.times.first()).toHaveText('9:49 AM');
      await expect(feed.metas.first()).toHaveText('Article · Kingdom Strong CrossFit');
    },
  );

  test('keeps its 50 newest items and releases the rest', async ({ page, api }) => {
    // The first read finds items 1 to 30; by the next the run has stored 70. The API serves its
    // 50 newest (ADR 0026), but the card bounds what it is sent whatever the answer, so this one
    // sends all 70.
    let items = range(1, 30);
    answerFeed(api, () => ({ json: liveFeedData(CARD, RUNNING_FEED_RUN, items) }));
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);
    const feed = screen.liveFeed(TITLE);
    await expect(feed.items).toHaveCount(30);

    items = range(1, 70);
    await expect(async () => {
      await page.clock.runFor(STEP_MS);
      await expect(feed.titles.first()).toHaveText('Item 70(opens in a new tab)', { timeout: 0 });
    }).toPass({ intervals: [0], timeout: 15_000 });

    await expect(feed.items).toHaveCount(50);
    await expect(feed.titles.last()).toHaveText('Item 21(opens in a new tab)');

    // A later read that repeats what it holds changes nothing.
    await page.clock.runFor(3000);
    await expect(feed.items).toHaveCount(50);
    await expect(feed.titles.first()).toHaveText('Item 70(opens in a new tab)');
  });

  test('waits for an answer before asking again', async ({ page, api }) => {
    let release: (() => void) | null = null;
    let slow = false;
    const reads = answerFeed(api, async () => {
      if (slow) await new Promise<void>((resolve) => (release = resolve));
      return { json: liveFeedData(CARD, RUNNING_FEED_RUN, runningFeed()) };
    });
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);
    await expect(screen.liveFeed(TITLE).items).toHaveCount(5);

    // The next read hangs: 20 seconds pass and no other read is sent meanwhile.
    slow = true;
    const before = reads.count;
    await expect(async () => {
      await page.clock.runFor(STEP_MS);
      expect(reads.count).toBe(before + 1);
    }).toPass({ intervals: [0], timeout: 15_000 });
    await page.clock.runFor(20_000);
    expect(reads.count).toBe(before + 1);

    // Its answer arrives: the card asks again 3 seconds later, not before.
    slow = false;
    (release as (() => void) | null)?.();
    await page.clock.runFor(2_500);
    expect(reads.count).toBe(before + 1);
    await expect(async () => {
      await page.clock.runFor(STEP_MS);
      expect(reads.count).toBe(before + 2);
    }).toPass({ intervals: [0], timeout: 15_000 });
  });
});
