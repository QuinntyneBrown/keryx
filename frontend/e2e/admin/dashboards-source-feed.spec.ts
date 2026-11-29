// Acceptance Test
// Traces to: L2-102 AC2, AC6, AC7; L2-106 AC4; L2-100 AC5 (the made title)
// Description: A source feed card is named for its source and lists the source's newest articles,
// each with its age, its title linking to the article. Once its source is removed it says so and
// the rest of the dashboard is unaffected; once the source no longer exists it reads "Source
// feed". With no items it names the source; source text is shown as text, linked only as http(s).

import { expect, test } from '../fixtures/test';
import {
  answerListCards,
  DASHBOARDS_NOW,
  listCardData,
  listCards,
  sourceFeedData,
  SUNDAY_CHECKS_ID,
} from '../fixtures/dashboards';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';

const GRACE = 'crd_gr4c3f33d002';
const COVENANT = 'crd_c0v3n4ntf004';

test.describe('Dashboards source feed card', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(DASHBOARDS_NOW);
  });

  test('is named for its source and lists its newest articles with their age', async ({
    page,
    api,
  }) => {
    answerListCards(api);
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${SUNDAY_CHECKS_ID}`);
    const feed = screen.listCard('Grace Barbell Club');

    await expect(feed.titles).toHaveText([
      'Grace Barbell Club opens Saturday morning lifting for beginners(opens in a new tab)',
      'Our Advent strength and scripture series starts Dec 1(opens in a new tab)',
      'Coach Sam’s five lifts for beginners over forty(opens in a new tab)',
      'Members raised $4,200 for the food bank deadlift-a-thon(opens in a new tab)',
    ]);
    await expect(feed.metas).toHaveText(['44m ago', '1d ago', '5d ago', '8d ago']);
    await expect(feed.badges).toHaveCount(0);
    await expect(feed.links.first()).toHaveAttribute(
      'href',
      'https://gracebarbell.ca/news/saturday',
    );
  });

  test('says its source was removed, and leaves the other cards be', async ({ page, api }) => {
    answerListCards(api);
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${SUNDAY_CHECKS_ID}`);
    await screen.reveal('Covenant Cycling Collective');

    await expect(screen.cardState('Covenant Cycling Collective')).toHaveText(
      'This card’s source was removed',
    );
    await expect(screen.cardStateText('Covenant Cycling Collective')).toHaveText(
      'Pick another source, or remove the card.',
    );
    // "Configure card" opens the Configure card dialog to pick another source (journey 28).
    await expect(screen.cardAction('Covenant Cycling Collective')).toHaveText('Configure card');
    await expect(screen.listCard('Grace Barbell Club').items).toHaveCount(4);
    await expect(screen.listCard('Latest articles').items).toHaveCount(5);
  });

  test('reads "Source feed" once its source no longer exists', async ({ page, api }) => {
    const cards = listCards().map((card) =>
      card.id === COVENANT ? { ...card, source_name: undefined } : card,
    );
    answerListCards(
      api,
      {
        ...listCardData(),
        [COVENANT]: sourceFeedData(COVENANT, { id: 'src_c0v3n4ntcyc', name: null }, [], true),
      },
      cards,
    );
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${SUNDAY_CHECKS_ID}`);
    await screen.reveal('Source feed');

    await expect(screen.cardState('Source feed')).toHaveText('This card’s source was removed');
  });

  test('names its source when it has no items, and shows source text as text', async ({
    page,
    api,
  }) => {
    answerListCards(api, {
      ...listCardData(),
      [GRACE]: sourceFeedData(GRACE, undefined, [
        {
          id: 'art_scr1pt3d0001',
          title: '<img src=x onerror=alert(1)> Lifting night',
          listed_at: '2026-11-28T14:34:00Z',
          url: 'javascript:alert(1)',
        },
      ]),
      [COVENANT]: sourceFeedData(
        COVENANT,
        { id: 'src_c0v3n4ntcyc', name: 'Covenant Cycling Collective' },
        [],
      ),
    });
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${SUNDAY_CHECKS_ID}`);
    const feed = screen.listCard('Grace Barbell Club');
    await screen.reveal('Covenant Cycling Collective');

    await expect(feed.titles).toHaveText(['<img src=x onerror=alert(1)> Lifting night']);
    await expect(feed.links).toHaveCount(0);
    await expect(screen.card('Grace Barbell Club').locator('img')).toHaveCount(0);
    await expect(screen.cardState('Covenant Cycling Collective')).toHaveText(
      'No items from Covenant Cycling Collective yet',
    );
    await expect(screen.cardStateText('Covenant Cycling Collective')).toHaveText(
      'Its articles show here as Keryx collects them.',
    );
  });
});
