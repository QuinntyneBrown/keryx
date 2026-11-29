// Acceptance Test
// Traces to: L2-100 AC5, AC6, AC7; L2-101 AC1 (the switcher); L2-105 AC4; ADR 0021, ADR 0025
// Description: The switcher, a menu button, lists the person's dashboards by name, the one shown
// checked and the default marked "Default" in words; choosing one by pointer or keyboard opens it
// at /dashboards/{id} and Back returns to the one before. The not-found state lists them too. A
// switch while a save is on its way waits until the save is in, so the change goes to its own
// dashboard.

import type { Request } from '@playwright/test';
import { expect, test } from '../fixtures/test';
import {
  answerThreeDashboards,
  dashboard,
  DASHBOARDS_NOW,
  EVENTS_DESK_ID,
  MY_DASHBOARD_ID,
  SUNDAY_CHECKS_ID,
} from '../fixtures/dashboards';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';

test.describe('Dashboard switcher', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(DASHBOARDS_NOW);
  });

  // L2-100 AC6, AC7: the person's dashboards, Default in words, and a history entry per choice.
  test('lists the person’s dashboards and opens the one chosen, Back returning', async ({
    page,
    api,
  }) => {
    answerThreeDashboards(api);
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await expect(screen.heading).toHaveText('My dashboard');

    await expect(screen.switcher).toHaveText('My dashboard · 3 dashboards');
    await expect(screen.switcher).toHaveAttribute('aria-expanded', 'false');
    await screen.switcher.click();

    await expect(screen.switcher).toHaveAttribute('aria-expanded', 'true');
    await expect(screen.switcherChoices).toHaveText([
      'My dashboard Default',
      'Events desk',
      'Sunday checks',
    ]);
    await expect(screen.checkedDashboard).toHaveText('My dashboard Default');

    await screen.dashboardChoice('Sunday checks').click();

    await expect.poll(() => screen.path()).toBe(`/dashboards/${SUNDAY_CHECKS_ID}`);
    await expect(screen.heading).toHaveText('Sunday checks');
    await expect(screen.defaultBadge).toHaveCount(0);
    await expect(screen.switcher).toHaveText('Sunday checks · 3 dashboards');
    await screen.switcher.click();
    await expect(screen.checkedDashboard).toHaveText('Sunday checks');
    await screen.press('Escape');

    await screen.goBack();

    await expect.poll(() => screen.path()).toBe(`/dashboards/${MY_DASHBOARD_ID}`);
    await expect(screen.heading).toHaveText('My dashboard');
    await expect(screen.cardTitles.first()).toHaveText('Next event');
  });

  // L2-100 AC7: by keyboard, as the menu button pattern has it.
  test('opens a dashboard chosen by keyboard', async ({ page, api }) => {
    answerThreeDashboards(api);
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await expect(screen.heading).toHaveText('My dashboard');

    await screen.switcher.focus();
    await screen.press('ArrowDown');
    await expect.poll(() => screen.focusedText()).toBe('My dashboard Default');
    await screen.press('ArrowDown');
    await expect.poll(() => screen.focusedText()).toBe('Events desk');
    await screen.press('Enter');

    await expect.poll(() => screen.path()).toBe(`/dashboards/${EVENTS_DESK_ID}`);
    await expect(screen.heading).toHaveText('Events desk');
    await expect(screen.switcherMenu).toHaveCount(0);
  });

  // L2-100 AC5, ADR 0021: the not-found state's sentence names the switcher, which is there.
  test('lists the person’s dashboards on the not-found state, none of them checked', async ({
    page,
    api,
  }) => {
    answerThreeDashboards(api);
    const screen = new DashboardsPage(page);

    await screen.open('/dashboards/dsh_s0me0nee1se0');

    await expect(screen.heading).toHaveText('Dashboard not found');
    await expect(screen.pageStateText).toHaveText(
      'Dashboards belong to the staff member who made them. Yours are listed in the switcher.',
    );
    await expect(screen.switcher).toHaveText('Your dashboards · 3 dashboards');
    await screen.switcher.click();
    await expect(screen.switcherChoices).toHaveCount(3);
    await expect(screen.checkedDashboard).toHaveCount(0);
    await screen.dashboardChoice('Events desk').click();

    await expect.poll(() => screen.path()).toBe(`/dashboards/${EVENTS_DESK_ID}`);
    await expect(screen.heading).toHaveText('Events desk');
  });

  // ADR 0025: a switch waits for the save on its way, which goes to the dashboard it was made on.
  test('waits for a save on its way before opening another dashboard', async ({ page, api }) => {
    answerThreeDashboards(api);
    api.on('GET', '/admin/v1/auth/antiforgery', () => ({ json: { request_token: 'tok_1' } }));
    const saves: Request[] = [];
    let release = (): void => undefined;
    const released = new Promise<void>((resolve) => (release = resolve));
    api.on('PUT', /^\/admin\/v1\/dashboards\/[^/]+\/layout$/, async (request) => {
      saves.push(request);
      await released;
      return { json: dashboard({ version: 2 }), headers: { etag: '"2"' } };
    });
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await expect(screen.heading).toHaveText('My dashboard');

    await screen.cardOptions('Next event').click();
    await screen.sizeChoice('Wide').click();
    await expect(screen.saveStatus).toHaveText('Saving…');
    await screen.switcher.click();
    await screen.dashboardChoice('Events desk').click();

    // Still on My dashboard, saving, while its save is on its way.
    await screen.drawn();
    await expect(screen.heading).toHaveText('My dashboard');
    expect(screen.path()).toBe(`/dashboards/${MY_DASHBOARD_ID}`);
    await expect(screen.saveStatus).toHaveText('Saving…');

    release();

    await expect.poll(() => screen.path()).toBe(`/dashboards/${EVENTS_DESK_ID}`);
    await expect(screen.heading).toHaveText('Events desk');
    await expect(screen.saveStatus).toHaveText('Saved');
    expect(saves.map((save) => new URL(save.url()).pathname)).toEqual([
      `/admin/v1/dashboards/${MY_DASHBOARD_ID}/layout`,
    ]);
  });
});
