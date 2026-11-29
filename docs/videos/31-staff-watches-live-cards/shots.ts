import { expect, test, type Locator } from '@playwright/test';
import { DashboardsPage } from '../../../frontend/e2e/page-objects/admin/dashboards.page';
import { OverviewPage } from '../../../frontend/e2e/page-objects/admin/overview.page';
import { addSource, detail, detailAll, fact, frame, runFinished, shot, signIn, stage, type Size } from '../../../tools/video-record/shots';

// Journey 31 · Staff watches live cards. Everything here is the real admin app on a recording
// stage: Miriam keeps her dashboard open in one tab and starts a collection with "Run now" on
// Overview in another; the worker fetches the stand-in sites (tools/video-record/stage/world.mjs)
// and stores what it finds, and the dashboard's live cards read it on their own timers (3 s for the
// live collection and the collection card, 60 s for a metric), which this recording waits for.

const LIVE = 'Live collection';

test('journey 31: staff watches live cards', async ({ page }) => {
  const screen = new DashboardsPage(page);
  const feed = screen.liveFeed(LIVE);
  const run = screen.runCard('Collection');
  const text = async (locator: Locator) => (await locator.innerText()).replace(/\s+/g, ' ').trim();
  const items = async () => {
    const [times, titles, metas] = [await feed.times.allInnerTexts(), await feed.titles.allInnerTexts(), await feed.metas.allInnerTexts()];
    return titles.map((title, i) => ({ time: times[i]?.trim(), title: title.replace(/\s+/g, ' ').trim(), meta: metas[i]?.replace(/\s+/g, ' ').trim() }));
  };
  const runCard = async () => ({ eyebrow: await text(run.eyebrow), headline: await text(run.headline), meta: await text(run.meta) });

  // Every read of a card's data, by card id and time: the live card's requests are counted from here.
  const reads: { card: string; at: number }[] = [];
  page.on('request', (request) => {
    const match = /\/admin\/v1\/dashboards\/[^/]+\/cards\/([^/]+)\/data$/.exec(new URL(request.url()).pathname);
    if (match) reads.push({ card: match[1], at: Date.now() });
  });

  await frame(page, 'XL');
  await signIn(page, 'staff', '/');
  // Setup the film is not about: six sources, three of which ask for a pause between requests in
  // their robots.txt, as a real site may, so the run stores its items over several reads.
  for (const host of ['redeemedrun.example', 'templefit.example', 'covenantcycling.example', 'shepherdstable.example', 'faithfitnessweekly.example', 'stbrendans.example']) await addSource(page, host);
  await stage.site('covenantcycling.example', { crawlDelay: 9 });
  await stage.site('shepherdstable.example', { crawlDelay: 16 });
  await stage.site('faithfitnessweekly.example', { crawlDelay: 24 });

  // The dashboard, before any run: nothing collected yet.
  await screen.open();
  await expect(screen.heading).toHaveText('My dashboard');
  await expect(screen.card(LIVE).locator('.dash-card__body')).toBeVisible();
  await expect(screen.cardSkeleton(LIVE)).toHaveCount(0);
  await expect(screen.cardSkeleton('Collection')).toHaveCount(0);
  await screen.reveal(LIVE);
  await shot(page, 'before');
  await detail(screen.card(LIVE), 'live-before', 8);
  await detail(screen.card('Collection'), 'run-before', 8);
  await detail(screen.card('Next event'), 'event-before', 8);
  await detail(screen.card('New articles · 24 hours'), 'metric-before', 8);
  const liveId = (await screen.card(LIVE).locator('h2').getAttribute('id'))!.replace(/-title$/, '');
  fact('before', {
    live: await text(screen.card(LIVE).locator('.dash-card__body')),
    run: await text(screen.card('Collection').locator('.dash-card__body')),
    event: await text(screen.card('Next event').locator('.dash-card__body')),
    metric: await text(screen.metricValue('New articles · 24 hours')),
  });

  // Run now, on Overview, in a second tab; the dashboard stays open in the first.
  const other = await page.context().newPage();
  const overview = new OverviewPage(other);
  await other.goto('/');
  await expect(overview.runNow).toBeVisible();
  await detail(overview.runNow, 'run-now', 12);
  await overview.runNow.click();
  await expect(overview.toast).toBeVisible();
  await other.screenshot({ path: `${process.env['KERYX_VIDEO_DIR']}/shots/overview-run-now.png`, animations: 'disabled', caret: 'hide' });
  fact('runNow', { button: 'Run now', toast: { title: await text(overview.toastTitle.last()), text: await text(overview.toastText.last()) } });
  const started = Date.now();
  await page.bringToFront();

  // The collection card picks the run up; the live card fills, newest first.
  await expect(run.progress).toBeVisible({ timeout: 10_000 });
  fact('runSeenAfterSeconds', Math.round((Date.now() - started) / 100) / 10);
  await expect(feed.run).toBeVisible();
  const runId = (await text(feed.run));
  await expect(feed.items.first()).toBeVisible();
  await detail(screen.card(LIVE), 'live-1', 8);
  await detail(screen.card('Collection'), 'run-1', 8);
  const first = { caption: await text(feed.caption), items: await items(), run: await runCard(), progress: await run.progress.getAttribute('aria-valuenow') };
  fact('first', first);
  await expect.poll(async () => (await feed.items.count()) > first.items.length, { timeout: 30_000 }).toBe(true);
  await screen.reveal(LIVE);
  await shot(page, 'during');
  await detail(screen.card(LIVE), 'live-2', 8);
  await detail(screen.card('Collection'), 'run-2', 8);
  const second = { items: await items(), run: await runCard(), progress: await run.progress.getAttribute('aria-valuenow') };
  fact('second', second);

  // Pause: no read of the card while paused, whatever the run stores meanwhile.
  await screen.pause(LIVE).click();
  await expect(screen.pause(LIVE)).toHaveText('Resume live updates');
  await detail(screen.pause(LIVE), 'resume-button', 10);
  const pausedAt = Date.now();
  const heldCount = await feed.items.count();
  // The card's own timer is 3 s: six seconds paused spans two of its reads.
  await page.waitForTimeout(6_000);
  await detail(screen.card(LIVE), 'live-paused', 8);
  const storedMeanwhile = Number((await stage.sql(`select count(*) from "StagedArticles" s join "Runs" r on r."Id" = s."RunId" where r."PublicId" = '${runId}' and s."Action" = 'Add'`))[0]?.[0] ?? 0);
  fact('paused', { button: await text(screen.pause(LIVE)), seconds: 6, readsWhilePaused: reads.filter((r) => r.card === liveId && r.at > pausedAt).length, shown: heldCount, storedByThen: storedMeanwhile });
  const resumedAt = Date.now();
  await screen.pause(LIVE).click();
  await expect(screen.pause(LIVE)).toHaveText('Pause live updates');
  await expect.poll(() => reads.some((r) => r.card === liveId && r.at > resumedAt), { timeout: 5_000 }).toBe(true);
  await expect.poll(async () => (await feed.items.count()) > heldCount, { timeout: 15_000 }).toBe(true);
  await detail(screen.card(LIVE), 'live-resumed', 8);
  fact('resumed', { button: await text(screen.pause(LIVE)), readAfterMs: reads.find((r) => r.card === liveId && r.at > resumedAt)!.at - resumedAt, items: await items() });

  // The run ends: the collection card says how, and the cards read at a run's end are read again.
  const ended = await runFinished(page, runId);
  await expect(run.progress).toHaveCount(0, { timeout: 10_000 });
  const endedAt = Date.now();
  await expect(screen.eventCard('Next event').title).toBeVisible({ timeout: 10_000 });
  await screen.reveal(LIVE);
  await shot(page, 'after');
  await detail(screen.card('Collection'), 'run-after', 8);
  await detail(screen.card('Next event'), 'event-after', 8);
  await detail(screen.card(LIVE), 'live-after', 8);
  await detail(screen.card('Failing sources'), 'failing-after', 8);
  fact('ended', {
    run: { id: ended.id, outcome: ended.outcome, trigger: ended.trigger },
    card: await runCard(),
    live: { caption: await text(feed.caption), count: await feed.items.count() },
    event: await text(screen.eventCard('Next event').title),
    failing: await screen.issueCards('Failing sources').titles.allInnerTexts(),
    metricStill: await text(screen.metricValue('New articles · 24 hours')),
  });
  const cardIds = Object.fromEntries(await Promise.all(['Next event', 'Upcoming events · 7 days', 'Failing sources', 'Upcoming events · 30 days', 'New articles · 24 hours'].map(async (title) =>
    [title, (await screen.card(title).locator('h2').getAttribute('id'))!.replace(/-title$/, '')])));
  fact('readAtEnd', Object.fromEntries(Object.entries(cardIds).map(([title, id]) => [title, reads.some((r) => r.card === id && r.at >= endedAt - 6_000)])));

  // A metric is read again 60 s after its last answer, on its own timer: waited for here.
  await expect(screen.metricValue('New articles · 24 hours')).not.toHaveText(/^0$/, { timeout: 75_000 });
  await detail(screen.card('New articles · 24 hours'), 'metric-after', 8);
  const metricReads = reads.filter((r) => r.card === cardIds['New articles · 24 hours']).map((r) => r.at);
  fact('metric', {
    value: await text(screen.metricValue('New articles · 24 hours')),
    window: await text(screen.metricWindow('New articles · 24 hours')),
    change: await text(screen.metricChange('New articles · 24 hours')),
    secondsBetweenReads: metricReads.slice(1).map((at, i) => Math.round((at - metricReads[i]) / 1000)),
  });
  fact('liveReads', { duringRecording: reads.filter((r) => r.card === liveId).length });

  // The dashboard after the run, at four widths, scrolled to the live collection.
  for (const size of ['XS', 'M', 'L', 'XL'] as Size[]) {
    await frame(page, size);
    await screen.reveal(LIVE);
    await expect(feed.items.first()).toBeVisible();
    await shot(page, size === 'XL' ? 'live-xl' : `live-${size.toLowerCase()}`);
  }
  await other.close();
});
