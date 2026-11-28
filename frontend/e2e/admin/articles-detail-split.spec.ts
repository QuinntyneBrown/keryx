// Acceptance Test
// Traces to: L2-051, L2-053
// Description: From 1024 px the open article's panel sits beside the table: below 1536 px
// Category and Region move under the title, and titles wrap only between words.

import { expect, test } from '../fixtures/test';
import { articleDetail, articlePage, articleRow, COUNTS, NOW, REGIONS } from '../fixtures/articles';
import { ArticlesPage } from '../page-objects/admin/articles.page';

const TITLE = 'Men’s Iron Sharpens Iron bootcamp launches at Crossroads Church';

test.use({ timezoneId: 'America/Toronto' });

test.describe('Article detail panel beside the table', () => {
  test.beforeEach(async ({ page, api }) => {
    await page.clock.setFixedTime(NOW);
    api.on('GET', '/admin/v1/regions', () => ({ json: { items: REGIONS } }));
    api.on('GET', '/admin/v1/articles/counts', () => ({ json: COUNTS }));
    api.on('GET', '/admin/v1/articles', () => ({
      json: articlePage(1, 2, [
        articleRow(1, { title: TITLE, organization: 'Crossroads Church Fitness Ministry' }),
        articleRow(2, {
          category: 'races-challenges',
          region: 'mississauga',
          status: 'needs_review',
          relevance: 0.58,
        }),
      ]),
    }));
    api.on('GET', /^\/admin\/v1\/articles\/art_\d+$/, () => ({ json: articleDetail(1) }));
  });

  // L2-051 AC2; L2-053 AC3; docs/design-system/components/table.html, Responsive behaviour.
  test('at 1024 px the panel leaves Article, Relevance and Status, with whole words', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    const articles = new ArticlesPage(page);
    await articles.open();
    await expect(articles.row(0).context).toBeHidden();
    expect(await articles.visibleColumns()).toEqual([
      'Article',
      'Category',
      'Region',
      'Relevance',
      'Status',
    ]);

    await articles.row(0).title.click();
    await expect(articles.detail).toBeVisible();

    await expect.poll(() => articles.visibleColumns()).toEqual(['Article', 'Relevance', 'Status']);
    await expect(articles.row(0).context).toHaveText('Toronto · Events');
    await expect(articles.row(1).context).toHaveText('Mississauga · Races & Challenges');
    expect(await articles.brokenWords(articles.row(0).title)).toEqual([]);
    expect(await articles.brokenWords(articles.row(0).sub)).toEqual([]);
    // What still does not fit scrolls inside the table's wrapper; the page never scrolls sideways.
    expect(await articles.pageOverflow()).toBe(0);
    await articles.row(1).status.scrollIntoViewIfNeeded();
    const status = await articles.row(1).status.boundingBox();
    const panel = await articles.detail.boundingBox();
    expect(status!.x + status!.width).toBeLessThanOrEqual(panel!.x);
  });

  test('at 1280 px the three columns fit beside the panel', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const articles = new ArticlesPage(page);
    await articles.open();

    await articles.row(0).title.click();
    await expect(articles.detail).toBeVisible();

    await expect.poll(() => articles.visibleColumns()).toEqual(['Article', 'Relevance', 'Status']);
    await expect(articles.row(1).context).toBeVisible();
    expect(await articles.brokenWords(articles.row(0).title)).toEqual([]);
    expect(await articles.tableOverflow()).toBe(0);
  });

  test('from 1536 px every column stays beside the panel', async ({ page }) => {
    await page.setViewportSize({ width: 1536, height: 900 });
    const articles = new ArticlesPage(page);
    await articles.open();

    await articles.row(0).title.click();
    await expect(articles.detail).toBeVisible();

    expect(await articles.visibleColumns()).toEqual([
      'Article',
      'Category',
      'Region',
      'Relevance',
      'Status',
    ]);
    await expect(articles.row(0).context).toBeHidden();
    expect(await articles.brokenWords(articles.row(0).title)).toEqual([]);
    expect(await articles.tableOverflow()).toBe(0);
  });
});
