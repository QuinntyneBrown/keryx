// Acceptance Test
// Traces to: L2-104 AC3, AC5; L2-105 AC3; L2-110 AC3
// Description: In edit mode each card's menu adds "Move earlier" and "Move later", disabled
// (aria-disabled, still focusable, doing nothing) on the first and the last card. Chosen by
// keyboard, "Move later" moves the card one place on at once, saves the layout, keeps focus on
// the card's options button and announces its new place; Tab then reads the cards in the new
// order, and "Move earlier" moves it back the same way. A move whose save fails is put back and says so with "Try again".

import type { Request } from '@playwright/test';
import { expect, test, type ApiHandlers } from '../fixtures/test';
import {
  answerDashboards,
  dashboard,
  DASHBOARDS_NOW,
  DEFAULT_TITLES,
  defaultCards,
  MY_DASHBOARD_ID,
} from '../fixtures/dashboards';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';

const LAYOUT = `/admin/v1/dashboards/${MY_DASHBOARD_ID}/layout`;
const FIRST = 'Next event';
const LAST = 'API requests · 24 hours';

/** The default cards with the first two swapped, as "Move later" on the first leaves them. */
function swapped() {
  const [first, second, ...rest] = defaultCards();
  return [second, first, ...rest];
}

function answerScreen(api: ApiHandlers): void {
  answerDashboards(api);
  api.on('GET', '/admin/v1/auth/antiforgery', () => ({ json: { request_token: 'tok_1' } }));
}

test.describe('Move a card from its menu', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(DASHBOARDS_NOW);
  });

  // L2-104 AC3, AC5: the moves join the menu in edit mode, disabled at the ends.
  test('offers Move earlier and Move later in edit mode, disabled at the ends', async ({
    page,
    api,
  }) => {
    answerScreen(api);
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.cardOptions(FIRST).click();
    await expect(screen.menuItem('Move earlier')).toHaveCount(0);
    await page.keyboard.press('Escape');

    await screen.editLayout.click();
    await screen.cardOptions(FIRST).click();

    await expect(screen.menuItems()).toHaveText([
      'Configure…',
      'Small',
      'Wide',
      'Tall',
      'Large',
      'Full width',
      'Move earlier',
      'Move later',
      'Remove',
    ]);
    await expect(screen.menuItem('Move earlier')).toHaveAttribute('aria-disabled', 'true');
    await expect(screen.menuItem('Move later')).not.toHaveAttribute('aria-disabled', 'true');
    // Disabled stays focusable, and choosing it does nothing: the menu stays open.
    await screen.menuItem('Move earlier').focus();
    await page.keyboard.press('Enter');
    await screen.drawn();
    await expect(screen.menuItem('Move earlier')).toBeFocused();
    await expect(screen.cardTitles).toHaveText(DEFAULT_TITLES);
    await page.keyboard.press('Escape');

    await screen.reveal(LAST);
    await screen.cardOptions(LAST).click();
    await expect(screen.menuItem('Move later')).toHaveAttribute('aria-disabled', 'true');
    await expect(screen.menuItem('Move earlier')).not.toHaveAttribute('aria-disabled', 'true');
  });

  // L2-104 AC5, L2-110 AC3: by keyboard, the card moves, keeps focus and is announced.
  test('moves a card one place on by keyboard, keeping focus on it, and saves the order', async ({
    page,
    api,
  }) => {
    answerScreen(api);
    const sent: Request[] = [];
    api.on('PUT', LAYOUT, (request) => {
      sent.push(request);
      const version = sent.length + 1;
      const cards = sent.length === 1 ? swapped() : defaultCards();
      return { json: dashboard({ version, cards }), headers: { etag: `"${version}"` } };
    });
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.editLayout.click();

    await screen.cardOptions(FIRST).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('End');
    await page.keyboard.press('ArrowUp');
    await expect(screen.menuItem('Move later')).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(screen.cardTitles).toHaveText([
      DEFAULT_TITLES[1],
      FIRST,
      ...DEFAULT_TITLES.slice(2),
    ]);
    await expect(screen.cardOptions(FIRST)).toBeFocused();
    await expect(screen.announcement).toHaveText('Next event moved to place 2 of 9');
    await expect(screen.saveStatus).toHaveText('Saved');
    expect(sent).toHaveLength(1);
    expect(sent[0].headers()['if-match']).toBe('"1"');
    expect(sent[0].postDataJSON()).toEqual({
      cards: swapped().map((card) => ({ id: card.id, size: card.size })),
    });

    // Tab reads the cards in their new order: back from the moved card is the one now before it,
    // a metric, whose last control is its "Pause live updates" (L2-107 AC5) once its data is in.
    await expect(screen.pause(DEFAULT_TITLES[1])).toBeVisible();
    await page.keyboard.press('Shift+Tab');
    await expect(screen.pause(DEFAULT_TITLES[1])).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(screen.cardOptions(DEFAULT_TITLES[1])).toBeFocused();

    // Moved back earlier, the card itself moves in the grid, and focus still stays on it.
    await screen.cardOptions(FIRST).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('End');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    await expect(screen.menuItem('Move earlier')).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(screen.cardTitles).toHaveText(DEFAULT_TITLES);
    await expect(screen.cardOptions(FIRST)).toBeFocused();
    await expect(screen.announcement).toHaveText('Next event moved to place 1 of 9');
    await expect(screen.saveStatus).toHaveText('Saved');
    expect(sent).toHaveLength(2);
    expect(sent[1].headers()['if-match']).toBe('"2"');
  });

  // L2-105 AC3: a failed move is put back and offers Try again.
  test('puts the card back at its place when the move fails', async ({ page, api }) => {
    answerScreen(api);
    api.on('PUT', LAYOUT, () => ({
      status: 500,
      json: { status: 500, code: 'internal_error', trace_id: 'req_9' },
    }));
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.editLayout.click();

    await screen.cardOptions(FIRST).click();
    await screen.menuItem('Move later').click();

    await expect(screen.toastTitle).toHaveText('Your change wasn’t saved');
    await expect(screen.toastText).toHaveText(
      `Keryx couldn’t save the new place of ${FIRST}. It is back as it was.`,
    );
    await expect(screen.toastAction).toHaveText('Try again');
    await expect(screen.cardTitles).toHaveText(DEFAULT_TITLES);
  });
});
