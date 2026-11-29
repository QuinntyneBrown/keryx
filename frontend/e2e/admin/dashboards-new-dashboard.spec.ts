// Acceptance Test
// Traces to: L2-101 AC1, AC2, AC3, AC4; L2-100 AC7; L2-074
// Description: "New dashboard" in the switcher opens the New dashboard dialog: a name and where
// to start, Empty or From the default layout. "Create dashboard" sends the trimmed name and the
// start, busy until the answer; the new dashboard then opens at its own address as a new history
// entry and "Dashboard created" says so. A blank or long name is refused in the field and sends
// nothing; a name in use and the 20-dashboard limit are refused by the API and said in the
// dialog, which keeps the entries; Cancel sends nothing and returns focus to the switcher.

import type { Request } from '@playwright/test';
import { expect, test, type ApiHandlers } from '../fixtures/test';
import {
  answerThreeDashboards,
  dashboard,
  DASHBOARDS_NOW,
  defaultCards,
  MY_DASHBOARD_ID,
  threeDashboards,
  dashboardSummary,
} from '../fixtures/dashboards';
import { DashboardNameDialog } from '../page-objects/admin/dashboard-name.dialog';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';

const CREATED_ID = 'dsh_n3wd4shb0rd5';
const LIST = '/admin/v1/dashboards';

/** The screen with three dashboards, the token, and a create that answers `reply`. */
function answerCreate(
  api: ApiHandlers,
  reply: (
    request: Request,
  ) => Promise<{ status?: number; json: unknown }> | { status?: number; json: unknown },
): Request[] {
  const sent: Request[] = [];
  answerThreeDashboards(api);
  api.on('GET', '/admin/v1/auth/antiforgery', () => ({ json: { request_token: 'tok_1' } }));
  api.on('POST', LIST, async (request) => {
    sent.push(request);
    return reply(request);
  });
  return sent;
}

/** Once "Planning" is created, the list holds it and it reads by its id. */
function answerCreated(api: ApiHandlers, cards: unknown[]): void {
  const list = threeDashboards();
  api.on('GET', LIST, () => ({
    json: {
      ...list,
      items: [
        ...list.items,
        dashboardSummary({
          id: CREATED_ID,
          name: 'Planning',
          is_default: false,
          card_count: cards.length,
          sizes: [],
        }),
      ],
      total: 4,
    },
  }));
  api.on('GET', `${LIST}/${CREATED_ID}`, () => ({
    json: dashboard({ id: CREATED_ID, name: 'Planning', is_default: false, cards }),
  }));
}

/** Opens My dashboard and its New dashboard dialog from the switcher. */
async function openDialog(screen: DashboardsPage): Promise<void> {
  await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
  await expect(screen.heading).toHaveText('My dashboard');
  await screen.switcher.click();
  await screen.switcherAction('New dashboard').click();
}

test.describe('New dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(DASHBOARDS_NOW);
  });

  // L2-101 AC1, L2-100 AC7: created, opened at its address, Back to the one before.
  test(
    'creates an empty dashboard and opens it, saying so',
    { tag: '@critical' },
    async ({ page, api }) => {
      let release = (): void => undefined;
      const released = new Promise<void>((resolve) => (release = resolve));
      const sent = answerCreate(api, async () => {
        await released;
        return {
          status: 201,
          json: dashboard({ id: CREATED_ID, name: 'Planning', is_default: false, cards: [] }),
        };
      });
      const screen = new DashboardsPage(page);
      const dialog = new DashboardNameDialog(page);

      await openDialog(screen);

      await expect(dialog.title).toHaveText('New dashboard');
      await expect(dialog.description).toHaveText('Make a dashboard for another view of the data.');
      await expect(dialog.nameLabel).toHaveText('Name');
      await expect(dialog.nameHelp).toHaveText('1 to 60 characters. Only you see your dashboards.');
      await expect(dialog.name).toBeFocused();
      await expect(dialog.startLegend).toHaveText('Start with');
      await expect(dialog.starts).toHaveText(['Empty', 'From the default layout']);
      await expect(dialog.start('Empty')).toBeChecked();
      await expect(dialog.actions).toHaveText(['Cancel', 'Create dashboard']);

      await dialog.name.fill('  Planning  ');
      await dialog.submit.click();

      await expect(dialog.submit).toHaveText('Creating…');
      await expect(dialog.submit).toHaveAttribute('aria-busy', 'true');
      await expect(dialog.name).toBeDisabled();
      await screen.press('Escape');
      await expect(dialog.root).toBeVisible();
      expect(sent).toHaveLength(1);
      expect(sent[0].postDataJSON()).toEqual({ name: 'Planning', start: 'empty' });
      expect(sent[0].headers()['x-xsrf-token']).toBe('tok_1');

      answerCreated(api, []);
      release();

      await expect(dialog.root).toHaveCount(0);
      await expect.poll(() => screen.path()).toBe(`/dashboards/${CREATED_ID}`);
      await expect(screen.heading).toHaveText('Planning');
      await expect(screen.pageStateTitle).toHaveText('This dashboard has no cards yet');
      await expect(screen.switcher).toHaveText('Planning · 4 dashboards');
      await expect(screen.toastTitle).toHaveText('Dashboard created');
      await expect(screen.toastText).toHaveText('Planning is open. Add cards for what you watch.');

      await screen.goBack();
      await expect.poll(() => screen.path()).toBe(`/dashboards/${MY_DASHBOARD_ID}`);
      await expect(screen.heading).toHaveText('My dashboard');
    },
  );

  // L2-101 AC1: from the default layout, it opens with the nine cards.
  test('creates a dashboard from the default layout', async ({ page, api }) => {
    const sent = answerCreate(api, () => ({
      status: 201,
      json: dashboard({ id: CREATED_ID, name: 'Planning', is_default: false }),
    }));
    answerCreated(api, defaultCards());
    const screen = new DashboardsPage(page);
    const dialog = new DashboardNameDialog(page);
    await openDialog(screen);

    await dialog.name.fill('Planning');
    await dialog.start('From the default layout').check();
    await dialog.submit.click();

    await expect.poll(() => screen.path()).toBe(`/dashboards/${CREATED_ID}`);
    expect(sent[0].postDataJSON()).toEqual({ name: 'Planning', start: 'default_layout' });
    await expect(screen.cardTitles.first()).toHaveText('Next event');
    await expect(screen.cards).toHaveCount(9);
  });

  // L2-101 AC2: a blank or long name is refused in the field and nothing is sent.
  for (const name of ['   ', 'a'.repeat(61)]) {
    test(`refuses the name ${JSON.stringify(name.slice(0, 8))} in the field, sending nothing`, async ({
      page,
      api,
    }) => {
      const sent = answerCreate(api, () => ({ status: 201, json: dashboard() }));
      const screen = new DashboardsPage(page);
      const dialog = new DashboardNameDialog(page);
      await openDialog(screen);

      await dialog.name.fill(name);
      await dialog.submit.click();

      await expect(dialog.nameError).toHaveText('Enter a name of 1 to 60 characters.');
      await expect(dialog.name).toHaveAttribute('aria-invalid', 'true');
      await expect(dialog.name).toHaveAttribute('aria-describedby', 'dashboard-name-error');
      await expect(dialog.name).toBeFocused();
      await expect(dialog.nameHelp).toHaveCount(0);
      expect(sent).toHaveLength(0);
    });
  }

  // L2-101 AC3: a name the person already uses is said in the field, the entries kept.
  test('says the name is taken in the field, keeping the entries', async ({ page, api }) => {
    answerCreate(api, () => ({
      status: 409,
      json: { status: 409, code: 'dashboard_name_taken', trace_id: 'req_1d2e3f4a' },
    }));
    const screen = new DashboardsPage(page);
    const dialog = new DashboardNameDialog(page);
    await openDialog(screen);

    await dialog.name.fill('events desk');
    await dialog.start('From the default layout').check();
    await dialog.submit.click();

    await expect(dialog.nameError).toHaveText('You already have a dashboard with this name.');
    await expect(dialog.name).toHaveAttribute('aria-invalid', 'true');
    await expect(dialog.name).toBeFocused();
    await expect(dialog.name).toHaveValue('events desk');
    await expect(dialog.start('From the default layout')).toBeChecked();
    await expect(dialog.submit).toHaveText('Create dashboard');
    expect(screen.path()).toBe(`/dashboards/${MY_DASHBOARD_ID}`);
  });

  // L2-101 AC4: the 20-dashboard limit, said in the dialog's alert.
  test('says when the person keeps 20 dashboards already', async ({ page, api }) => {
    answerCreate(api, () => ({
      status: 409,
      json: { status: 409, code: 'dashboard_limit', trace_id: 'req_5b6c7d8e' },
    }));
    const screen = new DashboardsPage(page);
    const dialog = new DashboardNameDialog(page);
    await openDialog(screen);

    await dialog.name.fill('Planning');
    await dialog.submit.click();

    await expect(dialog.alertTitle).toHaveText('You have 20 dashboards');
    await expect(dialog.alertText).toContainText(
      'You can keep up to 20 dashboards. Delete one to add another.',
    );
    await expect(dialog.nameError).toHaveCount(0);
    await expect(dialog.name).toHaveValue('Planning');
  });

  // Keep named dashboards design: any other failure keeps the dialog and the entries.
  test('says the dashboard was not created when the request fails', async ({ page, api }) => {
    answerCreate(api, () => ({ status: 503, json: { status: 503, trace_id: 'req_9f8e7d6c' } }));
    const screen = new DashboardsPage(page);
    const dialog = new DashboardNameDialog(page);
    await openDialog(screen);

    await dialog.name.fill('Planning');
    await dialog.submit.click();

    await expect(dialog.alertTitle).toHaveText('The dashboard wasn’t created');
    await expect(dialog.alertText).toContainText('Keryx couldn’t create it just now. Try again.');
    await expect(dialog.name).toHaveValue('Planning');
    await expect(dialog.submit).toHaveText('Create dashboard');
  });

  // L2-074: Cancel sends nothing and focus returns to the switcher.
  test('cancels without sending, focus back on the switcher', async ({ page, api }) => {
    const sent = answerCreate(api, () => ({ status: 201, json: dashboard() }));
    const screen = new DashboardsPage(page);
    const dialog = new DashboardNameDialog(page);
    await openDialog(screen);

    await dialog.name.fill('Planning');
    await dialog.cancel.click();

    await expect(dialog.root).toHaveCount(0);
    await expect(screen.switcher).toBeFocused();
    expect(sent).toHaveLength(0);
  });
});
