// Acceptance Test
// Traces to: L2-106 AC2, AC3, AC6, AC7; L2-111 AC1
// Description: Each card loads its own data: a skeleton stands in only when it takes over
// 300 ms, a failure stays in that card with its reference and Try again, a card below the
// visible area loads its code and data when it comes into view, and at most 6 card requests are
// in flight at once.

import { expect, test } from '../fixtures/test';
import {
  answerDashboards,
  CARD_DATA,
  cardIdOf,
  dashboard,
  dashboardList,
  dashboardSummary,
  defaultCardData,
  eventData,
  metricCards,
  metricData,
  MY_DASHBOARD_ID,
} from '../fixtures/dashboards';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';

const NEW_ARTICLES = 'New articles · 24 hours';

test.describe('Dashboards card states', () => {
  // L2-106 AC2: a slow card shows a skeleton, busy; nothing moves when its data arrives.
  test('shows a skeleton in a card whose data is slow, then its data in place', async ({
    page,
    api,
  }) => {
    answerDashboards(api);
    let release: () => void = () => undefined;
    const held = new Promise<void>((resolve) => (release = resolve));
    api.on('GET', CARD_DATA, async (request) => {
      const card = cardIdOf(request.url());
      if (card === 'crd_n3wart1cl002') await held;
      return { json: defaultCardData()[card] };
    });
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    await expect(screen.cardSkeleton(NEW_ARTICLES)).toBeVisible();
    await expect(screen.card(NEW_ARTICLES)).toHaveAttribute('aria-busy', 'true');
    await expect(screen.metricValue('Needs review')).toHaveText('6');
    const before = await screen.card(NEW_ARTICLES).boundingBox();

    release();

    await expect(screen.metricValue(NEW_ARTICLES)).toHaveText('59');
    await expect(screen.cardSkeleton(NEW_ARTICLES)).toHaveCount(0);
    await expect(screen.card(NEW_ARTICLES)).not.toHaveAttribute('aria-busy');
    expect(await screen.card(NEW_ARTICLES).boundingBox()).toEqual(before);
  });

  // L2-106 AC2: a card that answers within 300 ms never shows a skeleton.
  test('shows no skeleton when every card answers at once', async ({ page, api }) => {
    await page.setViewportSize({ width: 1280, height: 1400 });
    answerDashboards(api);
    const screen = new DashboardsPage(page);
    await screen.recordSkeletons();

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    await expect(screen.metricValue('API requests · 24 hours')).toHaveText('18,240');
    await expect(screen.metricValue(NEW_ARTICLES)).toHaveText('59');
    expect(await screen.sawSkeleton()).toBe(false);
  });

  // L2-106 AC3: one card failing leaves the others usable, and Try again reads it again.
  test('keeps a failed card’s error to itself, and reads it again on Try again', async ({
    page,
    api,
  }) => {
    answerDashboards(api);
    let failing = true;
    api.on('GET', CARD_DATA, (request) => {
      const card = cardIdOf(request.url());
      return card === 'crd_n3wart1cl002' && failing
        ? { status: 503, json: { status: 503, code: 'internal_error', trace_id: 'req_3be90a1c' } }
        : { json: defaultCardData()[card] };
    });
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    await expect(screen.cardState(NEW_ARTICLES)).toHaveText('This card didn’t load');
    await expect(screen.cardStateText(NEW_ARTICLES)).toHaveText(
      'The rest of the dashboard is unaffected. Reference req_3be90a1c',
    );
    await expect(screen.cardRetry(NEW_ARTICLES)).toHaveText('Try again');
    await expect(screen.metricValue('Needs review')).toHaveText('6');
    await expect(screen.eventCard('Next event').title).toBeVisible();
    await expect(screen.pageState).toHaveCount(0);

    failing = false;
    await screen.cardRetry(NEW_ARTICLES).click();

    await expect(screen.metricValue(NEW_ARTICLES)).toHaveText('59');
    await expect(screen.cardState(NEW_ARTICLES)).toHaveCount(0);
  });

  // L2-106 AC7: 24 cards, at most 6 requests in flight.
  test('keeps at most 6 card requests in flight for a dashboard of 24 cards', async ({
    page,
    api,
  }) => {
    await page.setViewportSize({ width: 1280, height: 4000 });
    const cards = metricCards(24);
    answerDashboards(api);
    api.on('GET', '/admin/v1/dashboards', () => ({
      json: dashboardList([dashboardSummary({ card_count: 24, sizes: cards.map((c) => c.size) })]),
    }));
    api.on('GET', `/admin/v1/dashboards/${MY_DASHBOARD_ID}`, () => ({
      json: dashboard({ cards }),
    }));
    let inFlight = 0;
    let most = 0;
    let requested = 0;
    const gates: (() => void)[] = [];
    api.on('GET', CARD_DATA, async (request) => {
      requested += 1;
      inFlight += 1;
      most = Math.max(most, inFlight);
      await new Promise<void>((resolve) => gates.push(resolve));
      inFlight -= 1;
      return { json: metricData(cardIdOf(request.url()), 'new_articles', 59, 47, '24h') };
    });
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    await expect.poll(() => inFlight).toBe(6);
    expect(requested).toBe(6);
    gates.shift()?.();
    await expect.poll(() => requested).toBe(7);
    while (requested < 24 || gates.length > 0) {
      await expect.poll(() => gates.length).toBeGreaterThan(0);
      gates.shift()?.();
    }

    await expect(screen.metricValue(NEW_ARTICLES)).toHaveText(Array(24).fill('59'));
    expect(most).toBe(6);
  });

  // L2-106 AC6, L2-111 AC1: below the visible area, neither the code nor the data loads until seen.
  test('loads a card below the visible area, its code and its data, only when it comes into view', async ({
    page,
    api,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    // Four rows of four small cards fill more than the visible area at 800 px.
    const metrics = metricCards(16);
    const below = {
      id: 'crd_b3l0wf0ld001',
      type: 'latest_event',
      title: null,
      settings: { category: 'any', order: 'next_to_start', region: 'any', status: 'published' },
      size: 'large' as const,
    };
    answerDashboards(api);
    api.on('GET', '/admin/v1/dashboards', () => ({
      json: dashboardList([
        dashboardSummary({ card_count: 17, sizes: [...metrics.map((c) => c.size), 'large'] }),
      ]),
    }));
    api.on('GET', `/admin/v1/dashboards/${MY_DASHBOARD_ID}`, () => ({
      json: dashboard({ cards: [...metrics, below] }),
    }));
    const requested: string[] = [];
    api.on('GET', CARD_DATA, (request) => {
      const card = cardIdOf(request.url());
      requested.push(card);
      return {
        json: card === below.id ? eventData(card) : metricData(card, 'new_articles', 59, 47, '24h'),
      };
    });
    const scripts: string[] = [];
    page.on('request', (request) => {
      if (request.resourceType() === 'script') scripts.push(new URL(request.url()).pathname);
    });
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);

    await expect(screen.metricValue(NEW_ARTICLES).first()).toHaveText('59');
    await expect(screen.card('Next event')).not.toBeInViewport();
    expect(requested).not.toContain(below.id);
    // Chunk names are hashed: the event view's code is the scripts that arrive on scrolling.
    const before = scripts.length;

    await screen.scrollToEnd();

    await expect(screen.eventCard('Next event').title).toBeVisible();
    expect(requested.filter((card) => card === below.id)).toHaveLength(1);
    expect(scripts.length).toBeGreaterThan(before);
  });
});
