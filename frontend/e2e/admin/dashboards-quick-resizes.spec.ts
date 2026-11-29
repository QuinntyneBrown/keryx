// Acceptance Test
// Traces to: L2-105 AC1, AC3, AC4; L2-104 AC2, AC6
// Description: Five sizes chosen one after another on two cards, faster than the API answers, each show at
// once and are saved one at a time in the order chosen, each with the version the last answer
// gave and the layout as last saved with that size laid on. When all are answered, what is saved
// is what the screen shows. One that fails is put back on its own, and the others are kept.

import type { Request } from '@playwright/test';
import { expect, test, type ApiHandlers } from '../fixtures/test';
import {
  answerDashboards,
  dashboard,
  DASHBOARDS_NOW,
  DEFAULT_TITLES,
  defaultCards,
  type CardSize,
  MY_DASHBOARD_ID,
} from '../fixtures/dashboards';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';

const LAYOUT = `/admin/v1/dashboards/${MY_DASHBOARD_ID}/layout`;
const TITLE = 'Next event';

/** Five choices, alternating between the first two cards, each a size the card does not have. */
const CHOICES: readonly { card: number; name: string; size: CardSize }[] = [
  { card: 0, name: 'Small', size: 'small' },
  { card: 1, name: 'Wide', size: 'wide' },
  { card: 0, name: 'Tall', size: 'tall' },
  { card: 1, name: 'Full width', size: 'full' },
  { card: 0, name: 'Wide', size: 'wide' },
];

interface Layout {
  cards: { id: string; size: CardSize }[];
}

/** The default layout with the given choices laid on in order. */
function layoutAfter(choices: readonly { card: number; size: CardSize }[]): Layout['cards'] {
  const cards = defaultCards().map((card) => ({ id: card.id, size: card.size as CardSize }));
  for (const choice of choices) cards[choice.card] = { ...cards[choice.card], size: choice.size };
  return cards;
}

/**
 * A layout endpoint that holds every answer until `release`, then answers in turn as the API
 * would: a stale version is 412, the request numbered `failing` (from 1) is 500, and any other
 * stores the layout and goes up one version.
 */
function answerLayouts(api: ApiHandlers, failing = 0) {
  const sent: Request[] = [];
  let version = 1;
  let stored: Layout['cards'] = defaultCards().map((card) => ({ id: card.id, size: card.size }));
  let release = (): void => undefined;
  const released = new Promise<void>((resolve) => (release = resolve));
  answerDashboards(api);
  api.on('GET', '/admin/v1/auth/antiforgery', () => ({ json: { request_token: 'tok_1' } }));
  api.on('PUT', LAYOUT, async (request) => {
    sent.push(request);
    const number = sent.length;
    await released;
    if (request.headers()['if-match'] !== `"${version}"`) {
      return { status: 412, json: { status: 412, code: 'dashboard_conflict', trace_id: 'req_1' } };
    }
    if (number === failing) {
      return { status: 500, json: { status: 500, code: 'internal_error', trace_id: 'req_2' } };
    }
    stored = (request.postDataJSON() as Layout).cards;
    version += 1;
    const byId = new Map(defaultCards().map((card) => [card.id, card]));
    const cards = stored.map((entry) => ({ ...byId.get(entry.id)!, size: entry.size }));
    return { json: dashboard({ version, cards }), headers: { etag: `"${version}"` } };
  });
  return { sent, release, stored: () => stored, version: () => version };
}

test.describe('Quick resizes', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(DASHBOARDS_NOW);
  });

  // L2-105 AC1, AC4: each shows at once; they are saved in order; saved matches the screen.
  test('saves five quick resizes one at a time, in order, ending as the screen shows', async ({
    page,
    api,
  }) => {
    const server = answerLayouts(api);
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    for (const choice of CHOICES) {
      const title = DEFAULT_TITLES[choice.card];
      await screen.cardOptions(title).click();
      await screen.sizeChoice(choice.name).click();
      await expect(screen.item(title)).toHaveAttribute('data-size', choice.size);
    }
    await expect(screen.saveStatus).toHaveText('Saving…');
    // One request at a time: the first waits for its answer, the others for their turn.
    expect(server.sent).toHaveLength(1);

    server.release();

    await expect(screen.saveStatus).toHaveText('Saved');
    await expect.poll(() => server.version()).toBe(6);
    expect(server.sent.map((request) => request.headers()['if-match'])).toEqual([
      '"1"',
      '"2"',
      '"3"',
      '"4"',
      '"5"',
    ]);
    // Each carries the layout as last saved with its own choice laid on, not the later ones.
    expect(server.sent.map((request) => (request.postDataJSON() as Layout).cards)).toEqual(
      CHOICES.map((_, index) => layoutAfter(CHOICES.slice(0, index + 1))),
    );
    await expect(screen.item(TITLE)).toHaveAttribute('data-size', 'wide');
    await expect(screen.item(DEFAULT_TITLES[1])).toHaveAttribute('data-size', 'full');
    expect(server.stored()).toEqual(layoutAfter(CHOICES));
  });

  // L2-105 AC3: the third fails and is put back on its own; the fourth and fifth are saved
  // without it.
  test('drops only the resize whose save fails, and saves the ones after it', async ({
    page,
    api,
  }) => {
    const server = answerLayouts(api, 3);
    const screen = new DashboardsPage(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    for (const choice of CHOICES) {
      await screen.cardOptions(DEFAULT_TITLES[choice.card]).click();
      await screen.sizeChoice(choice.name).click();
    }
    server.release();

    await expect(screen.toastText).toHaveText(
      `Keryx couldn’t save the new size of ${TITLE}. It is back as it was.`,
    );
    await expect(screen.saveStatus).toHaveText('Saved');
    await expect.poll(() => server.version()).toBe(5);
    expect(server.sent).toHaveLength(5);
    expect(server.sent.map((request) => request.headers()['if-match'])).toEqual([
      '"1"',
      '"2"',
      '"3"',
      '"3"',
      '"4"',
    ]);
    const kept = CHOICES.filter((_, index) => index !== 2);
    expect((server.sent[3].postDataJSON() as Layout).cards).toEqual(layoutAfter(kept.slice(0, 3)));
    await expect(screen.item(TITLE)).toHaveAttribute('data-size', 'wide');
    await expect(screen.item(DEFAULT_TITLES[1])).toHaveAttribute('data-size', 'full');
    expect(server.stored()).toEqual(layoutAfter(kept));
  });
});
