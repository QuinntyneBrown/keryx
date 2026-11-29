// Acceptance Test
// Traces to: L2-104 AC4; L2-105 AC1; L2-111 AC1; ADR 0024
// Description: In edit mode a card dragged by its grip and dropped on another card takes that
// card's place in the order, the drop is announced and the whole layout is saved. A resize corner
// dragged shows the nearest of the five sizes as the pointer moves and, released, keeps it and
// saves it. Leaving edit mode and entering it again attaches the drag once more, so one drop is
// one save. The drag code arrives only with edit mode (its own chunk).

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

function answerScreen(api: ApiHandlers, sent: Request[]): void {
  answerDashboards(api);
  api.on('GET', '/admin/v1/auth/antiforgery', () => ({ json: { request_token: 'tok_1' } }));
  api.on('PUT', LAYOUT, (request) => {
    sent.push(request);
    const version = sent.length + 1;
    const placed = new Map(defaultCards().map((card) => [card.id, card]));
    const body = request.postDataJSON() as { cards: { id: string; size: string }[] };
    const cards = body.cards.map((entry) => ({ ...placed.get(entry.id)!, size: entry.size }));
    return { json: dashboard({ version, cards }), headers: { etag: `"${version}"` } };
  });
}

test.describe('Drag cards in edit mode', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(DASHBOARDS_NOW);
  });

  // L2-104 AC4: dropped on the third card, the first takes the third place.
  test('moves a card dragged by its grip to the place it is dropped, and saves the order', async ({
    page,
    api,
  }) => {
    const sent: Request[] = [];
    answerScreen(api, sent);
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.editLayout.click();

    await screen.dragOnto(FIRST, DEFAULT_TITLES[2]);

    const moved = [DEFAULT_TITLES[1], DEFAULT_TITLES[2], FIRST, ...DEFAULT_TITLES.slice(3)];
    await expect(screen.cardTitles).toHaveText(moved);
    await expect(screen.announcement).toHaveText('Next event moved to place 3 of 9');
    await expect(screen.saveStatus).toHaveText('Saved');
    expect(sent).toHaveLength(1);
    const [first, second, third, ...rest] = defaultCards();
    expect(sent[0].postDataJSON()).toEqual({
      cards: [second, third, first, ...rest].map((card) => ({ id: card.id, size: card.size })),
    });
  });

  // L2-104 AC4: the corner snaps to the nearest size as it moves, and keeps it on release.
  test('snaps a card to the nearest size as its corner is dragged, and saves it', async ({
    page,
    api,
  }) => {
    const sent: Request[] = [];
    answerScreen(api, sent);
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.editLayout.click();
    await expect(screen.item(FIRST)).toHaveAttribute('data-size', 'large');

    // Large spans 2 × 2: pulled in to a quarter of it, it shows as small before it is let go.
    await screen.pullCorner(FIRST, 0.3, 0.3);
    await expect(screen.item(FIRST)).toHaveAttribute('data-size', 'small');
    expect(sent).toHaveLength(0);
    await screen.release();

    await expect(screen.item(FIRST)).toHaveAttribute('data-size', 'small');
    await expect(screen.announcement).toHaveText('Next event is now small');
    await expect(screen.saveStatus).toHaveText('Saved');
    expect(sent).toHaveLength(1);
    expect(sent[0].postDataJSON()).toEqual({
      cards: defaultCards().map((card, index) => ({
        id: card.id,
        size: index === 0 ? 'small' : card.size,
      })),
    });
  });

  // ADR 0024: leaving edit mode disposes the drag; entering again attaches it once.
  test('drags again after Done and Edit layout, one drop saving once', async ({ page, api }) => {
    const sent: Request[] = [];
    answerScreen(api, sent);
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.editLayout.click();
    await expect(screen.grips).toHaveCount(9);
    await screen.editLayout.click();
    await expect(screen.grips).toHaveCount(0);
    await screen.editLayout.click();

    await screen.dragOnto(FIRST, DEFAULT_TITLES[1]);

    await expect(screen.cardTitles).toHaveText([
      DEFAULT_TITLES[1],
      FIRST,
      ...DEFAULT_TITLES.slice(2),
    ]);
    await expect(screen.saveStatus).toHaveText('Saved');
    await screen.drawn();
    expect(sent).toHaveLength(1);
  });
});
