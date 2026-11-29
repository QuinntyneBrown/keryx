// Acceptance Test
// Traces to: L2-104 AC2, AC7; L2-105 AC1, AC2, AC3; L2-108 AC1
// Description: A card's menu offers the five sizes as a group of choices with the current one
// checked. Choosing one resizes the card at once, announces "Next event is now wide" politely and
// saves the whole layout with PUT /layout and the dashboard's version; the menu then shows the new
// size checked. A latest event at one row keeps its title and start, its place and foot left for
// two rows. A resize whose save fails is put back and says so with "Try again"; one refused as a
// conflict shows the page's conflict notice.

import type { Request } from '@playwright/test';
import { expect, test, type ApiHandlers } from '../fixtures/test';
import {
  answerDashboards,
  dashboard,
  DASHBOARDS_NOW,
  defaultCards,
  type CardSize,
  MY_DASHBOARD_ID,
} from '../fixtures/dashboards';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';

const LAYOUT = `/admin/v1/dashboards/${MY_DASHBOARD_ID}/layout`;
const TITLE = 'Next event';

/** The default layout as the API takes it, with the first card at `size`. */
function layoutWithFirst(size: CardSize) {
  return defaultCards().map((card, index) => ({
    id: card.id,
    size: index === 0 ? size : card.size,
  }));
}

/** The default dashboard saved with its first card at `size`, at `version`. */
function savedWithFirst(size: CardSize, version: number) {
  return dashboard({
    version,
    cards: defaultCards().map((card, index) => (index === 0 ? { ...card, size } : card)),
  });
}

function answerScreen(api: ApiHandlers): void {
  answerDashboards(api);
  api.on('GET', '/admin/v1/auth/antiforgery', () => ({ json: { request_token: 'tok_1' } }));
}

test.describe('Resize a card from its menu', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(DASHBOARDS_NOW);
  });

  // L2-104 AC2, L2-105 AC1, AC2: five sizes, the current checked; a choice shows, says and saves.
  test(
    'offers the five sizes with the current one checked, and saves the one chosen',
    { tag: '@critical' },
    async ({ page, api }) => {
      answerScreen(api);
      const sent: Request[] = [];
      let release = (): void => undefined;
      const answered = new Promise<void>((resolve) => (release = resolve));
      api.on('PUT', LAYOUT, async (request) => {
        sent.push(request);
        await answered;
        return { json: savedWithFirst('wide', 2), headers: { etag: '"2"' } };
      });
      const screen = new DashboardsPage(page);
      await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
      await expect(screen.card(TITLE)).toHaveAttribute('data-size', 'large');

      await screen.cardOptions(TITLE).click();

      await expect(screen.menuItems()).toHaveText([
        'Configure…',
        'Small',
        'Wide',
        'Tall',
        'Large',
        'Full width',
        'Remove',
      ]);
      await expect(screen.sizeChoices()).toHaveText([
        'Small',
        'Wide',
        'Tall',
        'Large',
        'Full width',
      ]);
      await expect(screen.checkedSize()).toHaveText('Large');

      await screen.sizeChoice('Wide').click();

      await expect(screen.card(TITLE)).toHaveAttribute('data-size', 'wide');
      await expect(screen.announcement).toHaveText('Next event is now wide');
      await expect(screen.saveStatus).toHaveText('Saving…');
      await expect(screen.cardOptions(TITLE)).toBeFocused();
      expect(sent).toHaveLength(1);
      expect(sent[0].headers()['if-match']).toBe('"1"');
      expect(sent[0].headers()['x-xsrf-token']).toBe('tok_1');
      expect(sent[0].postDataJSON()).toEqual({ cards: layoutWithFirst('wide') });

      release();

      await expect(screen.saveStatus).toHaveText('Saved');
      await expect(screen.card(TITLE)).toHaveAttribute('data-size', 'wide');
      await screen.cardOptions(TITLE).click();
      await expect(screen.checkedSize()).toHaveText('Wide');
    },
  );

  // L2-104 AC7: at one row a latest event keeps its category, region, title and start.
  test('shows a latest event at one row with its title and start, its place and source at two', async ({
    page,
    api,
  }) => {
    answerScreen(api);
    api.on('PUT', LAYOUT, () => ({ json: savedWithFirst('wide', 2) }));
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    const event = screen.eventCard(TITLE);
    await expect(event.facts).toHaveCount(2);
    await expect(event.facts.nth(1)).toBeVisible();
    await expect(event.organization).toBeVisible();

    await screen.cardOptions(TITLE).click();
    await screen.sizeChoice('Wide').click();

    await expect(event.category).toBeVisible();
    await expect(event.region).toBeVisible();
    await expect(event.title).toBeVisible();
    await expect(event.facts.nth(0)).toBeVisible();
    await expect(event.facts.nth(1)).toBeHidden();
    await expect(event.organization).toBeHidden();
    await expect(event.link).toBeHidden();
    expect(await screen.overflows(TITLE)).toBe(false);
  });

  // L2-105 AC3: a failed resize is put back and offers Try again, which saves it.
  test('puts the size back when its save fails, and tries again', async ({ page, api }) => {
    answerScreen(api);
    let fail = true;
    api.on('PUT', LAYOUT, () =>
      fail
        ? { status: 500, json: { status: 500, code: 'internal_error', trace_id: 'req_7' } }
        : { json: savedWithFirst('full', 2) },
    );
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    await screen.cardOptions(TITLE).click();
    await screen.sizeChoice('Full width').click();

    await expect(screen.toast).toHaveClass(/toast--danger/);
    await expect(screen.toastTitle).toHaveText('Your change wasn’t saved');
    await expect(screen.toastText).toHaveText(
      `Keryx couldn’t save the new size of ${TITLE}. It is back as it was.`,
    );
    await expect(screen.card(TITLE)).toHaveAttribute('data-size', 'large');
    await expect(screen.saveStatus).toHaveText('Saved');

    fail = false;
    await screen.toastAction.click();

    await expect(screen.card(TITLE)).toHaveAttribute('data-size', 'full');
    await expect(screen.saveStatus).toHaveText('Saved');
  });

  // L2-105 AC2: a resize from a stale version is applied nowhere, and the page says so.
  test('shows the conflict and the size as saved when the dashboard changed in another tab', async ({
    page,
    api,
  }) => {
    answerScreen(api);
    api.on('PUT', LAYOUT, () => ({
      status: 412,
      json: { status: 412, code: 'dashboard_conflict', trace_id: 'req_8' },
    }));
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    await screen.cardOptions(TITLE).click();
    await screen.sizeChoice('Small').click();

    await expect(screen.conflictTitle).toHaveText('This dashboard changed in another tab');
    await expect(screen.card(TITLE)).toHaveAttribute('data-size', 'large');
    await expect(screen.toast).toHaveCount(0);
  });
});
