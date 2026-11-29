// Acceptance Test
// Traces to: L2-101 AC2, AC3, AC5; L2-100 AC6 (More); L2-105 AC1, AC2; ADR 0023
// Description: "More actions for <name>" offers New dashboard and Rename. Rename opens the
// Rename dashboard dialog on the current name, selected; "Save name" sends the trimmed name with
// the dashboard's version, busy, "Saving…" in the header, until the answer; then the heading and
// the switcher show the new name and "Dashboard renamed" says so. A blank name sends nothing, a
// name in use is said in the field, another failure in the alert, all keeping the entry; a
// conflict closes the dialog and shows the page's conflict notice.

import type { Request } from '@playwright/test';
import { expect, test, type ApiHandlers } from '../fixtures/test';
import {
  answerThreeDashboards,
  dashboard,
  DASHBOARDS_NOW,
  MY_DASHBOARD_ID,
} from '../fixtures/dashboards';
import { DashboardNameDialog } from '../page-objects/admin/dashboard-name.dialog';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';

const PATH = `/admin/v1/dashboards/${MY_DASHBOARD_ID}`;

/** The three dashboards, the token, and a rename that answers `reply` once `released`. */
function answerRename(
  api: ApiHandlers,
  reply: () => { status?: number; json: unknown; headers?: Record<string, string> },
  released: Promise<void> = Promise.resolve(),
): Request[] {
  const sent: Request[] = [];
  answerThreeDashboards(api);
  api.on('GET', '/admin/v1/auth/antiforgery', () => ({ json: { request_token: 'tok_1' } }));
  api.on('PATCH', PATH, async (request) => {
    sent.push(request);
    await released;
    return reply();
  });
  return sent;
}

/** Opens My dashboard and its Rename dashboard dialog from the More menu. */
async function openRename(screen: DashboardsPage): Promise<void> {
  await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
  await expect(screen.heading).toHaveText('My dashboard');
  await screen.more.click();
  await screen.moreItem('Rename').click();
}

test.describe('Rename dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(DASHBOARDS_NOW);
  });

  // L2-100 AC6: the More menu follows Edit layout and is named for the dashboard.
  test('offers the dashboard’s actions in More', async ({ page, api }) => {
    answerThreeDashboards(api);
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    await expect(screen.more).toHaveAttribute('aria-label', 'More actions for My dashboard');
    await expect(screen.headerActions).toHaveText([
      'My dashboard · 3 dashboards',
      'Add card',
      'Edit layout',
      '',
    ]);
    await screen.more.click();

    await expect(screen.moreMenu).toHaveAttribute('aria-label', 'More actions for My dashboard');
    await expect(screen.moreItems).toHaveText(['New dashboard', 'Rename', 'Delete dashboard']);
  });

  // L2-101 AC5, L2-105 AC1, AC2: saved with its version, then shown and said.
  test('renames the dashboard, showing the new name in the heading and the switcher', async ({
    page,
    api,
  }) => {
    let release = (): void => undefined;
    const released = new Promise<void>((resolve) => (release = resolve));
    const sent = answerRename(
      api,
      () => ({ json: dashboard({ name: 'Morning checks', version: 2 }), headers: { etag: '"2"' } }),
      released,
    );
    const screen = new DashboardsPage(page);
    const dialog = new DashboardNameDialog(page);

    await openRename(screen);

    await expect(dialog.title).toHaveText('Rename dashboard');
    await expect(dialog.description).toHaveText('Only you see this name.');
    await expect(dialog.name).toHaveValue('My dashboard');
    await expect(dialog.name).toBeFocused();
    expect(
      await dialog.name.evaluate(
        (input: HTMLInputElement) => input.selectionEnd! - input.selectionStart!,
      ),
    ).toBe('My dashboard'.length);
    await expect(dialog.nameHelp).toHaveText('1 to 60 characters. Only you see your dashboards.');
    await expect(dialog.startLegend).toHaveCount(0);
    await expect(dialog.actions).toHaveText(['Cancel', 'Save name']);

    await dialog.name.fill(' Morning checks ');
    await dialog.submit.click();

    await expect(dialog.submit).toHaveText('Saving…');
    await expect(dialog.name).toBeDisabled();
    await expect(screen.saveStatus).toHaveText('Saving…');
    expect(sent).toHaveLength(1);
    expect(sent[0].postDataJSON()).toEqual({ name: 'Morning checks' });
    expect(sent[0].headers()['if-match']).toBe('"1"');
    expect(sent[0].headers()['x-xsrf-token']).toBe('tok_1');

    release();

    await expect(dialog.root).toHaveCount(0);
    await expect(screen.heading).toHaveText('Morning checks');
    await expect(screen.switcher).toHaveText('Morning checks · 3 dashboards');
    await expect(screen.more).toHaveAttribute('aria-label', 'More actions for Morning checks');
    await expect(screen.saveStatus).toHaveText('Saved');
    await expect(screen.toastTitle).toHaveText('Dashboard renamed');
    await expect(screen.toastText).toHaveText('It is now called Morning checks.');
    await expect(screen.more).toBeFocused();
    await screen.switcher.click();
    await expect(screen.switcherChoices).toHaveText([
      'Morning checks Default',
      'Events desk',
      'Sunday checks',
    ]);
  });

  // L2-101 AC2: a blank name is refused in the field and nothing is sent.
  test('refuses a blank name in the field, sending nothing', async ({ page, api }) => {
    const sent = answerRename(api, () => ({ json: dashboard() }));
    const screen = new DashboardsPage(page);
    const dialog = new DashboardNameDialog(page);
    await openRename(screen);

    await dialog.name.fill('');
    await dialog.submit.click();

    await expect(dialog.nameError).toHaveText('Enter a name of 1 to 60 characters.');
    await expect(dialog.name).toHaveAttribute('aria-invalid', 'true');
    await expect(dialog.name).toBeFocused();
    expect(sent).toHaveLength(0);
  });

  // L2-101 AC3: another of the person's names is said in the field.
  test('says the name is taken in the field, keeping it', async ({ page, api }) => {
    answerRename(api, () => ({
      status: 409,
      json: { status: 409, code: 'dashboard_name_taken', trace_id: 'req_2b3c4d5e' },
    }));
    const screen = new DashboardsPage(page);
    const dialog = new DashboardNameDialog(page);
    await openRename(screen);

    await dialog.name.fill('Events desk');
    await dialog.submit.click();

    await expect(dialog.nameError).toHaveText('You already have a dashboard with this name.');
    await expect(dialog.name).toHaveValue('Events desk');
    await expect(dialog.name).toBeFocused();
    await expect(screen.heading).toHaveText('My dashboard');
    await expect(screen.toast).toHaveCount(0);
  });

  // Keep named dashboards design: any other failure is said in the dialog.
  test('says the name was not saved when the request fails', async ({ page, api }) => {
    answerRename(api, () => ({ status: 503, json: { status: 503, trace_id: 'req_6f7a8b9c' } }));
    const screen = new DashboardsPage(page);
    const dialog = new DashboardNameDialog(page);
    await openRename(screen);

    await dialog.name.fill('Morning checks');
    await dialog.submit.click();

    await expect(dialog.alertTitle).toHaveText('The name wasn’t saved');
    await expect(dialog.alertText).toContainText('Keryx couldn’t save it just now. Try again.');
    await expect(dialog.name).toHaveValue('Morning checks');
    await expect(dialog.submit).toHaveText('Save name');
    await expect(screen.heading).toHaveText('My dashboard');
  });

  // L2-105 AC2, ADR 0023: a conflict closes the dialog and the page says so.
  test('closes on a conflict, and the page says the dashboard changed', async ({ page, api }) => {
    answerRename(api, () => ({
      status: 412,
      json: { status: 412, code: 'dashboard_conflict', trace_id: 'req_0d1e2f3a' },
    }));
    const screen = new DashboardsPage(page);
    const dialog = new DashboardNameDialog(page);
    await openRename(screen);

    await dialog.name.fill('Morning checks');
    await dialog.submit.click();

    await expect(dialog.root).toHaveCount(0);
    await expect(screen.conflictTitle).toHaveText('This dashboard changed in another tab');
    await expect(screen.heading).toHaveText('My dashboard');
  });
});
