// Acceptance Test
// Traces to: L2-102 AC2, AC7; L2-106 AC4; L2-110 AC7; L2-045 AC2, AC3; L2-100 AC2 ("Failing sources")
// Description: The "Failing sources" card lists each failing source as Overview's issue card, its
// worst open issue's severity in words, title, source and when, leading to the run it last
// occurred in; a source whose issue is muted says so and leads nowhere. Source names are text;
// with none failing the card says so.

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

  test('says a source’s issue is muted, and leads nowhere for it', async ({ page, api }) => {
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
