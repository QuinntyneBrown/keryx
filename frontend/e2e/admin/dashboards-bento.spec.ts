// Acceptance Test
// Traces to: L2-100 AC2 (the nine cards); L2-104 AC1; L2-109 AC1, AC2; L2-110 AC1, AC3; ADR 0021
// Description: The default dashboard lays its nine cards out in a bento of 4, 2 or 1 columns, in
// their saved order and sizes, each a region named by its made title. A card whose type is not
// built yet keeps its place and reads "Not available yet". A slow dashboard shows skeletons in
// its saved sizes; a dashboard with no cards says so.

import { expect, test } from '../fixtures/test';
import {
  answerDashboards,
  DEFAULT_TITLES,
  dashboard,
  dashboardList,
  dashboardSummary,
  MY_DASHBOARD_ID,
  SUNDAY_CHECKS_ID,
} from '../fixtures/dashboards';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';

const DEFAULT_SIZES = ['large', 'small', 'small', 'wide', 'tall', 'tall', 'wide', 'small', 'small'];
/** The default cards whose types arrive in later journeys (ADR 0021). */
const UNAVAILABLE = ['Live collection'];

test.describe('Dashboards bento', () => {
  // L2-100 AC2, L2-110 AC3, ADR 0021: the nine cards in order, each a named region.
  test('shows the nine default cards in their order and sizes, each named by its title', async ({
    page,
    api,
  }) => {
    answerDashboards(api);
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    await expect(screen.bento).toHaveAttribute('role', 'group');
    await expect(screen.bento).toHaveAttribute('aria-label', 'My dashboard cards');
    await expect(screen.cardTitles).toHaveText(DEFAULT_TITLES);
    expect(await screen.sizes()).toEqual(DEFAULT_SIZES);
    for (const title of DEFAULT_TITLES) {
      await expect(screen.card(title)).toHaveCount(1);
    }
    for (const title of UNAVAILABLE) {
      await expect(screen.cardState(title)).toHaveText('Not available yet');
      await expect(screen.cardStateText(title)).toHaveText(
        'This card’s data arrives in an update to Keryx Admin.',
      );
    }
    // Each card has its options button, named for it (journey 28).
    await expect(screen.optionsButtons).toHaveCount(DEFAULT_TITLES.length);
    await expect(screen.cardOptions('Next event')).toHaveAccessibleName('Options for Next event');
  });

  // L2-104 AC1, L2-110 AC1: 1 column below 768 px, 2 from 768 px, 4 from 1280 px.
  for (const [width, columns] of [
    [360, 1],
    [576, 1],
    [768, 2],
    [992, 2],
    [1024, 2],
    [1200, 2],
    [1280, 4],
  ] as const) {
    test(`lays the cards out in ${columns} column(s) at ${width} px without sideways scrolling`, async ({
      page,
      api,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      answerDashboards(api);
      const screen = new DashboardsPage(page);

      await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
      await expect(screen.cards).toHaveCount(9);

      expect(await screen.columns()).toBe(columns);
      expect(await screen.scrollsSideways()).toBe(false);
    });
  }

  // L2-109 AC1: a slow dashboard shows the header and skeletons in its saved sizes, busy.
  test('shows skeletons in the saved sizes while the dashboard is slow, then the cards in place', async ({
    page,
    api,
  }) => {
    answerDashboards(api);
    let release: () => void = () => undefined;
    const held = new Promise<void>((resolve) => (release = resolve));
    api.on('GET', `/admin/v1/dashboards/${MY_DASHBOARD_ID}`, async () => {
      await held;
      return { json: dashboard() };
    });
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    await expect(screen.body).toHaveAttribute('aria-busy', 'true');
    await expect(screen.loadingStatus).toHaveText('Loading the dashboard…');
    await expect(screen.heading).toHaveText('My dashboard');
    await expect(screen.cardSkeletons).toHaveCount(9);
    expect(await screen.sizes()).toEqual(DEFAULT_SIZES);
    const before = await screen.items.evaluateAll((items) =>
      items.map((item) => JSON.stringify(item.getBoundingClientRect())),
    );

    release();

    await expect(screen.cardTitles).toHaveText(DEFAULT_TITLES);
    await expect(screen.body).not.toHaveAttribute('aria-busy');
    const after = await screen.items.evaluateAll((items) =>
      items.map((item) => JSON.stringify(item.getBoundingClientRect())),
    );
    expect(after).toEqual(before);
  });

  // L2-109 AC2, L2-103 AC1: no cards reads so, and offers "Add card" (journey 28).
  test('says a dashboard with no cards has none yet', async ({ page, api }) => {
    answerDashboards(api);
    api.on('GET', '/admin/v1/dashboards', () => ({
      json: dashboardList([
        dashboardSummary(),
        dashboardSummary({
          id: SUNDAY_CHECKS_ID,
          name: 'Sunday checks',
          is_default: false,
          card_count: 0,
          sizes: [],
        }),
      ]),
    }));
    api.on('GET', `/admin/v1/dashboards/${SUNDAY_CHECKS_ID}`, () => ({
      json: dashboard({
        id: SUNDAY_CHECKS_ID,
        name: 'Sunday checks',
        is_default: false,
        cards: [],
      }),
    }));
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${SUNDAY_CHECKS_ID}`);

    await expect(screen.pageStateTitle).toHaveText('This dashboard has no cards yet');
    await expect(screen.pageStateText).toHaveText(
      'Add cards for the events, numbers and feeds you watch.',
    );
    await expect(screen.pageStateActions).toHaveText(['Add card']);
    await expect(screen.bento).toHaveCount(0);
  });
});
