// Acceptance Test
// Traces to: L2-102 AC2 (live_feed), AC7; L2-106 AC4; L2-110 AC7; L2-107 AC1; L2-112 AC1, AC4;
// decision 26; ADR 0021
// Description: The "Live collection" card reads what the collection stores: with no run in
// progress, the last run's newest items, each with its time, kind and source; while a run is in
// progress, the run's items under "run_2419 · storing as it collects" and a "Live" mark. Each
// item's title links to the page it was found on, in a new tab. Source text renders as text.
// With nothing to show, it says why.

import { expect, test } from '../fixtures/test';
import {
  answerDashboards,
  CARD_DATA,
  cardIdOf,
  DASHBOARDS_NOW,
  defaultCardData,
  feedItem,
  LAST_FEED_RUN,
  liveFeedData,
  MY_DASHBOARD_ID,
  RUNNING_FEED_RUN,
  runningFeed,
} from '../fixtures/dashboards';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';
import type { ApiHandlers } from '../fixtures/test';

const TITLE = 'Live collection';
const CARD = 'crd_l1v3f33d0006';

function answerFeed(api: ApiHandlers, data: unknown) {
  answerDashboards(api);
  api.on('GET', CARD_DATA, (request) => {
    const card = cardIdOf(request.url());
    return { json: card === CARD ? data : defaultCardData()[card] };
  });
}

test.describe('Dashboards live collection card', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(DASHBOARDS_NOW);
  });

  test('reads the last run’s newest items when no run is in progress', async ({ page, api }) => {
    answerDashboards(api);
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);
    const feed = screen.liveFeed(TITLE);

    await expect(feed.caption).toHaveText('No collection running · last run today, 6:00 AM');
    await expect(feed.live).toHaveCount(0);
    await expect(feed.list).toHaveAttribute('aria-live', 'off');
    await expect(feed.times).toHaveText(['6:03 AM', '6:03 AM', '6:02 AM', '6:02 AM', '6:01 AM']);
    await expect(feed.titles).toHaveText([
      'Toronto youth pastors challenge congregations to 100 km in March(opens in a new tab)',
      'Shepherd’s 5K Advent Run(opens in a new tab)',
      'Grace Barbell Club opens Saturday morning lifting for beginners(opens in a new tab)',
      'Torch Athletics Youth Basketball Night(opens in a new tab)',
      'Faithful Fuel: a dietitian on fasting and training in Advent(opens in a new tab)',
    ]);
    await expect(feed.metas).toHaveText([
      'Article · Google News · “Toronto church fitness”',
      'Event · Shepherd’s 5K',
      'Article · Grace Barbell Club',
      'Event · Torch Athletics Brampton',
      'Article · Faithful Fuel Nutrition',
    ]);
  });

  test('reads a running collection’s items under its run, marked Live', async ({ page, api }) => {
    answerFeed(api, liveFeedData(CARD, RUNNING_FEED_RUN, runningFeed()));
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);
    const feed = screen.liveFeed(TITLE);

    await expect(feed.caption).toHaveText('run_2419 · storing as it collects');
    await expect(feed.run).toHaveText('run_2419');
    await expect(feed.live).toHaveText('Live');
    await expect(feed.times).toHaveText(['9:49 AM', '9:48 AM', '9:48 AM', '9:47 AM', '9:47 AM']);
    await expect(feed.metas.first()).toHaveText('Article · LifePoint Fitness Ministry');
    await expect(feed.metas.nth(1)).toHaveText('Event · Grace Barbell Club');
  });

  test('links each item to the page it was found on, in a new tab', async ({ page, api }) => {
    answerFeed(
      api,
      liveFeedData(CARD, RUNNING_FEED_RUN, [
        ...runningFeed().slice(0, 2),
        feedItem({ key: 'aaaaaaaaaaaaaaa3', title: null, url: 'https://gracebarbell.ca/news/3' }),
      ]),
    );
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);
    const feed = screen.liveFeed(TITLE);

    await expect(feed.links).toHaveCount(3);
    for (const [index, [name, url]] of [
      [
        'LifePoint Fitness Ministry adds a Saturday run club in Scarborough',
        'https://lifepointfit.ca/news/saturday-run-club',
      ],
      [
        'Grace Barbell Club Christmas Charity Deadlift',
        'https://gracebarbell.ca/events/charity-deadlift',
      ],
      ['Untitled post', 'https://gracebarbell.ca/news/3'],
    ].entries()) {
      await expect(feed.links.nth(index)).toHaveAccessibleName(`${name} (opens in a new tab)`);
      await expect(feed.links.nth(index)).toHaveAttribute('href', url);
      await expect(feed.links.nth(index)).toHaveAttribute('target', '_blank');
      await expect(feed.links.nth(index)).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  // L2-112 AC4: the API serves only http(s) links, but the card still opens nothing else.
  test('leaves a title as text when its link is not http(s)', async ({ page, api }) => {
    answerFeed(
      api,
      liveFeedData(CARD, RUNNING_FEED_RUN, [
        feedItem({ key: 'aaaaaaaaaaaaaaa4', title: 'Javascript news', url: 'javascript:alert(1)' }),
        feedItem({ key: 'aaaaaaaaaaaaaaa5', title: 'Grace news' }),
      ]),
    );
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);
    const feed = screen.liveFeed(TITLE);

    await expect(feed.titles).toHaveText(['Javascript news', 'Grace news(opens in a new tab)']);
    await expect(feed.links).toHaveCount(1);
    await expect(feed.links).toHaveAttribute(
      'href',
      'https://gracebarbell.ca/news/saturday-lifting',
    );
  });

  test('renders a source’s title as text, and names an untitled item', async ({ page, api }) => {
    answerFeed(
      api,
      liveFeedData(CARD, RUNNING_FEED_RUN, [
        feedItem({ key: 'aaaaaaaaaaaaaaa1', title: '<b>Bold</b> & <img src=x onerror=alert(1)>' }),
        feedItem({ key: 'aaaaaaaaaaaaaaa2', title: null }),
      ]),
    );
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);
    const feed = screen.liveFeed(TITLE);

    await expect(feed.titles).toHaveText([
      '<b>Bold</b> & <img src=x onerror=alert(1)>(opens in a new tab)',
      'Untitled post(opens in a new tab)',
    ]);
    await expect(feed.items.locator('img, b')).toHaveCount(0);
  });

  for (const [name, run, title, text] of [
    [
      'before any run',
      null,
      'No collection has run yet',
      'Each article and event shows here as the collection stores it.',
    ],
    [
      'when the last run stored nothing new',
      LAST_FEED_RUN,
      'The last run stored nothing new',
      'Each article and event shows here as the next collection stores it.',
    ],
    [
      'while a run has stored nothing yet',
      RUNNING_FEED_RUN,
      'Nothing stored yet',
      'Each article and event shows here as run_2419 stores it.',
    ],
  ] as const) {
    test(`says why it is empty ${name}`, async ({ page, api }) => {
      answerFeed(api, liveFeedData(CARD, run, []));
      const screen = new DashboardsPage(page);

      await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
      await screen.reveal(TITLE);

      await expect(screen.cardState(TITLE)).toHaveText(title);
      await expect(screen.cardStateText(TITLE)).toHaveText(text);
    });
  }

  // L2-110 AC7: a feed longer than its card scrolls inside it to its oldest item.
  test('scrolls a feed longer than the card to its oldest item', async ({ page, api }) => {
    const items = Array.from({ length: 12 }, (_, n) =>
      feedItem({
        key: `0f0e0d0c0b0a09${String(n).padStart(2, '0')}`,
        title: `Feed item ${n + 1}`,
        at: new Date(Date.parse('2026-11-28T11:03:00Z') - n * 60_000).toISOString(),
      }),
    );
    answerFeed(api, liveFeedData(CARD, LAST_FEED_RUN, items));
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);
    const oldest = screen.liveFeed(TITLE).titles.last();
    await expect(oldest).toHaveText('Feed item 12(opens in a new tab)');
    expect(await screen.shownWhole(TITLE, oldest)).toBe(false);

    await screen.wheelOver(TITLE, 1200);

    await expect.poll(() => screen.shownWhole(TITLE, oldest)).toBe(true);
  });
});
