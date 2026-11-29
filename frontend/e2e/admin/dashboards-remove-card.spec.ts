// Acceptance Test
// Traces to: L2-103 AC5; L2-105 AC1, AC3, AC4; L2-075; ADR 0023
// Description: "Remove" in a card's menu takes the card off at once, moves focus to the next
// card's heading (or to "Add card" when none is left) and says "Card removed" with "Undo"; the
// removal is saved with the dashboard's version. Undo adds the card back at its place with its
// settings and size, sent after the removal's answer. A removal whose save fails puts the card
// back and says so with "Try again".

import type { Request } from '@playwright/test';
import { expect, test, type ApiHandlers } from '../fixtures/test';
import {
  answerDashboards,
  dashboard,
  DASHBOARDS_NOW,
  DEFAULT_TITLES,
  defaultCards,
  type FixtureCard,
  metricCards,
  MY_DASHBOARD_ID,
} from '../fixtures/dashboards';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';

const CARDS = `/admin/v1/dashboards/${MY_DASHBOARD_ID}/cards`;
const EVENTS = 'crd_upc0m1ng7d05';
const TITLE = 'Upcoming events · 7 days';
const RETURNED = 'crd_r3turn3d0005';

/** The default dashboard without the upcoming events card, at version 2. */
function without(): Record<string, unknown> {
  return dashboard({ version: 2, cards: defaultCards().filter((card) => card.id !== EVENTS) });
}

function answerScreen(api: ApiHandlers): void {
  answerDashboards(api);
  api.on('GET', '/admin/v1/auth/antiforgery', () => ({ json: { request_token: 'tok_1' } }));
}

async function removeEvents(screen: DashboardsPage): Promise<void> {
  await screen.reveal(TITLE);
  await screen.cardOptions(TITLE).click();
  await screen.menuItem('Remove').click();
}

test.describe('Remove a card', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(DASHBOARDS_NOW);
  });

  // L2-103 AC5, L2-105 AC1: off at once, focus on the next card, "Card removed" with Undo.
  test('takes the card off at once, focuses the next card and offers Undo', async ({
    page,
    api,
  }) => {
    answerScreen(api);
    const sent: Request[] = [];
    let release = (): void => undefined;
    const answered = new Promise<void>((resolve) => (release = resolve));
    api.on('DELETE', `${CARDS}/${EVENTS}`, async (request) => {
      sent.push(request);
      await answered;
      return { json: without(), headers: { etag: '"2"' } };
    });
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);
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

    await screen.menuItem('Remove').click();

    await expect(screen.card(TITLE)).toHaveCount(0);
    await expect(screen.cards).toHaveCount(8);
    expect(await screen.focusedIsCardHeading()).toBe(true);
    expect(await screen.focusedText()).toBe('Live collection');
    await expect(screen.toastTitle).toHaveText('Card removed');
    await expect(screen.toastText).toHaveText(`${TITLE} was removed from My dashboard.`);
    await expect(screen.toastAction).toHaveText('Undo');
    await expect(screen.saveStatus).toHaveText('Saving…');
    expect(sent).toHaveLength(1);
    expect(sent[0].headers()['if-match']).toBe('"1"');
    expect(sent[0].headers()['x-xsrf-token']).toBe('tok_1');

    release();

    await expect(screen.saveStatus).toHaveText('Saved');
    await expect(screen.cards).toHaveCount(8);
  });

  // L2-103 AC5, L2-105 AC4: Undo returns the card at its place, sent after the removal's answer.
  test('returns the card at its place with its settings and size on Undo', async ({
    page,
    api,
  }) => {
    answerScreen(api);
    let release = (): void => undefined;
    const answered = new Promise<void>((resolve) => (release = resolve));
    const order: string[] = [];
    api.on('DELETE', `${CARDS}/${EVENTS}`, async () => {
      order.push('remove');
      await answered;
      order.push('removed');
      return { json: without() };
    });
    let added: Request | null = null;
    api.on('POST', CARDS, (request) => {
      order.push('add');
      added = request;
      const cards: FixtureCard[] = defaultCards().map((card) =>
        card.id === EVENTS ? { ...card, id: RETURNED } : card,
      );
      return { status: 201, json: dashboard({ version: 3, cards }) };
    });
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    await removeEvents(screen);
    await screen.toastAction.click();
    // The add waits for the removal's answer: no two saves are ever in flight.
    expect(order).toEqual(['remove']);
    release();

    await expect(screen.cardTitles).toHaveText(DEFAULT_TITLES);
    expect(order).toEqual(['remove', 'removed', 'add']);
    expect(added!.headers()['if-match']).toBe('"2"');
    expect(added!.postDataJSON()).toEqual({
      type: 'events_list',
      settings: { category: 'any', count: 5, range: '7d', region: 'any', status: 'published' },
      size: 'tall',
      position: 4,
    });
    await expect(screen.card(TITLE)).toHaveAttribute('data-size', 'tall');
    expect(await screen.focusedText()).toBe(TITLE);
    await expect(screen.saveStatus).toHaveText('Saved');
  });

  // L2-105 AC3: a failed removal puts the card back and offers Try again.
  test('puts the card back when its removal fails, and tries again', async ({ page, api }) => {
    answerScreen(api);
    let fail = true;
    api.on('DELETE', `${CARDS}/${EVENTS}`, () =>
      fail
        ? { status: 500, json: { status: 500, code: 'internal_error', trace_id: 'req_6' } }
        : { json: without() },
    );
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    await removeEvents(screen);

    await expect(screen.toast).toHaveClass(/toast--danger/);
    await expect(screen.toastTitle).toHaveText('Your change wasn’t saved');
    await expect(screen.toastText).toHaveText(
      `Keryx couldn’t remove ${TITLE}. It is back as it was.`,
    );
    await expect(screen.toastAction).toHaveText('Try again');
    await expect(screen.cardTitles).toHaveText(DEFAULT_TITLES);
    await expect(screen.saveStatus).toHaveText('Saved');

    fail = false;
    await screen.toastAction.click();

    await expect(screen.card(TITLE)).toHaveCount(0);
    await expect(screen.cards).toHaveCount(8);
  });

  // L2-103 AC5: with none left, focus moves to "Add card".
  test('moves focus to Add card when the last card is removed', async ({ page, api }) => {
    answerScreen(api);
    const [only] = metricCards(1);
    api.on('GET', `/admin/v1/dashboards/${MY_DASHBOARD_ID}`, () => ({
      json: dashboard({ cards: [only] }),
    }));
    api.on('DELETE', `${CARDS}/${only.id}`, () => ({ json: dashboard({ version: 2, cards: [] }) }));
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    await screen.cardOptions('New articles · 24 hours').click();
    await screen.menuItem('Remove').click();

    await expect(screen.pageStateTitle).toHaveText('This dashboard has no cards yet');
    await expect(screen.addCard).toBeFocused();
  });
});
