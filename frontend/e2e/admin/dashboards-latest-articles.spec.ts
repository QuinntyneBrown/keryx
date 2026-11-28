// Acceptance Test
// Traces to: L2-102 AC2, AC5, AC7; L2-106 AC4, AC5
// Description: A "Latest articles" card lists its articles newest first, each with its status in
// words, "organization · region" and its age, its title linking to its source. A card narrowed to
// one status is named for it, and with nothing to show says so; source text is shown as text and
// a link opens only as http(s).

import { expect, test } from '../fixtures/test';
import {
  answerListCards,
  cardArticle,
  DASHBOARDS_NOW,
  latestArticlesData,
  listCardData,
  SUNDAY_CHECKS_ID,
} from '../fixtures/dashboards';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';

const CARD = 'crd_l4t3st4rt001';

test.describe('Dashboards latest articles card', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(DASHBOARDS_NOW);
  });

  test('lists the newest articles with their status, organization, region and age', async ({
    page,
    api,
  }) => {
    answerListCards(api);
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${SUNDAY_CHECKS_ID}`);
    const list = screen.listCard('Latest articles');

    await expect(list.titles).toHaveText([
      'Toronto youth pastors challenge congregations to 100 km in March(opens in a new tab)',
      'Grace Barbell Club opens Saturday morning lifting for beginners(opens in a new tab)',
      'Faithful Fuel: a dietitian on fasting and training in Advent(opens in a new tab)',
      'Covenant Cycling Collective plans a spring charity ride(opens in a new tab)',
      'Temple Fit adds a second women’s bootcamp in Markham(opens in a new tab)',
    ]);
    await expect(list.badges).toHaveText([
      'Needs review',
      'Published',
      'Published',
      'Hidden',
      'Published',
    ]);
    await expect(list.metas).toHaveText([
      'Needs review Unknown · Toronto · 12m ago',
      'Published Grace Barbell Club · Toronto · 44m ago',
      'Published Faithful Fuel Nutrition · Mississauga · 2h ago',
      'Hidden Covenant Cycling Collective · Oakville · 5h ago',
      'Published Temple Fit · Markham · 1d ago',
    ]);
    await expect(list.links.nth(1)).toHaveAttribute(
      'href',
      'https://gracebarbell.ca/news/saturday',
    );
    await expect(list.links.nth(1)).toHaveAttribute('target', '_blank');
  });

  test('is named for its one status, and says when none has it', async ({ page, api }) => {
    answerListCards(api);
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${SUNDAY_CHECKS_ID}`);

    await expect(screen.cardState('Latest articles · Needs review')).toHaveText(
      'No articles need review',
    );
    await expect(screen.cardStateText('Latest articles · Needs review')).toHaveText(
      'Articles show here as Keryx collects them from its sources.',
    );
  });

  test('shows a source’s text as text, and links nowhere that is not http(s)', async ({
    page,
    api,
  }) => {
    answerListCards(api, {
      ...listCardData(),
      [CARD]: latestArticlesData(CARD, [
        cardArticle({
          title: '<img src=x onerror="document.title=1">News',
          organization: '<b>Club</b>',
          url: 'javascript:document.title=1',
        }),
        cardArticle({ id: 'art_untitled0001', title: null }),
      ]),
    });
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${SUNDAY_CHECKS_ID}`);
    const list = screen.listCard('Latest articles');

    await expect(list.titles).toHaveText([
      '<img src=x onerror="document.title=1">News',
      'Untitled post(opens in a new tab)',
    ]);
    await expect(list.links).toHaveCount(1);
    await expect(list.metas.first()).toHaveText('Published <b>Club</b> · Toronto · 44m ago');
    await expect(screen.card('Latest articles').locator('img, b')).toHaveCount(0);
  });
});
