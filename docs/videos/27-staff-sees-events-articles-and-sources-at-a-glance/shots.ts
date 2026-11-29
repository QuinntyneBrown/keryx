import { expect, test, type Locator, type Page } from '@playwright/test';
import { DashboardsPage } from '../../../frontend/e2e/page-objects/admin/dashboards.page';
import { addSource, adminCall, adminGet, bringToTop, collect, detail, fact, frame, shot, signIn, stage } from '../../../tools/video-record/shots';

// Journey 27 · Staff sees events, articles and sources at a glance. Everything here is the real
// admin app on a recording stage: the cards read the real card-data endpoint, over what the real
// worker collected from the stand-in sites (tools/video-record/stage/world.mjs). The sources, the
// collection, the two extra cards (Latest articles and a source feed: adding cards is journey 28)
// and the removal of a source (journey 17) are set up off camera through the admin API; what the
// cards show is read from the screen.
const HOSTS = ['redeemedrun.example', 'templefit.example', 'covenantcycling.example', 'shepherdstable.example', 'faithfitnessweekly.example',
  'tcsn.example', 'stbrendans.example', 'harvesthoops.example', 'lakeshorewellness.example'];
// What the sites publish before the run, as real sites publish: an event inside the week, and a
// title written with markup, which a card must print as text.
const HILL_RUN = { slug: 'hill-run', hours: 1, title: 'Hill run and breakfast at a Toronto church', summary: 'A short fitness run up the Riverdale hill, then breakfast and prayer in the church hall.',
  event: { inDays: 4, at: '08:30', hours: 2, place: 'Riverdale Park East, Toronto' } };
const MARKUP = { slug: 'bring-a-friend', hours: 1, title: 'Fitness night in Toronto: <b>bring a friend</b> to the church gym', summary: 'Sports ministry teams open the gym to newcomers, with a short faith talk at half time.' };

const words = (text: string) => text.replace(/\s+/g, ' ').trim();

interface Card { id: string; type: string; size: string; title?: string | null; settings?: Record<string, unknown> }
interface Dashboard { id: string; name: string; version: number; cards: Card[] }

/** Adds a card as the app's Add card dialog sends it: the version read in If-Match, and the antiforgery token. Setup only (journey 28 films the dialog). */
async function addCard(page: Page, id: string, version: number, body: unknown): Promise<{ status: number; body: Card }> {
  return page.evaluate(async ({ id, version, body }) => {
    const token = (await (await fetch('/admin/v1/auth/antiforgery', { credentials: 'include', cache: 'no-store' })).json()).request_token;
    const response = await fetch(`/admin/v1/dashboards/${id}/cards`, { method: 'POST', credentials: 'include',
      headers: { 'X-XSRF-TOKEN': token, 'Content-Type': 'application/json', 'If-Match': `"${version}"` }, body: JSON.stringify(body) });
    return { status: response.status, body: await response.json().catch(() => null) };
  }, { id, version, body }) as Promise<{ status: number; body: Card }>;
}

test('journey 27: staff sees events, articles and sources at a glance', async ({ page }) => {
  test.setTimeout(240_000);
  const screen = new DashboardsPage(page);

  /** Waits until every card has its data or its state, scrolling to each as a person would. */
  const settled = async (count: number) => {
    await expect(screen.cards).toHaveCount(count);
    for (let i = 0; i < count; i += 1) {
      await screen.cards.nth(i).scrollIntoViewIfNeeded();
      await expect(screen.cards.nth(i)).not.toHaveAttribute('aria-busy', 'true');
    }
    await page.evaluate(() => window.scrollTo(0, 0));
  };
  const list = async (title: string) => {
    const card = screen.listCard(title);
    return {
      titles: (await card.titles.allInnerTexts()).map(words),
      metas: (await card.metas.allInnerTexts()).map(words),
      links: await card.links.evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
    };
  };
  const state = async (title: string) => ({
    title: words(await screen.cardState(title).innerText()),
    text: (await screen.cardStateText(title).count()) ? words(await screen.cardStateText(title).innerText()) : null,
    action: (await screen.cardAction(title).count()) ? words(await screen.cardAction(title).innerText()) : null,
  });
  /**
   * Turns the mouse wheel over a card, as a person does, until `last` (its last item) is in view,
   * and saves the card: a card holding more than its box shows scrolls inside itself.
   */
  const wheel = async (title: string, last: Locator, name: string) => {
    const box = (await screen.card(title).boundingBox())!;
    const before = await page.evaluate(() => window.scrollY);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.wheel(0, 2000);
    await expect(last).toBeInViewport();
    await detail(screen.card(title), name, 10);
    return { last: words(await last.innerText()), pageMoved: (await page.evaluate(() => window.scrollY)) !== before };
  };
  const served = (dashboard: string, card: string) => adminGet<Record<string, unknown>>(page, `/admin/v1/dashboards/${dashboard}/cards/${card}/data`);

  // ── Off camera: nine sources, the default dashboard and two more cards ─────────────────────
  await frame(page, 'XL');
  await signIn(page, 'staff', '/');
  const ids: Record<string, string> = {};
  for (const host of HOSTS) ids[host] = await addSource(page, host);
  const listed = await adminGet<{ default_id: string }>(page, '/admin/v1/dashboards');
  let dashboard = await adminGet<Dashboard>(page, `/admin/v1/dashboards/${listed.default_id}`);
  const articles = await addCard(page, dashboard.id, dashboard.version, { type: 'latest_articles', settings: { count: 5 }, size: 'tall' });
  expect(articles.status).toBe(201);
  dashboard = await adminGet<Dashboard>(page, `/admin/v1/dashboards/${dashboard.id}`);
  const feed = await addCard(page, dashboard.id, dashboard.version, { type: 'source_feed', settings: { source: ids['tcsn.example'], count: 5 }, size: 'tall' });
  expect(feed.status).toBe(201);
  dashboard = await adminGet<Dashboard>(page, `/admin/v1/dashboards/${dashboard.id}`);
  fact('added', dashboard.cards.slice(9).map(({ id, type, size, settings }) => ({ id, type, size, settings })));
  const card = (type: string) => dashboard.cards.find((c) => c.type === type)!;

  // ── Before any collection: what each card says it would show ────────────────────────────────
  await screen.open(`/dashboards/${dashboard.id}`);
  await expect(screen.heading).toHaveText('My dashboard');
  await settled(11);
  const titles = (await screen.cardTitles.allInnerTexts()).map(words);
  fact('titles', titles);
  const feedTitle = titles[10];
  const empty: Record<string, unknown> = {};
  for (const [title, name] of [['Upcoming events · 7 days', 'empty-events'], ['Latest articles', 'empty-articles'], [feedTitle, 'empty-feed'],
    ['Failing sources', 'empty-failing'], ['Collection', 'empty-collection']] as const) {
    empty[title] = await state(title);
    await bringToTop(screen.card(title));
    await detail(screen.card(title), name, 10);
  }
  fact('empty', empty);

  // ── Off camera: the sites publish, and one collection runs ──────────────────────────────────
  await stage.site('redeemedrun.example', { addItem: HILL_RUN });
  await stage.site('tcsn.example', { addItem: MARKUP });
  const run = await collect(page);
  fact('run', { id: run.id, outcome: run.outcome, added: run['added'], sources_ok: run['sources_ok'], sources_failed: run['sources_failed'] });
  fact('stored', { articles: (await stage.sql(`select count(*) from "Articles"`))[0][0], events: (await stage.sql(`select count(*) from "Events"`))[0][0] });

  // ── The cards, with what was collected ────────────────────────────────────────────────────────
  await page.reload();
  await expect(screen.heading).toHaveText('My dashboard');
  await settled(11);
  await shot(page, 'dashboard');

  // Upcoming events · 7 days
  await bringToTop(screen.card('Upcoming events · 7 days'));
  await shot(page, 'events-page');
  await detail(screen.card('Upcoming events · 7 days'), 'events', 10);
  fact('events', { screen: await list('Upcoming events · 7 days'), served: await served(dashboard.id, card('events_list').id) });

  // Failing sources
  await bringToTop(screen.card('Failing sources'));
  await detail(screen.card('Failing sources'), 'failing', 10);
  const issues = screen.issueCards('Failing sources');
  fact('failingScroll', await wheel('Failing sources', issues.cards.last(), 'failing-scrolled'));
  fact('failing', {
    titles: (await issues.titles.allInnerTexts()).map(words),
    sources: (await issues.sources.allInnerTexts()).map(words),
    severities: (await issues.severityWords.allInnerTexts()).map(words),
    links: await issues.links.evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
    served: await served(dashboard.id, card('source_health').id),
  });

  // Collection
  await bringToTop(screen.card('Collection'));
  await detail(screen.card('Collection'), 'collection', 10);
  const runCard = screen.runCard('Collection');
  fact('collection', {
    eyebrow: words(await runCard.eyebrow.innerText()),
    headline: words(await runCard.headline.innerText()),
    meta: words(await runCard.meta.innerText()),
    next: words(await runCard.next.innerText()),
    served: await served(dashboard.id, card('run_status').id),
  });

  // Latest articles and the source feed, the two cards added at the end.
  await bringToTop(screen.card('Latest articles'));
  await shot(page, 'lists-page');
  await detail(screen.card('Latest articles'), 'articles', 10);
  fact('articlesScroll', await wheel('Latest articles', screen.listCard('Latest articles').items.last(), 'articles-scrolled'));
  await detail(screen.card(feedTitle), 'feed', 10);
  const articleData = await served(dashboard.id, card('latest_articles').id);
  const feedData = await served(dashboard.id, card('source_feed').id);
  fact('articles', { screen: await list('Latest articles'), badges: (await screen.listCard('Latest articles').badges.allInnerTexts()).map(words), served: articleData });
  fact('feed', { screen: await list(feedTitle), served: feedData });
  // The markup in a title, as the page holds it: text, never an element.
  const markup = screen.card(feedTitle).locator('.dash-card__item-title', { hasText: 'bring a friend' });
  fact('markup', (await markup.count())
    ? { text: words(await markup.first().innerText()), bold: await markup.first().locator('b').count(), tag: await markup.first().evaluate((el) => el.tagName.toLowerCase()), href: await markup.first().getAttribute('href') }
    : null);
  if (await markup.count()) await detail(markup.first(), 'markup', 10);
  fact('stored_titles', await stage.sql(`select "Title", "Url" from "Articles" where "Title" like '%friend%' or "Title" like 'Photo gallery%'`).catch((error) => [[String(error)]]));
  // Bounded: what each list card was served against what is stored.
  const live = await served(dashboard.id, card('live_feed').id);
  fact('bounded', {
    articles: (articleData['articles'] as unknown[] | undefined)?.length ?? null,
    feed: (feedData['items'] as unknown[] | undefined)?.length ?? null,
    events: ((await served(dashboard.id, card('events_list').id))['events'] as unknown[] | undefined)?.length ?? null,
    live: (live['items'] as unknown[] | undefined)?.length ?? null,
  });

  // ── Off camera: the source behind the feed card is removed ──────────────────────────────────
  const removed = await adminCall(page, 'DELETE', `/admin/v1/sources/${ids['tcsn.example']}`);
  fact('removedSource', { status: removed.status });
  await page.reload();
  await expect(screen.heading).toHaveText('My dashboard');
  await settled(11);
  await bringToTop(screen.card(feedTitle));
  await expect(screen.cardState(feedTitle)).toBeVisible();
  await shot(page, 'removed-page');
  await detail(screen.card(feedTitle), 'removed', 10);
  fact('removed', { ...(await state(feedTitle)), served: await served(dashboard.id, card('source_feed').id),
    others: (await screen.cards.evaluateAll((cards) => cards.filter((c) => c.querySelector('.dash-card__state-title')?.textContent?.includes('removed')).length)) });
});
