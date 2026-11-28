import { expect, test, type Response } from '@playwright/test';
import { ArticlesPage } from '../../../frontend/e2e/page-objects/admin/articles.page';
import { addSource, collect, detail, fact, frame, shot, signIn, stage, type Size } from '../../../tools/video-record/shots';

// Journey 11 · Staff reviews articles. Everything here is the real admin app on a recording stage:
// the articles are what the worker collected from the stage's stand-in sites
// (tools/video-record/stage/world.mjs), and every list, count and panel is the API's answer.
// Sources and one collection are set up through the admin API; the review itself (tabs,
// paging, search, filters, opening an article) is done through the screen.
const SITES = ['redeemedrun.example', 'templefit.example', 'covenantcycling.example', 'shepherdstable.example', 'faithfitnessweekly.example',
  'tcsn.example', 'stbrendans.example', 'harvesthoops.example', 'lakeshorewellness.example'];
const STORY = 'Redeemer 5K returns to the Toronto waterfront';

test('journey 11: staff reviews articles', async ({ page }) => {
  const articles = new ArticlesPage(page);
  const text = (value: string) => value.replace(/\s+/g, ' ').trim();

  // Every request the screen sends to the articles endpoints, as the browser sent it.
  const sent: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.pathname.startsWith('/admin/v1/articles')) sent.push(`${request.method()} ${url.pathname}${url.search}`);
  });
  /** The list request whose query `has` what the step asked for. */
  const listing = (has: (query: URLSearchParams) => boolean) =>
    page.waitForResponse((response) => {
      const url = new URL(response.url());
      return url.pathname === '/admin/v1/articles' && has(url.searchParams);
    });
  /** Waits until the screen shows the answer, and returns it. */
  const shown = async (answer: Response) => {
    const body = (await answer.json()) as { total: number; page: number; page_size: number; items: { id: string; title: string }[] };
    if (body.total === 0) await expect(articles.empty).toBeVisible();
    else {
      await expect(articles.rows).toHaveCount(body.items.length);
      await expect(articles.row(0).title).toHaveText(body.items[0].title);
    }
    return body;
  };
  /** What the screen says now: the address bar's query, the tabs, the rows and the range under them. */
  const screen = async () => ({
    query: new URL(page.url()).search,
    tabs: (await articles.tabs.allInnerTexts()).map(text),
    selected: text(await articles.tabList.locator('[aria-selected="true"]').innerText()),
    rows: await articles.rows.count(),
    range: (await articles.range.count()) ? text(await articles.range.innerText()) : null,
    titles: (await articles.rows.locator('.table__title').allInnerTexts()).map(text),
  });
  const step = async (name: string, has: (query: URLSearchParams) => boolean, act: () => Promise<unknown>) => {
    const from = sent.length;
    const [answer] = await Promise.all([listing(has), act()]);
    const body = await shown(answer);
    const now = { ...(await screen()), requests: sent.slice(from), status: answer.status(), total: body.total };
    fact(name, now);
    return now;
  };

  // ── Off camera: nine sources and one collection ─────────────────────────────────────────────
  await frame(page, 'XL');
  await signIn(page, 'staff', '/sources');
  for (const host of SITES) await addSource(page, host);
  const run = await collect(page);
  fact('run', Object.fromEntries(['id', 'outcome', 'added', 'updated', 'unchanged', 'duplicates', 'held', 'off_topic', 'rejected', 'sources_ok', 'sources_failed'].map((k) => [k, run[k]])));

  // ── The list: every article, newest first, ten to a page, under the status totals ────────────
  await articles.open();
  await expect(articles.rows).toHaveCount(10);
  await shot(page, 'list');
  await detail(articles.tabList, 'tabs', 14);
  await detail(page.locator('main .table-footer'), 'pager', 12);
  fact('list', {
    ...(await screen()),
    heading: text(await articles.heading.innerText()),
    description: text(await articles.description.innerText()),
    caption: text(await articles.caption.innerText()),
    columns: (await articles.columns.allInnerTexts()).map(text),
    subs: (await articles.rows.locator('.table__sub').allInnerTexts()).map(text),
    statuses: (await articles.rows.locator('td.from-lg .badge').allInnerTexts()).map(text),
    relevance: (await articles.rows.locator('td.from-lg .meter__value').allInnerTexts()).map(text),
    regions: (await articles.region.locator('option').allInnerTexts()).map(text),
    categories: (await articles.category.locator('option').allInnerTexts()).map(text),
    searchPlaceholder: await articles.search.getAttribute('placeholder'),
    headerActions: (await page.locator('main header.page-header .btn').allInnerTexts()).map(text),
    requests: [...sent],
  });

  // The second page, from Next.
  await step('page2', (query) => query.get('page') === '2', () => articles.next.click());
  await shot(page, 'page-2');
  await detail(page.locator('main .table-footer'), 'pager-2', 12);
  await step('page1', (query) => query.get('page') === '1', () => articles.previous.click());

  // ── The tabs: one status each, kept in the address ───────────────────────────────────────────
  await step('review', (query) => query.get('status') === 'needs_review', () => articles.tab('Needs review').click());
  await shot(page, 'tab-review');
  await step('hidden', (query) => query.get('status') === 'hidden', () => articles.tab('Hidden').click());
  await shot(page, 'tab-hidden');
  await step('published', (query) => query.get('status') === 'published', () => articles.tab('Published').click());
  await shot(page, 'tab-published');
  await step('all', (query) => !query.has('status'), () => articles.tab('All').click());

  // ── Search: one character sends nothing; two, after a pause, send one request ────────────────
  const before = sent.length;
  await articles.search.click();
  await page.keyboard.type('5');
  // The product waits 300 ms after the last key before it searches (L2-050 AC1): wait past that pause.
  await page.waitForTimeout(900);
  fact('oneCharacter', { typed: await articles.search.inputValue(), requests: sent.slice(before), query: new URL(page.url()).search });
  await step('search', (query) => query.get('q') === '5K', () => page.keyboard.type('K'));
  await shot(page, 'search');
  await detail(page.locator('main .toolbar'), 'toolbar-search', 12);

  // A place: the park an event is held in.
  await step('place', (query) => query.get('q') === 'Sunnyside', () => articles.search.fill('Sunnyside'));
  await shot(page, 'search-place');

  // Nothing matches: the screen says so, with the whole total and a way back.
  const none = await step('none', (query) => query.get('q') === 'pickleball', () => articles.search.fill('pickleball'));
  expect(none.total).toBe(0);
  await shot(page, 'no-results');
  await detail(articles.empty, 'empty', 8);
  fact('noResults', { title: text(await articles.emptyTitle.innerText()), text: text(await articles.emptyText.innerText()), action: text(await articles.clearSearch.innerText()) });
  const cleared = await step('cleared', (query) => !query.has('q'), () => articles.clearSearch.click());
  fact('clearedFocus', { ...cleared, focusIsOnSearch: await articles.search.evaluate((field) => field === document.activeElement), value: await articles.search.inputValue() });

  // ── Filters: a region, then a category, together with the tab ────────────────────────────────
  await step('region', (query) => query.get('region') === 'mississauga', () => articles.region.selectOption({ label: 'Mississauga' }));
  await shot(page, 'filter-region');
  await step('category', (query) => query.get('region') === 'mississauga' && query.get('category') === 'gyms-studios',
    () => articles.category.selectOption({ label: 'Gyms & Studios' }));
  await shot(page, 'filter-both');
  await detail(page.locator('main .toolbar'), 'toolbar-filters', 12);
  await step('together', (query) => query.get('status') === 'published' && query.get('category') === 'gyms-studios', () => articles.tab('Published').click());
  await shot(page, 'filter-tab');
  // Back restores the list before the tab, and before the category.
  await step('back', (query) => !query.has('status') && query.get('category') === 'gyms-studios', () => page.goBack());
  // A region nothing came from: the no-results state for filters.
  const empty = await step('noRegion', (query) => query.get('region') === 'brampton', () => articles.region.selectOption({ label: 'Brampton' }));
  if (empty.total === 0) {
    await shot(page, 'no-results-filters');
    fact('noResultsFilters', { title: text(await articles.emptyTitle.innerText()), text: text(await articles.emptyText.innerText()), action: text(await articles.clearSearch.innerText()) });
    await step('clearedFilters', (query) => !query.has('region') && !query.has('category'), () => articles.clearSearch.click());
  }

  // ── Open one: the panel beside the list, with where the article came from ────────────────────
  const panel = async () => ({
    query: new URL(page.url()).search,
    id: text(await articles.panelId.innerText()),
    status: text(await articles.panelStatus.innerText()),
    title: text(await articles.panelTitle.innerText()),
    summary: text(await articles.panelSummary.innerText()),
    link: { text: text(await articles.panelLink.innerText()), href: await articles.panelLink.getAttribute('href'), target: await articles.panelLink.getAttribute('target'), rel: await articles.panelLink.getAttribute('rel'),
      element: await articles.panelLink.evaluate((el) => el.tagName.toLowerCase()) },
    terms: (await articles.panelTerms.allInnerTexts()).map(text),
    values: (await articles.panelValues.allInnerTexts()).map(text),
    alert: (await articles.panelAlert.count()) ? text(await articles.panelAlert.innerText()) : null,
    actions: (await articles.panelActions.allInnerTexts()).map(text),
    closeLabel: await articles.panelClose.getAttribute('aria-label'),
  });
  const openRow = async (title: string) => {
    const [answer] = await Promise.all([
      page.waitForResponse((response) => /^\/admin\/v1\/articles\/art_/.test(new URL(response.url()).pathname) && response.request().method() === 'GET'),
      articles.rows.locator('.table__title', { hasText: title }).click(),
    ]);
    await expect(articles.detail).toBeVisible();
    await expect(articles.panelTitle).toHaveText(title);
    return { request: `GET ${new URL(answer.url()).pathname}`, status: answer.status(), body: await answer.json() };
  };

  await step('story', (query) => query.get('q') === '5K', async () => { await articles.search.click(); await page.keyboard.type('5K'); });
  const opened = await openRow(STORY);
  await shot(page, 'detail');
  await detail(articles.detail, 'panel', 0);
  await detail(articles.detail.locator('.detail-panel__body > div').first(), 'panel-top', 14);
  await detail(articles.detail.locator('.dl'), 'panel-facts', 14);
  await detail(articles.panelLink, 'panel-link', 14);
  fact('panel', await panel());
  fact('detailResponse', opened);
  fact('focusAfterOpen', await page.evaluate(() => document.activeElement?.className ?? ''));

  // Escape closes it, back on the row that opened it.
  await page.keyboard.press('Escape');
  await expect(articles.detail).toHaveCount(0);
  fact('closed', { query: new URL(page.url()).search, focus: text(await page.evaluate(() => document.activeElement?.textContent ?? '')) });

  // The address names the article: opened from a link, the list comes with the panel open.
  const link = `/articles?article=${opened.body.id}`;
  await page.goto(link);
  await expect(articles.panelTitle).toHaveText(STORY);
  await expect(articles.rows).toHaveCount(10);
  await shot(page, 'detail-link');
  fact('fromLink', { address: link, rows: await articles.rows.count(), panel: text(await articles.panelTitle.innerText()) });

  // An article held for review says why (publishing and hiding are journey 12).
  await step('heldList', (query) => query.get('status') === 'needs_review', () => articles.tab('Needs review').click());
  const heldTitle = text(await articles.row(0).title.innerText());
  await openRow(heldTitle);
  await shot(page, 'detail-held');
  await detail(articles.detail, 'panel-held', 0);
  await detail(articles.panelAlert, 'alert-held', 12);
  await detail(articles.detail.locator('.detail-panel__foot'), 'foot-held', 0);
  fact('held', await panel());
  await step('hiddenList', (query) => query.get('status') === 'hidden', () => articles.tab('Hidden').click());
  const hiddenTitle = text(await articles.row(0).title.innerText());
  await openRow(hiddenTitle);
  await shot(page, 'detail-hidden');
  await detail(articles.detail, 'panel-hidden', 0);
  await detail(articles.panelAlert, 'alert-hidden', 12);
  await detail(articles.detail.locator('.detail-panel__foot'), 'foot-hidden', 0);
  fact('hiddenArticle', await panel());

  // An address that names no article: the list, and a notification that says so.
  await page.goto('/articles?article=art_zzzzzzzzzzzz');
  await expect(articles.toast).toBeVisible();
  await expect(articles.rows).toHaveCount(10);
  await shot(page, 'not-found');
  await detail(articles.toast, 'toast-not-found', 12);
  fact('notFound', { title: text(await articles.toastTitle.innerText()), text: text(await articles.toastText.innerText()), panels: await articles.detail.count(), query: new URL(page.url()).search });

  // What is stored: every article's link is http(s); the feed item with a javascript: link is not among them.
  fact('stored', {
    articles: Number((await stage.sql(`select count(*) from "Articles"`))[0][0]),
    schemes: (await stage.sql(`select split_part("Url", ':', 1), count(*) from "Articles" group by 1 order by 1`)).map(([scheme, count]) => `${scheme}: ${count}`),
    galleryItems: Number((await stage.sql(`select count(*) from "Articles" where "Title" like 'Photo gallery%'`))[0][0]),
  });

  // ── One screen at four widths: the list, and the list with an article open ───────────────────
  for (const size of ['XS', 'M', 'L', 'XL'] as Size[]) {
    await frame(page, size);
    await articles.open();
    await expect(articles.rows).toHaveCount(10);
    await shot(page, `list-${size.toLowerCase()}`);
    fact(`list${size}`, { width: await page.evaluate(() => window.innerWidth), pageScrollWidth: await page.evaluate(() => document.documentElement.scrollWidth),
      tabStripScrolls: await articles.tabList.evaluate((el) => el.scrollWidth > el.clientWidth) });
    await page.goto(link);
    await expect(articles.panelTitle).toHaveText(STORY);
    await shot(page, `open-${size.toLowerCase()}`);
    fact(`open${size}`, { dialogs: await articles.dialog.count(), tableVisible: await articles.table.isVisible(), close: await articles.panelClose.isVisible(),
      width: await page.evaluate(() => window.innerWidth),
      columns: (await articles.table.isVisible()) ? await articles.visibleColumns() : [],
      context: (await articles.row(0).context.isVisible()) ? text(await articles.row(0).context.innerText()) : null,
      brokenWords: (await articles.table.isVisible()) ? await articles.brokenWords(articles.row(0).title) : [],
      tableOverflow: (await articles.table.isVisible()) ? await articles.tableOverflow() : null,
      pageOverflow: await articles.pageOverflow(),
      tabStripScrolls: await articles.tabList.evaluate((el) => el.scrollWidth > el.clientWidth) });
    // With the panel beside the list below 1536 px, Category and Region are a line under each title.
    if (size === 'L') await detail(articles.table.locator('tbody tr').first(), 'row-split', 12);
  }
});
