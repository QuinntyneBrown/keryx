// Acceptance Test
// Traces to: L2-100 AC1, AC4, AC5, AC6 (heading); L2-109 AC3, AC4; L2-073; ADR 0021
// Description: Staff open Dashboards from the navigation and see their default dashboard at its
// own address; a failed read shows the page error with Try again, and a dashboard that is not
// theirs is "not found".

import { expect, test } from '../fixtures/test';
import {
  answerDashboards,
  dashboard,
  dashboardList,
  dashboardSummary,
  MY_DASHBOARD_ID,
  SUNDAY_CHECKS_ID,
} from '../fixtures/dashboards';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';
import { OverviewPage } from '../page-objects/admin/overview.page';

test.describe('Dashboards screen', () => {
  // L2-100 AC1, AC4 and AC6: the link after Overview opens the default at its own address.
  test(
    'opens the default dashboard from the link after Overview',
    { tag: '@critical' },
    async ({ page, api }) => {
      answerDashboards(api);
      const overview = new OverviewPage(page);
      const screen = new DashboardsPage(page);
      await overview.open();
      await expect(overview.heading).toHaveText('Overview');

      await expect(screen.navLinks.nth(1)).toHaveText('Dashboards');
      await expect(screen.navLink).toHaveAttribute('href', '/dashboards');
      await screen.navLink.click();

      await expect.poll(() => screen.path()).toBe(`/dashboards/${MY_DASHBOARD_ID}`);
      await expect.poll(() => screen.title()).toBe('Dashboards · Keryx');
      await expect(screen.heading).toHaveText('My dashboard');
      await expect(screen.caption).toHaveText('Dashboards');
      await expect(screen.defaultBadge).toHaveText('Default');
      await expect(screen.navLink).toHaveAttribute('aria-current', 'page');
      // The switcher, "Add card" (journey 28), "Edit layout" (journey 29) and the More icon
      // button (ADR 0021).
      await expect(screen.headerActions).toHaveText([
        'My dashboard · 1 dashboard',
        'Add card',
        'Edit layout',
        '',
      ]);

      // The bare address was replaced: Back returns to Overview.
      await page.goBack();
      await expect.poll(() => screen.path()).toBe('/');
      await expect(overview.heading).toHaveText('Overview');
    },
  );

  // L2-100 AC4: a dashboard of the person's opened by its address is the one shown.
  test('shows the dashboard its address names', async ({ page, api }) => {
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

    await expect(screen.heading).toHaveText('Sunday checks');
    await expect(screen.defaultBadge).toHaveCount(0);
    expect(screen.path()).toBe(`/dashboards/${SUNDAY_CHECKS_ID}`);
  });

  // L2-109 AC3, L2-073: the page error, with the reference, Try again and a way out.
  test('shows the page error when the dashboard fails, and Try again reads it again', async ({
    page,
    api,
  }) => {
    answerDashboards(api);
    let failing = true;
    let reads = 0;
    api.on('GET', `/admin/v1/dashboards/${MY_DASHBOARD_ID}`, () => {
      reads += 1;
      return failing
        ? { status: 503, json: { status: 503, code: 'internal_error', trace_id: 'req_51d0a7e2' } }
        : { json: dashboard() };
    });
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    await expect(screen.pageStateTitle).toHaveText('Dashboards didn’t load');
    await expect(screen.pageStateText).toHaveText(
      "Keryx couldn't reach its API just now. Collection keeps running on schedule; only this screen is affected. Try again, and if it keeps failing, send the reference below to whoever runs Keryx.",
    );
    await expect(screen.pageStateReference).toHaveText('Reference req_51d0a7e2');
    await expect(screen.pageStateActions).toHaveText(['Try again', 'Go to overview']);
    await expect(screen.pageStateActions.nth(1)).toHaveAttribute('href', '/');
    // The list answered, so the header still names the dashboard.
    await expect(screen.heading).toHaveText('My dashboard');
    expect(reads).toBe(1);

    failing = false;
    await screen.pageStateActions.first().click();

    await expect(screen.pageState).toHaveCount(0);
    await expect(screen.heading).toHaveText('My dashboard');
    expect(reads).toBe(2);
  });

  // L2-109 AC3: the list failing on the bare address is the same page error.
  test('shows the page error when the list fails on the bare address', async ({ page, api }) => {
    answerDashboards(api);
    let failing = true;
    api.on('GET', '/admin/v1/dashboards', () =>
      failing
        ? { status: 503, json: { status: 503, trace_id: 'req_0a9b8c7d' } }
        : { json: dashboardList() },
    );
    const screen = new DashboardsPage(page);

    await screen.open('/dashboards');

    await expect(screen.pageStateTitle).toHaveText('Dashboards didn’t load');
    await expect(screen.pageStateReference).toHaveText('Reference req_0a9b8c7d');
    await expect(screen.heading).toHaveText('Dashboards');

    failing = false;
    await screen.pageStateActions.first().click();

    await expect.poll(() => screen.path()).toBe(`/dashboards/${MY_DASHBOARD_ID}`);
    await expect(screen.heading).toHaveText('My dashboard');
  });

  // L2-100 AC5, L2-109 AC4: another person's dashboard, or none, reads "not found".
  test('says a dashboard that is not the person’s is not found, and opens the default', async ({
    page,
    api,
  }) => {
    answerDashboards(api);
    const screen = new DashboardsPage(page);

    await screen.open('/dashboards/dsh_s0me0nee1se0');

    await expect(screen.heading).toHaveText('Dashboard not found');
    await expect(screen.caption).toHaveText('Dashboards');
    await expect.poll(() => screen.title()).toBe('Dashboards · Keryx');
    await expect(screen.pageStateTitle).toHaveText('This dashboard doesn’t exist, or isn’t yours');
    await expect(screen.pageStateText).toHaveText(
      'Dashboards belong to the staff member who made them. Yours are listed in the switcher.',
    );
    await expect(screen.pageStateActions).toHaveText(['Open my default dashboard']);

    await screen.pageStateActions.click();

    await expect.poll(() => screen.path()).toBe(`/dashboards/${MY_DASHBOARD_ID}`);
    await expect(screen.heading).toHaveText('My dashboard');
  });
});
