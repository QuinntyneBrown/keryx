// Acceptance Test
// Traces to: L2-101 AC7, AC8; L2-100 AC7; L2-074
// Description: More offers "Delete dashboard", in danger after a divider. It opens a
// confirmation naming the dashboard and its cards, Cancel focused; "Delete dashboard" sends the
// delete, busy, then the default opens in place of the deleted dashboard's address (Back does not
// lead to it) and "Dashboard deleted" says so. Deleting the default names the dashboard that
// becomes the default. The only dashboard cannot be deleted: the item says why and does nothing.
// A failed delete keeps the dialog and says nothing changed.

import type { Request } from '@playwright/test';
import { expect, test, type ApiHandlers } from '../fixtures/test';
import {
  answerDashboards,
  answerThreeDashboards,
  dashboard,
  DASHBOARDS_NOW,
  EVENTS_DESK_ID,
  MY_DASHBOARD_ID,
  threeDashboards,
} from '../fixtures/dashboards';
import { DeleteDashboardDialog } from '../page-objects/admin/delete-dashboard.dialog';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';

/** The three dashboards, the token, and a delete of `id` that answers `reply` once `released`. */
function answerDelete(
  api: ApiHandlers,
  id: string,
  reply: () => { status?: number; json: unknown },
  released: Promise<void> = Promise.resolve(),
): Request[] {
  const sent: Request[] = [];
  answerThreeDashboards(api);
  api.on('GET', '/admin/v1/auth/antiforgery', () => ({ json: { request_token: 'tok_1' } }));
  api.on('DELETE', `/admin/v1/dashboards/${id}`, async (request) => {
    sent.push(request);
    await released;
    const answer = reply();
    if (!answer.status) answerDeleted(api, id, (answer.json as { default_id: string }).default_id);
    return answer;
  });
  return sent;
}

/** Once `id` is deleted, the list no longer holds it and `defaultId` reads as the default. */
function answerDeleted(api: ApiHandlers, id: string, defaultId: string): void {
  const list = threeDashboards();
  const items = list.items
    .filter((item) => item.id !== id)
    .map((item) => ({ ...item, is_default: item.id === defaultId }));
  api.on('GET', '/admin/v1/dashboards', () => ({
    json: { ...list, items, total: items.length, default_id: defaultId },
  }));
  const shown = items.find((item) => item.id === defaultId)!;
  api.on('GET', `/admin/v1/dashboards/${defaultId}`, () => ({
    json: dashboard({ id: defaultId, name: shown.name, is_default: true }),
  }));
}

test.describe('Delete dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(DASHBOARDS_NOW);
  });

  // L2-101 AC7, L2-100 AC7: confirmed, deleted, and the default opens in its place.
  test('deletes a dashboard and opens the default in its place', async ({ page, api }) => {
    let release = (): void => undefined;
    const released = new Promise<void>((resolve) => (release = resolve));
    const sent = answerDelete(
      api,
      EVENTS_DESK_ID,
      () => ({ json: { default_id: MY_DASHBOARD_ID } }),
      released,
    );
    const screen = new DashboardsPage(page);
    const dialog = new DeleteDashboardDialog(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await expect(screen.heading).toHaveText('My dashboard');
    await screen.switcher.click();
    await screen.dashboardChoice('Events desk').click();
    await expect(screen.heading).toHaveText('Events desk');

    await screen.more.click();
    await expect(screen.moreItems).toHaveText([
      'New dashboard',
      'Rename',
      'Set as default',
      'Delete dashboard',
    ]);
    await expect(screen.moreItem('Delete dashboard')).toHaveClass(/menu__item--danger/);
    await screen.moreItem('Delete dashboard').click();

    await expect(dialog.title).toHaveText('Delete Events desk?');
    await expect(dialog.description).toHaveText('This can’t be undone.');
    await expect(dialog.text).toHaveText(
      'Its 9 cards are deleted with it. Your other dashboards stay as they are.',
    );
    await expect(dialog.cancel).toBeFocused();

    await dialog.confirm.click();

    await expect(dialog.confirm).toHaveText('Deleting…');
    await expect(dialog.cancel).toBeDisabled();
    expect(sent).toHaveLength(1);
    expect(sent[0].headers()['x-xsrf-token']).toBe('tok_1');

    release();

    await expect(dialog.root).toHaveCount(0);
    await expect.poll(() => screen.path()).toBe(`/dashboards/${MY_DASHBOARD_ID}`);
    await expect(screen.heading).toHaveText('My dashboard');
    await expect(screen.switcher).toHaveText('My dashboard · 2 dashboards');
    await expect(screen.toastTitle).toHaveText('Dashboard deleted');
    await expect(screen.toastText).toHaveText('Events desk was deleted. My dashboard is open.');
    await screen.switcher.click();
    await expect(screen.switcherChoices).toHaveText(['My dashboard Default', 'Sunday checks']);
    await screen.press('Escape');

    // The deleted dashboard's entry was replaced: Back leads to the one opened before it.
    await screen.goBack();
    await expect.poll(() => screen.path()).toBe(`/dashboards/${MY_DASHBOARD_ID}`);
    await expect(screen.heading).toHaveText('My dashboard');
  });

  // L2-101 AC8: deleting the default names the one that becomes the default.
  test('says which dashboard becomes the default when the default is deleted', async ({
    page,
    api,
  }) => {
    answerDelete(api, MY_DASHBOARD_ID, () => ({ json: { default_id: EVENTS_DESK_ID } }));
    const screen = new DashboardsPage(page);
    const dialog = new DeleteDashboardDialog(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await expect(screen.heading).toHaveText('My dashboard');

    await screen.more.click();
    await screen.moreItem('Delete dashboard').click();

    await expect(dialog.title).toHaveText('Delete My dashboard?');
    await expect(dialog.text).toHaveText(
      'Its 9 cards are deleted with it. Your other dashboards stay as they are, and Events desk becomes your default.',
    );

    await dialog.confirm.click();

    await expect.poll(() => screen.path()).toBe(`/dashboards/${EVENTS_DESK_ID}`);
    await expect(screen.heading).toHaveText('Events desk');
    await expect(screen.defaultBadge).toHaveText('Default');
    await expect(screen.toastText).toHaveText('My dashboard was deleted. Events desk is open.');
  });

  // L2-101 AC8: the only dashboard cannot be deleted, and the item says why.
  test('does not delete the only dashboard, saying why', async ({ page, api }) => {
    answerDashboards(api);
    const screen = new DashboardsPage(page);
    const dialog = new DeleteDashboardDialog(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await expect(screen.heading).toHaveText('My dashboard');

    await screen.more.click();
    const item = screen.moreItem('Delete dashboard');
    await expect(item).toHaveAttribute('aria-disabled', 'true');
    await expect(item).toHaveAccessibleDescription('Your only dashboard can’t be deleted');
    await item.focus();
    await screen.press('Enter');

    await expect(dialog.root).toHaveCount(0);
    await expect(screen.moreMenu).toBeVisible();
  });

  // Keep named dashboards design: a failure keeps the dialog and says nothing changed.
  test('says the dashboard was not deleted when the request fails', async ({ page, api }) => {
    answerDelete(api, EVENTS_DESK_ID, () => ({
      status: 503,
      json: { status: 503, trace_id: 'req_7e8f9a0b' },
    }));
    const screen = new DashboardsPage(page);
    const dialog = new DeleteDashboardDialog(page);
    await screen.open(`/dashboards/${EVENTS_DESK_ID}`);
    await expect(screen.heading).toHaveText('Events desk');

    await screen.more.click();
    await screen.moreItem('Delete dashboard').click();
    await dialog.confirm.click();

    await expect(dialog.failureTitle).toHaveText('The dashboard wasn’t deleted');
    await expect(dialog.failure).toContainText(
      'Keryx couldn’t delete it just now. Nothing changed; try again.',
    );
    await expect(dialog.confirm).toHaveText('Delete dashboard');
    expect(screen.path()).toBe(`/dashboards/${EVENTS_DESK_ID}`);
  });

  // ADR 0025: a save on its way is answered before the delete is sent.
  test('waits for a save on its way before deleting', async ({ page, api }) => {
    const order: string[] = [];
    let release = (): void => undefined;
    const released = new Promise<void>((resolve) => (release = resolve));
    answerDelete(api, EVENTS_DESK_ID, () => {
      order.push('delete');
      return { json: { default_id: MY_DASHBOARD_ID } };
    });
    api.on('PUT', `/admin/v1/dashboards/${EVENTS_DESK_ID}/layout`, async () => {
      order.push('layout sent');
      await released;
      order.push('layout answered');
      return {
        json: dashboard({ id: EVENTS_DESK_ID, name: 'Events desk', is_default: false, version: 5 }),
        headers: { etag: '"5"' },
      };
    });
    const screen = new DashboardsPage(page);
    const dialog = new DeleteDashboardDialog(page);
    await screen.open(`/dashboards/${EVENTS_DESK_ID}`);
    await expect(screen.heading).toHaveText('Events desk');

    await screen.cardOptions('Next event').click();
    await screen.sizeChoice('Wide').click();
    await expect(screen.saveStatus).toHaveText('Saving…');
    await screen.more.click();
    await screen.moreItem('Delete dashboard').click();
    await dialog.confirm.click();

    await expect(dialog.confirm).toHaveText('Deleting…');
    await screen.drawn();
    expect(order).toEqual(['layout sent']);

    release();

    await expect.poll(() => screen.path()).toBe(`/dashboards/${MY_DASHBOARD_ID}`);
    expect(order).toEqual(['layout sent', 'layout answered', 'delete']);
  });

  // L2-074: Cancel sends nothing and focus returns to More.
  test('cancels without sending, focus back on More', async ({ page, api }) => {
    const sent = answerDelete(api, EVENTS_DESK_ID, () => ({
      json: { default_id: MY_DASHBOARD_ID },
    }));
    const screen = new DashboardsPage(page);
    const dialog = new DeleteDashboardDialog(page);
    await screen.open(`/dashboards/${EVENTS_DESK_ID}`);
    await expect(screen.heading).toHaveText('Events desk');

    await screen.more.click();
    await screen.moreItem('Delete dashboard').click();
    await dialog.cancel.click();

    await expect(dialog.root).toHaveCount(0);
    await expect(screen.more).toBeFocused();
    expect(sent).toHaveLength(0);
  });
});
