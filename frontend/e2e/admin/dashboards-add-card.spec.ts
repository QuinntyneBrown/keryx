// Acceptance Test
// Traces to: L2-103 AC1, AC2, AC3, AC6; L2-102 AC1, AC5; L2-105 AC2; ADR 0023
// Description: Staff add a card from "Add card": step 1 lists the eight types, step 2 shows the
// chosen type's settings with their defaults and the size small. "Add card" saves it with the
// dashboard's version, busy until the answer; then the dialog closes, the card is last, focus is
// on its heading and it loads its data. A wrong title, a refused setting, a full dashboard and a
// failed save each keep the dialog open with their message; at 24 cards "Add card" is
// aria-disabled with its reason and opens nothing.

import type { Request } from '@playwright/test';
import { expect, test, type ApiHandlers } from '../fixtures/test';
import {
  answerDashboards,
  dashboard,
  defaultCards,
  eventsListData,
  type FixtureCard,
  metricCards,
  MY_DASHBOARD_ID,
  DASHBOARDS_NOW,
} from '../fixtures/dashboards';
import { CardDialog } from '../page-objects/admin/card.dialog';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';

const CARDS = `/admin/v1/dashboards/${MY_DASHBOARD_ID}/cards`;
const ADDED_ID = 'crd_t0r0nt0m0n10';

const TYPE_NAMES = [
  'Latest event',
  'Upcoming events',
  'Metric',
  'Latest articles',
  'Collection',
  'Live collection',
  'Source feed',
  'Failing sources',
];

const TYPE_LINES = [
  'One event: the next to start, or the newest collected.',
  'Events in the next 7, 30 or 90 days, soonest first.',
  'One number for a window, and its change on the window before.',
  'The newest articles, by status, region or category.',
  'The last collection run, or the one running now.',
  'Each article and event as a running collection stores it.',
  'One source’s newest items.',
  'Sources that are failing, with the open issue on each.',
];

/** The dashboard once the card was added: the nine cards and the new one, at version 2. */
function withCard(card: Partial<FixtureCard>): Record<string, unknown> {
  const added: FixtureCard = {
    id: ADDED_ID,
    type: 'events_list',
    title: null,
    settings: { category: 'any', count: 5, range: '30d', region: 'toronto', status: 'published' },
    size: 'small',
    ...card,
  };
  return dashboard({ version: 2, cards: [...defaultCards(), added] });
}

/** The token every change sends, and the dashboard screen. */
function answerScreen(api: ApiHandlers): void {
  answerDashboards(api);
  api.on('GET', '/admin/v1/auth/antiforgery', () => ({ json: { request_token: 'tok_1' } }));
}

/** Opens My dashboard and the dialog at step 2 for `type`. */
async function openSettings(
  screen: DashboardsPage,
  dialog: CardDialog,
  type = 'Upcoming events',
): Promise<void> {
  await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
  await screen.addCard.click();
  await dialog.type(type).check();
  await dialog.submit.click();
}

test.describe('Add a card', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(DASHBOARDS_NOW);
  });

  // L2-103 AC1: the eight types, each with its line, and Cancel / Next.
  test('lists the eight card types with their lines', async ({ page, api }) => {
    answerScreen(api);
    const screen = new DashboardsPage(page);
    const dialog = new CardDialog(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    await expect(screen.addCard).toHaveText('Add card');
    await screen.addCard.click();

    await expect(dialog.container).toHaveAttribute('aria-modal', 'true');
    await expect(dialog.title).toHaveText('Add a card');
    await expect(dialog.description).toHaveText('Choose what the card shows on My dashboard.');
    await expect(dialog.typeLegend).toHaveText('Card type');
    await expect(dialog.typeNames).toHaveText(TYPE_NAMES);
    await expect(dialog.typeLines).toHaveText(TYPE_LINES);
    await expect(dialog.actions).toHaveText(['Cancel', 'Next']);

    await dialog.cancel.click();
    await expect(dialog.root).toHaveCount(0);
    await expect(screen.addCard).toBeFocused();
  });

  // L2-103 AC1: the type's settings with their defaults, the size small, and the made title.
  test('shows the chosen type’s settings with their defaults and the size small', async ({
    page,
    api,
  }) => {
    answerScreen(api);
    const screen = new DashboardsPage(page);
    const dialog = new CardDialog(page);

    await openSettings(screen, dialog);

    await expect(dialog.title).toHaveText('Add a card · Upcoming events');
    await expect(dialog.description).toHaveText(
      'Events in the next 7, 30 or 90 days, soonest first.',
    );
    await expect(dialog.labels).toHaveText([
      'Title',
      'Range',
      'Number of events',
      'Region',
      'Category',
      'Status',
    ]);
    await expect(dialog.cardTitle).toHaveValue('');
    await expect(dialog.cardTitleHelp).toHaveText(
      'Optional. Left blank, the card is called “Upcoming events · 7 days”.',
    );
    expect(await dialog.options('Range')).toEqual(['7 days', '30 days', '90 days']);
    expect(await dialog.options('Number of events')).toEqual([
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
      '10',
    ]);
    await expect(dialog.setting('Number of events')).toHaveValue('5');
    expect(await dialog.options('Region')).toEqual([
      'Any region',
      'Toronto',
      'Mississauga',
      'Vaughan',
    ]);
    expect(await dialog.options('Category')).toEqual([
      'Any category',
      'Events',
      'Races & Challenges',
      'Gyms & Studios',
      'Ministry Programs',
      'Nutrition',
      'Faith & Wellness',
    ]);
    expect(await dialog.options('Status')).toEqual(['Published', 'Any status']);
    await expect(dialog.sizeLabels).toHaveText([
      'Small 1 × 1',
      'Wide 2 × 1',
      'Tall 1 × 2',
      'Large 2 × 2',
      'Full width 4 × 1',
    ]);
    await expect(dialog.size('Small')).toBeChecked();
    await expect(dialog.actions).toHaveText(['Back', 'Add card']);

    // The hint follows the settings: it names the title the card would be made.
    await dialog.setting('Range').selectOption({ label: '30 days' });
    await expect(dialog.cardTitleHelp).toHaveText(
      'Optional. Left blank, the card is called “Upcoming events · 30 days”.',
    );

    // A metric counted now offers no window.
    await dialog.back.click();
    await dialog.type('Metric').check();
    await dialog.submit.click();
    await expect(dialog.labels).toHaveText(['Title', 'Metric', 'Window']);
    await dialog.setting('Metric').selectOption({ label: 'Needs review' });
    await expect(dialog.labels).toHaveText(['Title', 'Metric']);
  });

  // L2-103 AC2, L2-105 AC2: saved with the version, then last, focused, and loading its data.
  test(
    'saves the card with the dashboard’s version and focuses its heading at the end',
    { tag: '@critical' },
    async ({ page, api }) => {
      answerScreen(api);
      const sent: Request[] = [];
      let release = (): void => undefined;
      const answered = new Promise<void>((resolve) => (release = resolve));
      api.on('POST', CARDS, async (request) => {
        sent.push(request);
        await answered;
        return {
          status: 201,
          json: withCard({ title: 'Toronto this month', size: 'tall' }),
          headers: { etag: '"2"' },
        };
      });
      const read: string[] = [];
      api.on('GET', `${CARDS}/${ADDED_ID}/data`, () => {
        read.push(ADDED_ID);
        return { json: eventsListData(ADDED_ID, [], 'Toronto') };
      });
      const screen = new DashboardsPage(page);
      const dialog = new CardDialog(page);

      await openSettings(screen, dialog);
      await dialog.cardTitle.fill('Toronto this month');
      await dialog.setting('Range').selectOption({ label: '30 days' });
      await dialog.setting('Region').selectOption({ label: 'Toronto' });
      await dialog.size('Tall').check();
      await dialog.submit.click();

      // Busy until the answer: every field disabled, and the dialog still open.
      await expect(dialog.submit).toHaveText('Adding card…');
      await expect(dialog.submit).toHaveAttribute('aria-busy', 'true');
      await expect(dialog.cardTitle).toBeDisabled();
      await expect(dialog.back).toBeDisabled();
      expect(sent).toHaveLength(1);
      expect(sent[0].headers()['if-match']).toBe('"1"');
      expect(sent[0].headers()['x-xsrf-token']).toBe('tok_1');
      expect(sent[0].postDataJSON()).toEqual({
        type: 'events_list',
        settings: {
          range: '30d',
          count: 5,
          region: 'toronto',
          category: 'any',
          status: 'published',
        },
        title: 'Toronto this month',
        size: 'tall',
      });

      release();

      await expect(dialog.root).toHaveCount(0);
      await expect(screen.cardTitles.last()).toHaveText('Toronto this month');
      await expect(screen.cards).toHaveCount(10);
      await expect(screen.card('Toronto this month')).toHaveAttribute('data-size', 'tall');
      expect(await screen.focusedIsCardHeading()).toBe(true);
      expect(await screen.focusedText()).toBe('Toronto this month');
      await expect(screen.cardState('Toronto this month')).toHaveText(
        'No upcoming events in Toronto in the next 30 days',
      );
      expect(read).toEqual([ADDED_ID]);
    },
  );

  // L2-102 AC5, L2-103 AC6: a title over 60 characters is refused in the form; nothing is sent.
  test('refuses a title over 60 characters without sending it', async ({ page, api }) => {
    answerScreen(api);
    let posts = 0;
    api.on('POST', CARDS, () => {
      posts += 1;
      return { status: 201, json: withCard({}) };
    });
    const screen = new DashboardsPage(page);
    const dialog = new CardDialog(page);

    await openSettings(screen, dialog);
    await dialog.cardTitle.fill(
      'Upcoming events across Toronto, Mississauga, Brampton, Markham and Vaughan',
    );
    await dialog.submit.click();

    await expect(dialog.alertTitle).toHaveText('Check one field');
    await expect(dialog.alertLinks).toHaveText(['Title']);
    await expect(dialog.cardTitleError).toHaveText(
      'Enter a title of 1 to 60 characters, or leave it blank.',
    );
    await expect(dialog.cardTitle).toHaveAttribute('aria-invalid', 'true');
    await expect(dialog.cardTitle).toHaveAttribute('aria-describedby', /card-title-error/);
    expect(await dialog.focusedId()).toBe('card-title');
    expect(posts).toBe(0);

    // Blank is the made title: the card is saved with none.
    await dialog.cardTitle.fill('   ');
    await dialog.submit.click();
    await expect(dialog.root).toHaveCount(0);
    expect(posts).toBe(1);
  });

  // L2-103 AC6: a source feed needs its source; the refused one is marked.
  test('asks for a source feed’s source, and marks a choice the API refuses', async ({
    page,
    api,
  }) => {
    answerScreen(api);
    api.on('GET', '/admin/v1/sources', () => ({
      json: {
        items: [
          { id: 'src_gr4c3b4rb3ll', organization_name: 'Grace Barbell Club' },
          { id: 'src_t3mpl3f1tca', organization_name: 'Temple Fit' },
        ],
        total: 2,
        page: 1,
        page_size: 100,
        all_count: 2,
        failing_count: 0,
        needs_look_count: 0,
      },
    }));
    let posted: unknown = null;
    api.on('POST', CARDS, (request) => {
      posted = request.postDataJSON();
      return {
        status: 400,
        json: { status: 400, code: 'card_config_invalid', setting: 'source', trace_id: 'req_1' },
      };
    });
    const screen = new DashboardsPage(page);
    const dialog = new CardDialog(page);

    await openSettings(screen, dialog, 'Source feed');
    await expect(dialog.labels).toHaveText(['Title', 'Source', 'Number of items']);
    expect(await dialog.options('Source')).toEqual([
      'Choose a source',
      'Grace Barbell Club',
      'Temple Fit',
    ]);
    await dialog.submit.click();
    await expect(dialog.settingError('source')).toHaveText('Choose a source.');
    await expect(dialog.alertLinks).toHaveText(['Source']);
    expect(posted).toBeNull();

    await dialog.setting('Source').selectOption({ label: 'Temple Fit' });
    await dialog.submit.click();

    await expect(dialog.settingError('source')).toHaveText(
      'This choice is no longer available. Choose another.',
    );
    await expect(dialog.setting('Source')).toHaveAttribute('aria-invalid', 'true');
    await expect(dialog.root).toHaveCount(1);
    await expect(dialog.submit).toHaveText('Add card');
    expect(posted).toEqual({
      type: 'source_feed',
      settings: { source: 'src_t3mpl3f1tca', count: 5 },
      size: 'small',
    });
  });

  // L2-103 AC3: the API refuses a 25th card; the dialog says so and stays open.
  test('says the dashboard is full when the API refuses a 25th card', async ({ page, api }) => {
    answerScreen(api);
    api.on('POST', CARDS, () => ({
      status: 409,
      json: { status: 409, code: 'card_limit', trace_id: 'req_2' },
    }));
    const screen = new DashboardsPage(page);
    const dialog = new CardDialog(page);

    await openSettings(screen, dialog, 'Collection');
    await expect(dialog.labels).toHaveText(['Title']);
    await dialog.submit.click();

    await expect(dialog.alertTitle).toHaveText('This dashboard is full');
    await expect(dialog.alert).toContainText(
      'A dashboard holds up to 24 cards. Remove a card, or add this one to another dashboard.',
    );
    await expect(dialog.alert).toHaveAttribute('role', 'alert');
    await expect(dialog.submit).toBeEnabled();
  });

  // L2-103 AC6 (Card catalogue and data design): any other failure keeps the settings.
  test('keeps the settings when the save fails for another reason', async ({ page, api }) => {
    answerScreen(api);
    api.on('POST', CARDS, () => ({
      status: 500,
      json: { status: 500, code: 'internal_error', trace_id: 'req_3' },
    }));
    const screen = new DashboardsPage(page);
    const dialog = new CardDialog(page);

    await openSettings(screen, dialog);
    await dialog.cardTitle.fill('Toronto this month');
    await dialog.submit.click();

    await expect(dialog.alertTitle).toHaveText('The card wasn’t saved');
    await expect(dialog.alert).toContainText(
      'Keryx couldn’t save it just now. Your settings are still here; try again.',
    );
    await expect(dialog.cardTitle).toHaveValue('Toronto this month');
    await expect(screen.cards).toHaveCount(9);
  });

  // L2-103 AC1: the empty dashboard's own "Add card" opens the dialog.
  test('opens from an empty dashboard’s Add card', async ({ page, api }) => {
    answerScreen(api);
    api.on('GET', `/admin/v1/dashboards/${MY_DASHBOARD_ID}`, () => ({
      json: dashboard({ cards: [] }),
    }));
    const screen = new DashboardsPage(page);
    const dialog = new CardDialog(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    await expect(screen.emptyAddCard).toHaveText('Add card');
    await screen.emptyAddCard.click();

    await expect(dialog.title).toHaveText('Add a card');
  });

  // L2-103 AC3: at 24 cards "Add card" is aria-disabled, focusable, described by its reason.
  test('marks Add card unavailable at 24 cards, with its reason', async ({ page, api }) => {
    answerScreen(api);
    api.on('GET', `/admin/v1/dashboards/${MY_DASHBOARD_ID}`, () => ({
      json: dashboard({ cards: metricCards(24) }),
    }));
    const screen = new DashboardsPage(page);
    const dialog = new CardDialog(page);
    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    await expect(screen.addCard).toHaveAttribute('aria-disabled', 'true');
    await expect(screen.addCard).toHaveAttribute('aria-describedby', 'add-card-limit');
    await expect(screen.addCardLimit).toHaveText('A dashboard holds up to 24 cards');
    await screen.addCard.focus();
    await expect(screen.addCard).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(dialog.root).toHaveCount(0);
  });
});
