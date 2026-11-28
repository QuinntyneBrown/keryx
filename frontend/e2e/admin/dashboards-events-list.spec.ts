// Acceptance Test
// Traces to: L2-102 AC2, AC7; L2-106 AC4, AC5; L2-100 AC2 ("Upcoming events · 7 days")
// Description: The "Upcoming events · 7 days" card lists its events soonest first, each title
// linking to where it was found and each start read in the event's own zone with its place.
// Source text is shown as text and a link opens only as http(s); with no event the card says
// what it would show, naming its one region.

import { expect, test } from '../fixtures/test';
import {
  answerDashboards,
  CARD_DATA,
  cardIdOf,
  DASHBOARDS_NOW,
  defaultCardData,
  eventsListData,
  listEvent,
  MY_DASHBOARD_ID,
} from '../fixtures/dashboards';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';

const TITLE = 'Upcoming events · 7 days';
const CARD = 'crd_upc0m1ng7d05';

test.describe('Dashboards upcoming events card', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(DASHBOARDS_NOW);
  });

  function answerEvents(api: Parameters<typeof answerDashboards>[0], data: unknown) {
    answerDashboards(api);
    api.on('GET', CARD_DATA, (request) => {
      const card = cardIdOf(request.url());
      return { json: card === CARD ? data : defaultCardData()[card] };
    });
  }

  test('lists the week’s events soonest first, each with when and where @critical', async ({
    page,
    api,
  }) => {
    answerEvents(api, eventsListData(CARD));
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);
    const list = screen.listCard(TITLE);

    await expect(list.titles).toHaveText([
      'Harbourfront Prayer Walk: Advent at the Lake(opens in a new tab)',
      'Temple Fit Women’s Bootcamp(opens in a new tab)',
      'Torch Athletics Youth Basketball Night(opens in a new tab)',
      'Kingdom Strong Saturday WOD & Devotional(opens in a new tab)',
      'Shepherd’s 5K Advent Run(opens in a new tab)',
    ]);
    await expect(list.metas).toHaveText([
      'Tomorrow · 7:00 AM · Harbourfront Centre, Toronto',
      'Mon · 6:30 PM · Temple Fit, Markham',
      'Wed · 7:00 PM · Torch Athletics, Brampton',
      'Fri · 10:00 AM · Kingdom Strong CrossFit, Vaughan',
      // A week ahead is a Saturday again: it names its date.
      'Sat, Dec 5 · 8:30 AM · High Park, Toronto',
    ]);
    await expect(list.links.first()).toHaveAttribute(
      'href',
      'https://harbourfrontprayerwalk.ca/advent',
    );
    await expect(list.links.first()).toHaveAttribute('target', '_blank');
    await expect(list.links.first()).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(list.list).toHaveJSProperty('tagName', 'OL');
  });

  test('reads each start in the event’s own zone', async ({ page, api }) => {
    answerEvents(
      api,
      eventsListData(CARD, [
        listEvent({
          // 6:00 PM in London is 1:00 PM in Toronto. (The browser's zone data reads Vancouver as
          // PDT in late November, as journey 26 found.)
          title: 'Advent Carols on the Run',
          starts_at: '2026-11-29T18:00:00Z',
          time_zone: 'Europe/London',
          place: 'Hyde Park, London',
        }),
      ]),
    );
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);

    await expect(screen.listCard(TITLE).metas).toHaveText([
      'Tomorrow · 6:00 PM · Hyde Park, London',
    ]);
  });

  test('shows a source’s text as text, and links nowhere that is not http(s)', async ({
    page,
    api,
  }) => {
    answerEvents(
      api,
      eventsListData(CARD, [
        listEvent({
          title: '<img src=x onerror="document.title=1">Walk',
          place: '<b>Hall</b>',
          source_url: 'javascript:document.title=1',
        }),
      ]),
    );
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);
    const list = screen.listCard(TITLE);

    await expect(list.titles).toHaveText(['<img src=x onerror="document.title=1">Walk']);
    await expect(list.links).toHaveCount(0);
    await expect(list.metas).toHaveText(['Tomorrow · 7:00 AM · <b>Hall</b>']);
    await expect(screen.card(TITLE).locator('img, b')).toHaveCount(0);
  });

  test('says what it would show when no event is ahead, naming its region', async ({
    page,
    api,
  }) => {
    answerEvents(api, eventsListData(CARD, [], 'Toronto'));
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);

    await expect(screen.cardState(TITLE)).toHaveText(
      'No upcoming events in Toronto in the next 7 days',
    );
    await expect(screen.cardStateText(TITLE)).toHaveText(
      'Events show here as Keryx collects them from its sources.',
    );
  });

  test('says what it would show in any region', async ({ page, api }) => {
    answerEvents(api, eventsListData(CARD, []));
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);

    await expect(screen.cardState(TITLE)).toHaveText('No upcoming events in the next 7 days');
  });
});
