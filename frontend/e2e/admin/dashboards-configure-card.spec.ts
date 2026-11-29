// Acceptance Test
// Traces to: L2-103 AC4, AC6; L2-102 AC6; L2-105 AC2; ADR 0021, ADR 0023
// Description: "Configure…" in a card's menu, and a removed source's "Configure card", open the
// Configure card dialog with the card's saved values. "Save card" saves only what the card holds
// with the dashboard's version and waits, busy; then the card shows data for its new settings
// without the page reloading, and only that card's data is read again (a new title alone reads
// nothing). A refused setting is marked and the dialog stays open; another failure keeps the
// settings.

import type { Request } from '@playwright/test';
import { expect, test, type ApiHandlers } from '../fixtures/test';
import {
  answerDashboards,
  answerListCards,
  CARD_DATA,
  cardIdOf,
  dashboard,
  DASHBOARDS_NOW,
  defaultCardData,
  defaultCards,
  eventsListData,
  listCardData,
  listCards,
  MY_DASHBOARD_ID,
  sourceFeedData,
  SUNDAY_CHECKS_ID,
} from '../fixtures/dashboards';
import { CardDialog } from '../page-objects/admin/card.dialog';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';

const EVENTS = 'crd_upc0m1ng7d05';
const EVENTS_CARD = `/admin/v1/dashboards/${MY_DASHBOARD_ID}/cards/${EVENTS}`;
const COVENANT = 'crd_c0v3n4ntf004';

/** The default dashboard with the upcoming events card changed as given, at version 2. */
function configured(fields: Record<string, unknown>): Record<string, unknown> {
  return dashboard({
    version: 2,
    cards: defaultCards().map((card) => (card.id === EVENTS ? { ...card, ...fields } : card)),
  });
}

/** My dashboard, the token every change sends, and each card's data read, counted by card. */
function answerScreen(api: ApiHandlers, reads: string[]): void {
  answerDashboards(api);
  api.on('GET', '/admin/v1/auth/antiforgery', () => ({ json: { request_token: 'tok_1' } }));
  api.on('GET', CARD_DATA, (request) => {
    const id = cardIdOf(request.url());
    reads.push(id);
    return { json: defaultCardData()[id] };
  });
}

/** Opens the upcoming events card's menu and chooses "Configure…". */
async function openConfigure(screen: DashboardsPage): Promise<void> {
  await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
  await screen.reveal('Upcoming events · 7 days');
  await screen.cardOptions('Upcoming events · 7 days').click();
  await screen.menuItem('Configure…').click();
}

test.describe('Configure a card', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(DASHBOARDS_NOW);
  });

  // L2-103 AC4: the card's menu and the dialog holding its saved values.
  test('opens from the card’s menu with the card’s saved values', async ({ page, api }) => {
    answerScreen(api, []);
    const screen = new DashboardsPage(page);
    const dialog = new CardDialog(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal('Upcoming events · 7 days');

    await expect(screen.cardOptions('Upcoming events · 7 days')).toHaveAccessibleName(
      'Options for Upcoming events · 7 days',
    );
    await screen.cardOptions('Upcoming events · 7 days').click();
    await expect(screen.menuItems().first()).toHaveText('Configure…');
    await screen.menuItem('Configure…').click();

    await expect(dialog.title).toHaveText('Configure “Upcoming events · 7 days”');
    await expect(dialog.description).toHaveText(
      'Changes apply to this card only; only its data is read again.',
    );
    await expect(dialog.cardTitle).toHaveValue('');
    await expect(dialog.cardTitleHelp).toHaveText(
      'Optional. Left blank, the card is called “Upcoming events · 7 days”.',
    );
    await expect(dialog.setting('Range')).toHaveValue('7d');
    await expect(dialog.setting('Number of events')).toHaveValue('5');
    await expect(dialog.setting('Region')).toHaveValue('any');
    await expect(dialog.size('Tall')).toBeChecked();
    await expect(dialog.actions).toHaveText(['Cancel', 'Save card']);

    await dialog.cancel.click();
    await expect(dialog.root).toHaveCount(0);
    await expect(screen.cardOptions('Upcoming events · 7 days')).toBeFocused();
  });

  // L2-103 AC4, L2-105 AC2: saved with the version; only this card's data is read again.
  test(
    'shows the card for its new settings and reads only its data again',
    { tag: '@critical' },
    async ({ page, api }) => {
      const reads: string[] = [];
      answerScreen(api, reads);
      const sent: Request[] = [];
      let release = (): void => undefined;
      const answered = new Promise<void>((resolve) => (release = resolve));
      api.on('PATCH', EVENTS_CARD, async (request) => {
        sent.push(request);
        await answered;
        return {
          json: configured({
            settings: {
              category: 'any',
              count: 5,
              range: '30d',
              region: 'toronto',
              status: 'published',
            },
          }),
          headers: { etag: '"2"' },
        };
      });
      api.on('GET', `/admin/v1/dashboards/${MY_DASHBOARD_ID}/cards/${EVENTS}/data`, () => {
        reads.push(EVENTS);
        return { json: eventsListData(EVENTS, [], 'Toronto') };
      });
      const screen = new DashboardsPage(page);
      const dialog = new CardDialog(page);

      await openConfigure(screen);
      await expect(screen.cardState('Upcoming events · 7 days')).toBeVisible();
      await dialog.setting('Range').selectOption({ label: '30 days' });
      await dialog.setting('Region').selectOption({ label: 'Toronto' });
      await dialog.submit.click();

      await expect(dialog.submit).toHaveText('Saving card…');
      await expect(dialog.cancel).toBeDisabled();
      expect(sent).toHaveLength(1);
      expect(sent[0].headers()['if-match']).toBe('"1"');
      expect(sent[0].postDataJSON()).toEqual({
        title: null,
        settings: {
          range: '30d',
          count: 5,
          region: 'toronto',
          category: 'any',
          status: 'published',
        },
        size: 'tall',
      });
      const before = reads.length;

      release();

      await expect(dialog.root).toHaveCount(0);
      await expect(screen.cardState('Upcoming events · 30 days')).toHaveText(
        'No upcoming events in Toronto in the next 30 days',
      );
      expect(reads.slice(before)).toEqual([EVENTS]);
      expect(await screen.focusedText()).toBe('Upcoming events · 30 days');
      await expect(screen.saveStatus).toHaveText('Saved');
    },
  );

  // L2-103 AC4: a new title alone reads nothing again.
  test('reads nothing again when only the title changes', async ({ page, api }) => {
    const reads: string[] = [];
    answerScreen(api, reads);
    api.on('PATCH', EVENTS_CARD, () => ({ json: configured({ title: 'This week' }) }));
    const screen = new DashboardsPage(page);
    const dialog = new CardDialog(page);

    await openConfigure(screen);
    await expect(screen.listCard('Upcoming events · 7 days').items).toHaveCount(5);
    const before = reads.length;
    await dialog.cardTitle.fill('This week');
    await dialog.submit.click();

    await expect(screen.card('This week')).toHaveCount(1);
    await expect(screen.listCard('This week').items).toHaveCount(5);
    expect(reads.slice(before)).toEqual([]);
  });

  // L2-103 AC6: a setting the API refuses is marked, and the dialog stays open.
  test('marks a setting the API refuses and stays open', async ({ page, api }) => {
    answerScreen(api, []);
    api.on('PATCH', EVENTS_CARD, () => ({
      status: 400,
      json: { status: 400, code: 'card_config_invalid', setting: 'region', trace_id: 'req_5' },
    }));
    const screen = new DashboardsPage(page);
    const dialog = new CardDialog(page);

    await openConfigure(screen);
    await dialog.setting('Region').selectOption({ label: 'Vaughan' });
    await dialog.submit.click();

    await expect(dialog.settingError('region')).toHaveText(
      'This choice is no longer available. Choose another.',
    );
    expect(await dialog.focusedId()).toBe('card-region');
    await expect(dialog.alertLinks).toHaveText(['Region']);
    await expect(dialog.submit).toHaveText('Save card');
  });

  // Card catalogue and data design: another failure keeps the settings.
  test('keeps the settings when the save fails for another reason', async ({ page, api }) => {
    answerScreen(api, []);
    api.on('PATCH', EVENTS_CARD, () => ({
      status: 503,
      json: { status: 503, code: 'internal_error' },
    }));
    const screen = new DashboardsPage(page);
    const dialog = new CardDialog(page);

    await openConfigure(screen);
    await dialog.setting('Range').selectOption({ label: '90 days' });
    await dialog.submit.click();

    await expect(dialog.alertTitle).toHaveText('The card wasn’t saved');
    await expect(dialog.alert).toContainText(
      'Keryx couldn’t save it just now. Your settings are still here; try again.',
    );
    await expect(dialog.setting('Range')).toHaveValue('90d');
  });

  // L2-102 AC6, ADR 0021: a removed source's "Configure card" opens the dialog to pick another.
  test('opens from a removed source’s Configure card to pick another source', async ({
    page,
    api,
  }) => {
    answerListCards(api);
    api.on('GET', '/admin/v1/auth/antiforgery', () => ({ json: { request_token: 'tok_1' } }));
    api.on('GET', '/admin/v1/sources', () => ({
      json: {
        items: [{ id: 'src_gr4c3b4rb3l1', organization_name: 'Grace Barbell Club' }],
        total: 1,
        page: 1,
        page_size: 100,
        all_count: 1,
        failing_count: 0,
        needs_look_count: 0,
      },
    }));
    let body: unknown = null;
    api.on('PATCH', `/admin/v1/dashboards/${SUNDAY_CHECKS_ID}/cards/${COVENANT}`, (request) => {
      body = request.postDataJSON();
      const cards = listCards().map((card) =>
        card.id === COVENANT
          ? {
              ...card,
              settings: { count: 5, source: 'src_gr4c3b4rb3l1' },
              source_name: 'Grace Barbell Club',
            }
          : card,
      );
      return {
        json: dashboard({ id: SUNDAY_CHECKS_ID, name: 'Sunday checks', version: 2, cards }),
      };
    });
    // Its source removed until the card follows another; then that source's articles.
    api.on('GET', `/admin/v1/dashboards/${SUNDAY_CHECKS_ID}/cards/${COVENANT}/data`, () => ({
      json: body ? sourceFeedData(COVENANT) : listCardData()[COVENANT],
    }));
    const screen = new DashboardsPage(page);
    const dialog = new CardDialog(page);
    await screen.open(`/dashboards/${SUNDAY_CHECKS_ID}`);
    await screen.reveal('Covenant Cycling Collective');

    await expect(screen.cardAction('Covenant Cycling Collective')).toHaveText('Configure card');
    await screen.cardAction('Covenant Cycling Collective').click();

    await expect(dialog.title).toHaveText('Configure “Covenant Cycling Collective”');
    expect(await dialog.options('Source')).toEqual(['Choose a source', 'Grace Barbell Club']);
    await expect(dialog.setting('Source')).toHaveValue('');
    await dialog.setting('Source').selectOption({ label: 'Grace Barbell Club' });
    await dialog.submit.click();

    await expect(dialog.root).toHaveCount(0);
    expect(body).toEqual({
      title: null,
      settings: { source: 'src_gr4c3b4rb3l1', count: 5 },
      size: 'wide',
    });
    await expect(screen.cardState('Covenant Cycling Collective')).toHaveCount(0);
    await expect(screen.listCard('Grace Barbell Club').items).toHaveCount(8);
  });
});
