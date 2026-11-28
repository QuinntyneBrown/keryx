// Acceptance Test
// Traces to: L2-102 AC2, AC7; L2-106 AC4; L2-110 AC1
// Description: The "Next event" card shows the event its settings find: its category and
// region, its title linking to where it was found, when it starts in its own zone, where, who
// published it and when Keryx first saw it. Source text is shown as text and a link opens only
// as http(s); with no event the card says so.

import { expect, test } from '../fixtures/test';
import {
  answerDashboards,
  CARD_DATA,
  cardEvent,
  cardIdOf,
  DASHBOARDS_NOW,
  defaultCardData,
  eventData,
  MY_DASHBOARD_ID,
} from '../fixtures/dashboards';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';

// First seen is read in the staff member's own zone; the specs read it in Toronto.
test.use({ timezoneId: 'America/Toronto' });

test.describe('Dashboards event card', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(DASHBOARDS_NOW);
  });

  function answerEvent(
    api: Parameters<typeof answerDashboards>[0],
    event: Record<string, unknown> | null,
  ) {
    answerDashboards(api);
    api.on('GET', CARD_DATA, (request) => {
      const card = cardIdOf(request.url());
      return {
        json: card === 'crd_n3xt3v3nt001' ? eventData(card, event) : defaultCardData()[card],
      };
    });
  }

  test('shows the next event with when, where, who and where it was found', async ({
    page,
    api,
  }) => {
    answerEvent(api, cardEvent());
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    const card = screen.eventCard('Next event');

    await expect(card.category).toHaveText('Events');
    await expect(card.region).toHaveText('Toronto');
    await expect(card.title).toHaveText(
      'Harbourfront Prayer Walk: Advent at the Lake(opens in a new tab)',
    );
    await expect(card.title).toHaveAttribute('href', 'https://harbourfrontprayerwalk.ca/advent');
    await expect(card.title).toHaveAttribute('target', '_blank');
    await expect(card.title).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(card.facts).toHaveText([
      'Tomorrow · 7:00 AM EST until 8:30 AM',
      'Harbourfront Centre, 235 Queens Quay W, Toronto',
    ]);
    await expect(card.organization).toHaveText('Harbourfront Prayer Walk');
    await expect(card.firstSeen).toHaveText('First seen Mon, Nov 23, 12:02 PM');
    await expect(card.link).toHaveText('harbourfrontprayerwalk.ca (opens in a new tab)');
    await expect(card.link).toHaveAttribute('href', 'https://harbourfrontprayerwalk.ca/advent');
    await expect(card.link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  test('shows a source’s text as text, and links nowhere that is not http(s)', async ({
    page,
    api,
  }) => {
    answerEvent(
      api,
      cardEvent({
        title: '<img src=x onerror="document.title=1">Walk',
        source_url: 'javascript:document.title=1',
        organization: null,
        category: null,
        ends_at: null,
      }),
    );
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    const card = screen.eventCard('Next event');

    await expect(card.title).toHaveText('<img src=x onerror="document.title=1">Walk');
    await expect(card.title).not.toHaveAttribute('href');
    await expect(card.link).toHaveCount(0);
    await expect(card.category).toHaveCount(0);
    await expect(card.organization).toHaveText('Harbourfront Prayer Walk');
    await expect(card.facts.first()).toHaveText('Tomorrow · 7:00 AM EST');
    await expect(screen.card('Next event').locator('img')).toHaveCount(0);
    expect(await page.title()).toBe('Dashboards · Keryx');
  });

  test('says there is no upcoming event when none matches', async ({ page, api }) => {
    answerEvent(api, null);
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    await expect(screen.cardState('Next event')).toHaveText('No upcoming events');
    await expect(screen.cardStateText('Next event')).toHaveText(
      'Events show here as Keryx collects them from its sources.',
    );
  });
});
