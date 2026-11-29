import { expect, test } from '@playwright/test';
import { DashboardsPage } from '../../../frontend/e2e/page-objects/admin/dashboards.page';
import { OverviewPage } from '../../../frontend/e2e/page-objects/admin/overview.page';
import { addSource, adminGet, bringToTop, collect, detail, detailAll, fact, frame, shot, signIn, stage, type Size } from '../../../tools/video-record/shots';

// Journey 26 · Staff opens their dashboard. Everything here is the real admin app on a recording
// stage: the first visit to Dashboards is the real API creating "My dashboard" in the stage's
// database, and every card reads its own data from the real card-data endpoint. The sources and
// the collection that give the cards something to show are set up off camera (they are journeys
// 3 and 15); the dashboard itself is opened through the screen.
const HOSTS = ['redeemedrun.example', 'templefit.example', 'covenantcycling.example', 'shepherdstable.example', 'faithfitnessweekly.example',
  'tcsn.example', 'stbrendans.example', 'harvesthoops.example', 'lakeshorewellness.example'];

const words = (text: string) => text.replace(/\s+/g, ' ').trim();

interface Card { id: string; type: string; size: string; title?: string | null; settings?: Record<string, unknown>; [key: string]: unknown }
interface Dashboard { id: string; name: string; is_default: boolean; version?: unknown; cards: Card[]; [key: string]: unknown }

test('journey 26: staff opens their dashboard', async ({ page }) => {
  test.setTimeout(240_000);
  const screen = new DashboardsPage(page);
  const overview = new OverviewPage(page);

  /** Every card as the screen shows it: its title, its size and what it reads. */
  const cards = async () => {
    const titles = (await screen.cardTitles.allInnerTexts()).map(words);
    const sizes = await screen.sizes();
    const texts = (await screen.cards.allInnerTexts()).map(words);
    return titles.map((title, i) => ({ title, size: sizes[i], text: texts[i] }));
  };
  /** Waits until no card is busy: each has its data, or its empty state. */
  const settled = async () => {
    await expect(screen.cards).toHaveCount(9);
    for (let i = 0; i < 9; i += 1) {
      await screen.cards.nth(i).scrollIntoViewIfNeeded();
      await expect(screen.cards.nth(i)).not.toHaveAttribute('aria-busy', 'true');
    }
    await page.evaluate(() => window.scrollTo(0, 0));
  };
  const rows = (sql: string) => stage.sql(sql);
  const counted = async () => (await rows(`select count(*) from "Dashboards"`))[0][0];

  // ── Overview first: the link after it ───────────────────────────────────────────────────────
  await frame(page, 'XL');
  await signIn(page, 'staff', '/');
  await expect(overview.heading).toHaveText('Overview');
  await expect(screen.navLink).toBeVisible();
  await shot(page, 'overview');
  await detailAll([screen.navLinks.nth(0), screen.navLinks.nth(1), screen.navLinks.nth(2)], 'nav', 12);
  fact('nav', (await screen.navLinks.allInnerTexts()).map(words));
  fact('navHref', await screen.navLink.getAttribute('href'));
  fact('before', { dashboards: await counted(), cards: (await rows(`select count(*) from "DashboardCards"`))[0][0] });

  // ── The first visit, through the link: the default dashboard is made ─────────────────────────
  await screen.navLink.click();
  await expect(screen.heading).toHaveText('My dashboard');
  await settled();
  await shot(page, 'first-visit');
  fact('path', screen.path());
  fact('header', {
    caption: words(await screen.caption.innerText()),
    heading: words(await screen.heading.innerText()),
    badge: words(await screen.defaultBadge.innerText()),
    actions: (await screen.headerActions.allInnerTexts()).map(words),
    current: await screen.navLink.getAttribute('aria-current'),
    title: await screen.title(),
  });
  fact('columns', { XL: await screen.columns() });
  fact('emptyCards', await cards());
  await detail(page.locator('main .page-header'), 'header', 4);
  const list = await adminGet<{ items: { id: string; name: string; is_default: boolean; card_count?: number; [key: string]: unknown }[]; [key: string]: unknown }>(page, '/admin/v1/dashboards');
  fact('list', list);
  const made = await adminGet<Dashboard>(page, `/admin/v1/dashboards/${list.items[0].id}`);
  fact('made', { id: made.id, name: made.name, is_default: made.is_default, cards: made.cards.map(({ type, size, title, settings }) => ({ type, size, title: title ?? null, settings })) });
  fact('afterFirst', { dashboards: await counted(), cards: (await rows(`select count(*) from "DashboardCards"`))[0][0] });

  // Each card's empty state, in its own words.
  for (const [title, name] of [['Next event', 'empty-event'], ['Upcoming events · 7 days', 'empty-events'], ['Collection', 'empty-collection'],
    ['Failing sources', 'empty-failing'], ['Live collection', 'empty-live'], ['New articles · 24 hours', 'empty-metric']] as const) {
    await detail(screen.card(title), name, 10);
  }
  await page.evaluate(() => window.scrollTo(0, 0));

  // Opened again (a reload, then the bare address): still one dashboard.
  await page.reload();
  await expect(screen.heading).toHaveText('My dashboard');
  await screen.open('/dashboards');
  await expect(screen.heading).toHaveText('My dashboard');
  await expect.poll(() => screen.path()).toBe(`/dashboards/${made.id}`);
  fact('afterAgain', { dashboards: await counted(), named: await rows(`select count(*) from "Dashboards" where "Name" = 'My dashboard'`) });

  // ── Off camera: nine sources and one collection, so the cards have something to read ────────
  for (const host of HOSTS) await addSource(page, host);
  const run = await collect(page);
  fact('run', { id: run.id, outcome: run.outcome, added: run['added'], sources_ok: run['sources_ok'], sources_failed: run['sources_failed'] });

  // ── On a slow connection: the page's skeleton, then each card's own ─────────────────────────
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 1800, downloadThroughput: -1, uploadThroughput: -1 });
  const navigation = page.goto(`/dashboards/${made.id}`);
  const placeholders = page.locator('main .bento .dash-card[aria-hidden="true"]');
  await expect(placeholders.first()).toBeVisible({ timeout: 30_000 });
  await shot(page, 'loading-page');
  fact('loadingPage', { placeholders: await placeholders.count(), busy: await screen.body.getAttribute('aria-busy'), status: words(await screen.loadingStatus.innerText()) });
  const busy = page.locator('main section.dash-card[aria-busy="true"] .dash-card__skeleton');
  await expect(busy.first()).toBeVisible({ timeout: 30_000 });
  await shot(page, 'loading-cards');
  fact('loadingCards', { busy: await page.locator('main section.dash-card[aria-busy="true"]').count(), titles: (await screen.cardTitles.allInnerTexts()).map(words) });
  await detail(page.locator('main section.dash-card[aria-busy="true"]').first(), 'loading-card', 10);
  await navigation;
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: false });
  await settled();

  // ── With collected data: the metric and Next event cards ────────────────────────────────────
  await page.reload();
  await expect(screen.heading).toHaveText('My dashboard');
  await settled();
  await shot(page, 'loaded');
  fact('loadedCards', await cards());
  const metrics: Record<string, unknown> = {};
  for (const title of ['New articles · 24 hours', 'Needs review', 'Upcoming events · 30 days', 'API requests · 24 hours']) {
    metrics[title] = {
      value: words(await screen.metricValue(title).innerText()),
      window: words(await screen.metricWindow(title).innerText()),
      change: (await screen.metricChange(title).count()) ? words(await screen.metricChange(title).innerText()) : null,
    };
  }
  fact('metrics', metrics);
  const event = screen.eventCard('Next event');
  fact('event', {
    category: words(await event.category.innerText()),
    region: words(await event.region.innerText()),
    title: words(await event.title.innerText()),
    facts: (await event.facts.allInnerTexts()).map(words),
    organization: (await event.organization.count()) ? words(await event.organization.innerText()) : null,
    firstSeen: (await event.firstSeen.count()) ? words(await event.firstSeen.innerText()) : null,
    link: (await event.link.count()) ? await event.link.getAttribute('href') : null,
  });
  await detail(screen.card('Next event'), 'next-event', 10);
  await detailAll([screen.card('New articles · 24 hours'), screen.card('Needs review')], 'metrics-top', 10);
  await detailAll([screen.card('Upcoming events · 30 days'), screen.card('API requests · 24 hours')], 'metrics-bottom', 10);

  // Live collection holds more than its box shows: the wheel over it scrolls the card itself.
  const live = screen.liveFeed('Live collection');
  await bringToTop(screen.card('Live collection'));
  await detail(screen.card('Live collection'), 'live-top', 10);
  const liveBox = (await screen.card('Live collection').boundingBox())!;
  await page.mouse.move(liveBox.x + liveBox.width / 2, liveBox.y + liveBox.height / 2);
  const pageScroll = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 4000);
  await expect(live.items.last()).toBeInViewport();
  await detail(screen.card('Live collection'), 'live-scrolled', 10);
  fact('liveScroll', {
    items: await live.items.count(),
    last: words(await live.titles.last().innerText()),
    lastMeta: words(await live.metas.last().innerText()),
    scrolledBy: await live.list.evaluate((list) => {
      for (let el: HTMLElement | null = list; el; el = el.parentElement) if (el.scrollTop > 0) return el.scrollTop;
      return 0;
    }),
    pageMoved: (await page.evaluate(() => window.scrollY)) !== pageScroll,
  });
  await page.evaluate(() => window.scrollTo(0, 0));

  // What the card-data endpoint answered for the same cards.
  const served: Record<string, unknown> = {};
  for (const card of made.cards) {
    if (card.type !== 'metric' && card.type !== 'latest_event') continue;
    served[card.id] = { type: card.type, data: await adminGet(page, `/admin/v1/dashboards/${made.id}/cards/${card.id}/data`) };
  }
  fact('served', served);
  const stored = await rows(`select "Title", "StartsAtUtc", "Status" from "Events" order by "StartsAtUtc"`).catch((error) => [[String(error)]]);
  fact('events', stored);

  // ── One dashboard at four widths ─────────────────────────────────────────────────────────────
  const columns: Record<string, number> = { XL: await screen.columns() };
  for (const size of ['XS', 'M', 'L'] as Size[]) {
    await frame(page, size);
    await screen.open(`/dashboards/${made.id}`);
    await expect(screen.heading).toHaveText('My dashboard');
    // Every card in the window has its data; the ones below it load when scrolled to (L2-106 AC6).
    await expect(screen.cards.first()).not.toHaveAttribute('aria-busy', 'true');
    await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('main section.dash-card')]
      .filter((card) => card.getBoundingClientRect().top < window.innerHeight)
      .every((card) => card.getAttribute('aria-busy') !== 'true'))).toBe(true);
    columns[size] = await screen.columns();
    await shot(page, `loaded-${size.toLowerCase()}`);
    columns[`${size}sideways`] = Number(await screen.scrollsSideways());
  }
  fact('columns', columns);
  await frame(page, 'XL');
});
