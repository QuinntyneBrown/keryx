// Acceptance Test
// Traces to: L2-104 AC3; L2-100 AC6; ADR 0021, ADR 0024
// Description: "Edit layout" in the header turns on edit mode: the button reads "Done" with
// aria-pressed="true", a notice says how to arrange the cards, and each card shows its grip and
// its resize corner. "Done" or Escape ends it; Escape that closes a card's menu leaves edit mode
// on. Entering and leaving edit mode draws no card again: no card reads its data again.

import type { Request } from '@playwright/test';
import { expect, test, type ApiHandlers } from '../fixtures/test';
import {
  answerDashboards,
  CARD_DATA,
  DASHBOARDS_NOW,
  MY_DASHBOARD_ID,
} from '../fixtures/dashboards';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';

const NOTICE =
  'Drag a card by its grip to move it and by its corner to resize it, or use each card’s menu: Size, Move earlier, Move later. Changes save as you make them.';

function answerScreen(api: ApiHandlers): void {
  answerDashboards(api);
  api.on('GET', '/admin/v1/auth/antiforgery', () => ({ json: { request_token: 'tok_1' } }));
}

test.describe('Edit layout', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(DASHBOARDS_NOW);
  });

  // L2-104 AC3: Done with aria-pressed, the notice, a grip and a corner on every card.
  test('turns on edit mode with Done, the notice, and each card’s grip and corner', async ({
    page,
    api,
  }) => {
    answerScreen(api);
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await expect(screen.headerActions).toHaveText([
      'My dashboard · 1 dashboard',
      'Add card',
      'Edit layout',
      '',
    ]);
    await expect(screen.editLayout).toHaveAttribute('aria-pressed', 'false');
    await expect(screen.grips).toHaveCount(0);
    await expect(screen.resizeCorners).toHaveCount(0);

    await screen.editLayout.click();

    await expect(screen.editLayout).toHaveText('Done');
    await expect(screen.editLayout).toHaveAttribute('aria-pressed', 'true');
    await expect(screen.editLayout).toBeFocused();
    await expect(screen.bento).toHaveClass(/\bbento--editing\b/);
    await expect(screen.editNotice).toHaveText(NOTICE);
    await expect(screen.grips).toHaveCount(9);
    await expect(screen.resizeCorners).toHaveCount(9);
    await expect(screen.grips.first()).toBeVisible();
    await expect(screen.resizeCorners.first()).toBeVisible();
    await expect(screen.cards.first()).toHaveAttribute('data-editing', '');

    await screen.editLayout.click();

    await expect(screen.editLayout).toHaveText('Edit layout');
    await expect(screen.editLayout).toHaveAttribute('aria-pressed', 'false');
    await expect(screen.bento).not.toHaveClass(/\bbento--editing\b/);
    await expect(screen.editNotice).toHaveCount(0);
    await expect(screen.grips).toHaveCount(0);
  });

  // L2-104 AC3: Escape ends edit mode, but first closes an open menu.
  test('ends edit mode on Escape, after Escape has closed an open menu', async ({ page, api }) => {
    answerScreen(api);
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.editLayout.click();

    await screen.cardOptions('Next event').click();
    await page.keyboard.press('Escape');

    await expect(screen.menuItems()).toHaveCount(0);
    await screen.drawn();
    await expect(screen.editLayout).toHaveAttribute('aria-pressed', 'true');
    await expect(screen.grips).toHaveCount(9);

    await page.keyboard.press('Escape');

    await expect(screen.editLayout).toHaveAttribute('aria-pressed', 'false');
    await expect(screen.grips).toHaveCount(0);
  });

  // ADR 0024: one grid in both modes, so no card reads its data again.
  test('reads no card’s data again on entering or leaving edit mode', async ({ page, api }) => {
    answerScreen(api);
    const reads: Request[] = [];
    page.on('request', (request) => {
      if (CARD_DATA.test(new URL(request.url()).pathname)) reads.push(request);
    });
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await expect(screen.metricValue('New articles · 24 hours')).toHaveText('59');
    const before = reads.length;

    await screen.editLayout.click();
    await expect(screen.grips).toHaveCount(9);
    await screen.editLayout.click();
    await expect(screen.grips).toHaveCount(0);

    await expect(screen.metricValue('New articles · 24 hours')).toHaveText('59');
    expect(reads).toHaveLength(before);
  });
});
