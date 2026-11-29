// Acceptance Test
// Traces to: L2-107 AC5, AC6; decision 26; ADR 0016
// Description: Each live card (live collection, collection, metric) has "Pause live updates" at
// its foot, which reads "Resume live updates" while paused and keeps its focus. A paused card, a
// card scrolled out of view and every card in a hidden tab make no requests; when the card can be
// seen again it is read once at once and then updates as before. Cards read only at a run's end
// have no such control.

import { expect, test } from '../fixtures/test';
import {
  answerDashboards,
  CARD_DATA,
  cardIdOf,
  DASHBOARDS_NOW,
  defaultCardData,
  liveFeedData,
  MY_DASHBOARD_ID,
  RUNNING_FEED_RUN,
  runningFeed,
} from '../fixtures/dashboards';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';
import type { ApiHandlers } from '../fixtures/test';
import type { Page } from '@playwright/test';

const TITLE = 'Live collection';
const CARD = 'crd_l1v3f33d0006';
const STEP_MS = 250;

/** Answers every card, counting the live feed's reads; it serves run_2419's items. */
function answerFeed(api: ApiHandlers) {
  const reads = { count: 0 };
  answerDashboards(api);
  api.on('GET', CARD_DATA, (request) => {
    const card = cardIdOf(request.url());
    if (card !== CARD) return { json: defaultCardData()[card] };
    reads.count += 1;
    return { json: liveFeedData(CARD, RUNNING_FEED_RUN, runningFeed()) };
  });
  return reads;
}

/** Steps the clock until the live feed has been read `count` times. */
async function readTo(page: Page, reads: { count: number }, count: number): Promise<number> {
  let waited = 0;
  await expect(async () => {
    await page.clock.runFor(STEP_MS);
    waited += STEP_MS;
    expect(reads.count).toBe(count);
  }).toPass({ intervals: [0], timeout: 15_000 });
  return waited;
}

async function openFeed(page: Page, api: ApiHandlers) {
  const reads = answerFeed(api);
  const screen = new DashboardsPage(page);
  await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
  await screen.reveal(TITLE);
  await expect(screen.liveFeed(TITLE).items).toHaveCount(5);
  return { reads, screen };
}

test.describe('Dashboards live updates paused', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install({ time: DASHBOARDS_NOW });
  });

  test('makes no request while paused, and reads once on Resume', async ({ page, api }) => {
    const { reads, screen } = await openFeed(page, api);
    const pause = screen.pause(TITLE);
    await expect(pause).toHaveText('Pause live updates');
    await expect(pause).not.toHaveAttribute('aria-pressed');

    await pause.focus();
    await page.keyboard.press('Enter');
    await expect(pause).toHaveText('Resume live updates');
    await expect(pause).toBeFocused();
    const paused = reads.count;
    await page.clock.runFor(30_000);
    expect(reads.count).toBe(paused);

    await page.keyboard.press('Enter');
    await expect(pause).toHaveText('Pause live updates');
    await expect(pause).toBeFocused();
    expect(await readTo(page, reads, paused + 1)).toBeLessThanOrEqual(1000);
    await readTo(page, reads, paused + 2);
  });

  test('makes no request in a hidden tab, and reads once when shown', async ({ page, api }) => {
    const { reads, screen } = await openFeed(page, api);

    await screen.setTabHidden(true);
    const hidden = reads.count;
    await page.clock.runFor(30_000);
    expect(reads.count).toBe(hidden);

    await screen.setTabHidden(false);
    expect(await readTo(page, reads, hidden + 1)).toBeLessThanOrEqual(1000);
    await readTo(page, reads, hidden + 2);
  });

  test('makes no request out of view, and reads once when seen again', async ({ page, api }) => {
    // A short window, so the card is below it at the top of the page.
    await page.setViewportSize({ width: 1280, height: 480 });
    const { reads, screen } = await openFeed(page, api);

    await screen.scrollToTop();
    await expect(screen.card(TITLE)).not.toBeInViewport();
    // An answer may be in flight as the card leaves: let it land, then nothing more is asked.
    await page.clock.runFor(STEP_MS);
    const away = reads.count;
    await page.clock.runFor(30_000);
    expect(reads.count).toBe(away);

    // The observer reports the card back on a rendered frame, which the paused clock steps; the
    // read comes then, sooner than the 3 seconds a fresh timer would wait.
    await screen.reveal(TITLE);
    expect(await readTo(page, reads, away + 1)).toBeLessThan(3000);
    await readTo(page, reads, away + 2);
  });

  test('offers the control on live cards only', async ({ page, api }) => {
    answerDashboards(api);
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);

    for (const title of [TITLE, 'Collection', 'New articles · 24 hours']) {
      await expect(screen.pause(title)).toHaveText('Pause live updates');
    }
    for (const title of ['Next event', 'Failing sources']) {
      await expect(screen.pause(title)).toHaveCount(0);
    }
  });
});
