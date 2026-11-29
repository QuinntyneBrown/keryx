// Acceptance Test
// Traces to: L2-102 AC2, AC7; L2-106 AC4; L2-110 AC7; L2-045 AC2, AC3; L2-100 AC2 ("Failing sources");
// L2-112 AC2, AC4; ADR 0027
// Description: The "Failing sources" card lists each failing source as Overview's issue card, its
// worst open issue's severity in words, title, source and when, leading to the run it last
// occurred in; a source whose issue is muted says so and leads to no run. Each also links to the
// source itself: its site in a new tab, or, for a news query, Sources showing its kind. Source
// names are text; with none failing the card says so.

import { expect, test } from '../fixtures/test';
import {
  answerDashboards,
  CARD_DATA,
  cardIdOf,
  DASHBOARDS_NOW,
  defaultCardData,
  failingSource,
  failingSources,
  MY_DASHBOARD_ID,
  sourceHealthData,
} from '../fixtures/dashboards';
import { DashboardsPage } from '../page-objects/admin/dashboards.page';
import { RunsPage } from '../page-objects/admin/runs.page';
import { SourcesPage } from '../page-objects/admin/sources.page';

const TITLE = 'Failing sources';
const CARD = 'crd_fa1l1ngsrc07';

test.describe('Dashboards failing sources card', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(DASHBOARDS_NOW);
  });

  function answerHealth(api: Parameters<typeof answerDashboards>[0], data: unknown) {
    answerDashboards(api);
    api.on('GET', CARD_DATA, (request) => {
      const card = cardIdOf(request.url());
      return { json: card === CARD ? data : defaultCardData()[card] };
    });
  }

  test('lists each failing source with its worst open issue, leading to its run', async ({
    page,
    api,
  }) => {
    answerHealth(api, sourceHealthData(CARD));
    const screen = new DashboardsPage(page);
    const runs = new RunsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);
    const issues = screen.issueCards(TITLE);

    await expect(issues.titles).toHaveText(['Source timed out', 'Feed returned 404']);
    await expect(issues.severityWords).toHaveText(['Error:', 'Error:']);
    await expect(issues.sources).toHaveText([
      'Covenant Cycling Collective',
      'Redeemed Run Club Toronto',
    ]);
    await expect(issues.metas).toHaveText([
      '4 runs in a row · since Yesterday, 6:00 AM',
      'Today, 6:01 AM',
    ]);
    await expect(issues.links).toHaveCount(2);
    await expect(issues.links.first()).toHaveAttribute('href', '/runs?run=run_2418');

    await issues.links.first().click();

    await expect.poll(() => runs.search()).toBe('?run=run_2418');
  });

  test('links each failing source to its own site in a new tab, beside its run', async ({
    page,
    api,
  }) => {
    answerHealth(api, sourceHealthData(CARD));
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);
    const issues = screen.issueCards(TITLE);

    await expect(issues.links).toHaveCount(2);
    await expect(issues.links.first()).toHaveAttribute('href', '/runs?run=run_2418');
    await expect(issues.links.last()).toHaveAttribute('href', '/runs?run=run_2418');
    await expect(issues.siteLinks).toHaveText([
      'Open covenantcycling.ca (opens in a new tab)',
      'Open redeemedrun.ca (opens in a new tab)',
    ]);
    for (const [index, url] of [
      'https://www.covenantcycling.ca/spring',
      'https://redeemedrun.ca/feed',
    ].entries()) {
      await expect(issues.siteLinks.nth(index)).toHaveAttribute('href', url);
      await expect(issues.siteLinks.nth(index)).toHaveAttribute('target', '_blank');
      await expect(issues.siteLinks.nth(index)).toHaveAttribute('rel', 'noopener noreferrer');
    }
    // The two links are siblings, never one inside the other, and Tab reaches the run first.
    await expect(issues.links.locator('a')).toHaveCount(0);
    await issues.links.first().focus();
    await page.keyboard.press('Tab');
    await expect(issues.siteLinks.first()).toBeFocused();
  });

  test('leads a news query, which has no site, to Sources showing its kind', async ({
    page,
    api,
  }) => {
    answerHealth(
      api,
      sourceHealthData(CARD, [
        failingSource({
          source_id: 'src_t0r0nt0qu3r',
          source_name: 'Toronto church fitness',
          source_kind: 'news_query',
          site_url: null,
        }),
      ]),
    );
    const queries: string[] = [];
    api.on('GET', '/admin/v1/sources', (request) => {
      queries.push(new URL(request.url()).search);
      return {
        json: {
          items: [],
          total: 0,
          page: 1,
          page_size: 12,
          all_count: 0,
          failing_count: 0,
          needs_look_count: 0,
        },
      };
    });
    const screen = new DashboardsPage(page);
    const sources = new SourcesPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);
    const issues = screen.issueCards(TITLE);

    await expect(issues.siteLinks).toHaveText(['Find in Sources: Toronto church fitness']);
    await expect(issues.siteLinks).toHaveAttribute('href', '/sources?kind=news_query');
    await expect(issues.siteLinks).not.toHaveAttribute('target', '_blank');

    await issues.siteLinks.click();

    await expect.poll(() => sources.search()).toBe('?kind=news_query');
    await expect.poll(() => queries).toEqual(['?page=1&page_size=12&kind=news_query']);
  });

  // L2-112 AC4: a site that is not http(s) never opens; the source is found in Sources instead.
  test('finds a source in Sources when its site is not http(s)', async ({ page, api }) => {
    answerHealth(api, sourceHealthData(CARD, [failingSource({ site_url: 'javascript:alert(1)' })]));
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);
    const issues = screen.issueCards(TITLE);

    await expect(issues.siteLinks).toHaveText(['Find in Sources: Redeemed Run Club Toronto']);
    await expect(issues.siteLinks).toHaveAttribute('href', '/sources?kind=rss');
  });

  test('says a source’s issue is muted, and leads to no run but to its site', async ({
    page,
    api,
  }) => {
    answerHealth(
      api,
      sourceHealthData(CARD, [
        ...failingSources(),
        failingSource({
          source_id: 'src_k1ngd0mstr0',
          source_name: '<b>Kingdom Strong</b> CrossFit',
          issue: null,
        }),
      ]),
    );
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);
    const issues = screen.issueCards(TITLE);

    await expect(issues.titles.last()).toHaveText('Issue muted');
    await expect(issues.severityWords.last()).toHaveText('Warning:');
    await expect(issues.sources.last()).toHaveText('<b>Kingdom Strong</b> CrossFit');
    await expect(issues.metas.last()).toHaveText('Still failing');
    await expect(issues.cards).toHaveCount(3);
    await expect(issues.links).toHaveCount(2);
    await expect(issues.siteLinks).toHaveCount(3);
    await expect(issues.siteLinks.last()).toHaveAttribute('href', 'https://redeemedrun.ca/feed');
    await expect(screen.card(TITLE).locator('b')).toHaveCount(0);
  });

  test('says no source is failing', async ({ page, api }) => {
    answerHealth(api, sourceHealthData(CARD, []));
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);

    await expect(screen.cardState(TITLE)).toHaveText('No failing sources');
    await expect(screen.cardStateText(TITLE)).toHaveText('Every source responded in the last run.');
  });

  // L2-110 AC7: a list longer than its card scrolls inside it, so the last item can
  // be reached by mouse and touch as well as by keyboard.
  test('scrolls a list longer than the card to its last item', async ({ page, api }) => {
    answerHealth(
      api,
      sourceHealthData(CARD, [
        ...failingSources(),
        failingSource({ source_id: 'src_h4rv3sth00p', source_name: 'Harvest Hoops League' }),
      ]),
    );
    const screen = new DashboardsPage(page);

    await screen.open(`/dashboards/${MY_DASHBOARD_ID}`);
    await screen.reveal(TITLE);
    const last = screen.issueCards(TITLE).sources.last();
    await expect(last).toHaveText('Harvest Hoops League');
    expect(await screen.shownWhole(TITLE, last)).toBe(false);

    await screen.wheelOver(TITLE, 600);

    await expect.poll(() => screen.shownWhole(TITLE, last)).toBe(true);
  });
});
