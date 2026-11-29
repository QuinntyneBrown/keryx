// Acceptance Test
// Traces to: L2-101 AC6; L2-100 AC6; L2-105 AC3; decision 25
// Description: On a dashboard that is not the default, More offers "Set as default" after
// Rename; chosen, it is sent, the dashboard is marked "Default", the previous default is no longer
// marked in the switcher, the change is announced politely and More no longer offers it. On the
// default it is not offered. A refused change leaves the marks as they were and says so.

import type { Request } from '@playwright/test';
import { expect, test, type ApiHandlers } from '../fixtures/test';
import {
  answerThreeDashboards,
  dashboard,
  DASHBOARDS_NOW,
  EVENTS_DESK_ID,
} from '../fixtures/dashboards';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';

const PATH = `/admin/v1/dashboards/${EVENTS_DESK_ID}/default`;

function answerSetDefault(
  api: ApiHandlers,
  reply: () => { status?: number; json: unknown },
): Request[] {
  const sent: Request[] = [];
  answerThreeDashboards(api);
  api.on('GET', '/admin/v1/auth/antiforgery', () => ({ json: { request_token: 'tok_1' } }));
  api.on('POST', PATH, (request) => {
    sent.push(request);
    return reply();
  });
  return sent;
}

test.describe('Set as default', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(DASHBOARDS_NOW);
  });

  // L2-101 AC6: the default moves, and the switcher says so in words.
  test('makes another dashboard the default, marking it in words', async ({ page, api }) => {
    const sent = answerSetDefault(api, () => ({
      json: dashboard({ id: EVENTS_DESK_ID, name: 'Events desk', is_default: true, version: 4 }),
    }));
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${EVENTS_DESK_ID}`);
    await expect(screen.heading).toHaveText('Events desk');
    await expect(screen.defaultBadge).toHaveCount(0);

    await screen.more.click();
    await expect(screen.moreItems).toHaveText([
      'New dashboard',
      'Rename',
      'Set as default',
      'Delete dashboard',
    ]);
    await screen.moreItem('Set as default').click();

    await expect(screen.defaultBadge).toHaveText('Default');
    expect(sent).toHaveLength(1);
    expect(sent[0].headers()['x-xsrf-token']).toBe('tok_1');
    await expect(screen.announcement).toHaveText('Events desk is now your default dashboard');
    await expect(screen.more).toBeFocused();
    await screen.switcher.click();
    await expect(screen.switcherChoices).toHaveText([
      'My dashboard',
      'Events desk Default',
      'Sunday checks',
    ]);
    await screen.press('Escape');
    await screen.more.click();
    await expect(screen.moreItems).toHaveText(['New dashboard', 'Rename', 'Delete dashboard']);
  });

  // L2-105 AC3: a refusal changes no mark and offers Try again.
  test('says the default was not changed when the request fails', async ({ page, api }) => {
    let failing = true;
    const sent = answerSetDefault(api, () =>
      failing
        ? { status: 503, json: { status: 503, trace_id: 'req_4c5d6e7f' } }
        : { json: dashboard({ id: EVENTS_DESK_ID, name: 'Events desk', is_default: true }) },
    );
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${EVENTS_DESK_ID}`);
    await expect(screen.heading).toHaveText('Events desk');

    await screen.more.click();
    await screen.moreItem('Set as default').click();

    await expect(screen.toastTitle).toHaveText('Your change wasn’t saved');
    await expect(screen.toastText).toHaveText('Keryx couldn’t make Events desk your default.');
    await expect(screen.toastAction).toHaveText('Try again');
    await expect(screen.defaultBadge).toHaveCount(0);

    failing = false;
    await screen.toastAction.click();

    await expect(screen.defaultBadge).toHaveText('Default');
    expect(sent).toHaveLength(2);
  });
});
