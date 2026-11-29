// Acceptance Test
// Traces to: L2-105 AC1, AC2; ADR 0023
// Description: Every change is saved as it is made: the header reads "Saved", "Saving…" while a
// change is on its way and "Saved" once it is in, as text in a status. A change made from a
// version another tab has moved on from is refused with 412 and applied nowhere: the dialog
// closes and the screen says "This dashboard changed in another tab" with "Reload dashboard",
// which reads the dashboard as it is now.

import { expect, test, type ApiHandlers } from '../fixtures/test';
import {
  answerDashboards,
  dashboard,
  DASHBOARDS_NOW,
  defaultCards,
  MY_DASHBOARD_ID,
} from '../fixtures/dashboards';
import { CardDialog } from '../page-objects/admin/card.dialog';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';

const CARDS = `/admin/v1/dashboards/${MY_DASHBOARD_ID}/cards`;

/** The dashboard once another tab added a collection card: version 3, ten cards. */
const ELSEWHERE = dashboard({
  version: 3,
  cards: [
    ...defaultCards(),
    { id: 'crd_0th3rt4bcrd0', type: 'run_status', title: 'Other tab', settings: {}, size: 'small' },
  ],
});

function answerScreen(api: ApiHandlers): void {
  answerDashboards(api);
  api.on('GET', '/admin/v1/auth/antiforgery', () => ({ json: { request_token: 'tok_1' } }));
}

/** Adds a collection card through the dialog, as staff do. */
async function addCollection(screen: DashboardsPage, dialog: CardDialog): Promise<void> {
  await screen.addCard.click();
  await dialog.type('Collection').check();
  await dialog.submit.click();
  await dialog.submit.click();
}

test.describe('Saving a dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(DASHBOARDS_NOW);
  });

  // L2-105 AC1: "Saving…" while the change is on its way, then "Saved", as text in a status.
  test('reads Saving… while a change is on its way and Saved once it is in', async ({
    page,
    api,
  }) => {
    answerScreen(api);
    let release = (): void => undefined;
    const answered = new Promise<void>((resolve) => (release = resolve));
    api.on('POST', CARDS, async () => {
      await answered;
      return {
        status: 201,
        json: dashboard({
          version: 2,
          cards: [
            ...defaultCards(),
            {
              id: 'crd_c0ll3ct10n10',
              type: 'run_status',
              title: null,
              settings: {},
              size: 'small',
            },
          ],
        }),
      };
    });
    const screen = new DashboardsPage(page);
    const dialog = new CardDialog(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    await expect(screen.saveStatus).toHaveText('Saved');
    await addCollection(screen, dialog);
    await expect(screen.saveStatus).toHaveText('Saving…');

    release();

    await expect(screen.saveStatus).toHaveText('Saved');
    await expect(screen.cards).toHaveCount(10);
  });

  // L2-105 AC2: a change from a stale version is applied nowhere, and the screen says so.
  test(
    'says the dashboard changed in another tab, and reloads it as it is now',
    { tag: '@critical' },
    async ({ page, api }) => {
      answerScreen(api);
      api.on('POST', CARDS, () => ({
        status: 412,
        json: { status: 412, code: 'dashboard_conflict', trace_id: 'req_4' },
      }));
      const screen = new DashboardsPage(page);
      const dialog = new CardDialog(page);
      await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

      await addCollection(screen, dialog);

      await expect(dialog.root).toHaveCount(0);
      await expect(screen.conflict).toHaveAttribute('role', 'alert');
      await expect(screen.conflictTitle).toHaveText('This dashboard changed in another tab');
      await expect(screen.conflict).toContainText(
        'Your last change wasn’t saved, so nothing was overwritten. Reload to see the dashboard as it is now.',
      );
      await expect(screen.conflictReload).toHaveText('Reload dashboard');
      await expect(screen.cards).toHaveCount(9);
      await expect(screen.saveStatus).toHaveText('Saved');

      api.on('GET', `/admin/v1/dashboards/${MY_DASHBOARD_ID}`, () => ({ json: ELSEWHERE }));
      await screen.conflictReload.click();

      await expect(screen.conflict).toHaveCount(0);
      await expect(screen.cardTitles.last()).toHaveText('Other tab');
      await expect(screen.cards).toHaveCount(10);
    },
  );
});
