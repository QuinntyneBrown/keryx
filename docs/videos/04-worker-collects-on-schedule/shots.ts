import { expect, test, type Locator, type Page } from '@playwright/test';
import { RunsPage } from '../../../frontend/e2e/page-objects/admin/runs.page';
import { SettingsPage } from '../../../frontend/e2e/page-objects/admin/settings.page';
import { SourcesPage } from '../../../frontend/e2e/page-objects/admin/sources.page';
import { addSource, adminCall, adminGet, detail, detailAll, fact, followStageClock, frame, runFinished, shot, signIn, stage } from '../../../tools/video-record/shots';

// Journey 4 · Worker collects on schedule. Everything here is the real admin app, API and worker
// on a recording stage. Nobody presses "Run now": the worker's own schedule starts the run. To
// reach the next slot without waiting hours, the stage's clock (which the API, the worker and the
// stand-in sites share) is moved forward to 30 seconds before it, and the worker is restarted so
// its sleep is computed on the new time. Nothing else is changed.
const SITES = [
  'redeemedrun.example', 'templefit.example', 'covenantcycling.example', 'shepherdstable.example', 'faithfitnessweekly.example', 'tcsn.example',
  'stbrendans.example', 'harvesthoops.example', 'lakeshorewellness.example',
];

const text = async (locator: Locator) => (await locator.allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
interface Schedule { next_run_at: string; interval_hours: number; time_zone: string; failing_sources: number }
interface RunsList { items: { id: string; trigger: string; outcome: string; started_at: string }[] }

async function stepFacts(runs: RunsPage) {
  const names = await runs.stepNames.evaluateAll((els) => els.map((el) => {
    const copy = el.cloneNode(true) as HTMLElement;
    copy.querySelectorAll('.visually-hidden').forEach((hidden) => hidden.remove());
    return (copy.textContent ?? '').replace(/\s+/g, ' ').trim();
  }));
  const words = await text(runs.stepWords);
  const times = await text(runs.stepTimes);
  const summaries = await text(runs.stepDetails);
  return names.map((name, i) => ({ name, word: words[i], time: times[i], summary: summaries[i] }));
}

async function newTab(page: Page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
}

test('journey 4: the worker collects on schedule', async ({ page, browser }) => {
  const runs = new RunsPage(page);
  const settings = new SettingsPage(page);

  await frame(page, 'XL');
  await signIn(page, 'staff', '/runs');
  await expect(runs.heading).toHaveText('Runs');
  await expect(runs.pageState).toBeVisible();
  await expect(runs.description).toContainText('next at');
  await shot(page, 'runs-empty');
  await detailAll([runs.heading, runs.description], 'header-before', 12);
  fact('header', (await runs.description.innerText()).trim());
  fact('empty', { title: (await runs.pageStateTitle.innerText()).trim(), text: (await runs.pageStateText.innerText()).trim() });
  const schedule = await adminGet<Schedule>(page, '/admin/v1/overview/schedule');
  fact('schedule', schedule);
  fact('realNow', new Date().toISOString());

  // Where the interval comes from: Settings, one of five.
  await settings.open();
  await expect(settings.runEveryOptions).toHaveCount(5);
  await expect(settings.scheduleLine).toBeVisible();
  await detail(settings.runEvery, 'run-every', 12);
  fact('runEvery', { options: await text(settings.runEveryOptions), pressed: await text(settings.pressedOptions), line: (await settings.scheduleLine.innerText()).trim() });

  // The sources the run will fetch, added off camera: the six that answer and the three in trouble.
  const before = (await stage.hits()).length;
  for (const host of SITES) await addSource(page, host);
  const unsafe = await adminCall<{ code?: string; status?: number; title?: string }>(page, 'POST', '/admin/v1/sources', { kind: 'rss', address: 'https://intranet.example/feed', organization_name: 'Intranet', region: 'toronto' });
  fact('unsafeAdd', { status: unsafe.status, code: unsafe.body?.code ?? null });
  fact('hitsWhileAdding', (await stage.hits()).length - before);
  const sources = new SourcesPage(page);
  await sources.open();
  await expect(sources.rows).toHaveCount(10);
  await shot(page, 'sources');
  const [[lastSlot, activeRun]] = await stage.sql(`select "LastScheduledSlotAt"::text, coalesce("ActiveRunId", '') from "RunLeases"`);
  fact('leaseBefore', { lastScheduledSlotAt: lastSlot, activeRun });
  const runsBefore = await adminGet<RunsList>(page, '/admin/v1/runs?page=1&page_size=5');
  fact('runsBefore', runsBefore.items.length);

  // The clock, moved to 30 seconds before the next slot; the worker restarted on the new time.
  const slot = new Date(schedule.next_run_at);
  const moved = await stage.clock({ now: new Date(slot.getTime() - 30_000).toISOString() });
  fact('clock', { now: moved.now, offsetSeconds: Math.round(moved.offsetSeconds) });
  await stage.process('worker', 'restart');
  // The stage hook re-reads its clock file at most every 250 ms (a real timer of the stage, not the
  // product): wait it out, or a sign-in in that window is stamped with the old time and expires.
  await page.waitForTimeout(500);
  await page.close();

  // A new window whose clock agrees with the stage's.
  const context = await browser.newContext({ baseURL: stage.web, viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, locale: 'en-CA', timezoneId: 'America/Toronto', colorScheme: 'light', reducedMotion: 'reduce' });
  const later = await context.newPage();
  await newTab(later);
  await followStageClock(later);
  await signIn(later, 'staff', '/runs');
  const watch = new RunsPage(later);
  await expect(watch.heading).toHaveText('Runs');
  await expect(watch.description).toContainText('next at');
  await shot(later, 'runs-waiting');
  await detailAll([watch.heading, watch.description], 'header-waiting', 12);
  fact('headerWaiting', (await watch.description.innerText()).trim());
  const hitsAtSlot = (await stage.hits()).length;
  fact('hitsBeforeSlot', hitsAtSlot - before);

  // The slot arrives: the worker's schedule starts a run on its own.
  let scheduled: RunsList['items'][number] | undefined;
  await expect.poll(async () => {
    const list = await adminGet<RunsList>(later, '/admin/v1/runs?page=1&page_size=5');
    if (!list.items) throw new Error(`The runs list answered ${JSON.stringify(list)}`);
    scheduled = list.items.find((run) => run.trigger === 'schedule');
    return scheduled?.trigger;
  }, { timeout: 120_000, intervals: [500] }).toBe('schedule');
  fact('started', { id: scheduled!.id, trigger: scheduled!.trigger, started_at: scheduled!.started_at, slot: schedule.next_run_at });

  // The screen follows it while it runs.
  await expect(watch.runs).toHaveCount(1, { timeout: 30_000 });
  const spinning = await watch.runSpinners.first().waitFor({ state: 'visible', timeout: 6_000 }).then(() => true, () => false);
  fact('sawRunning', spinning);
  if (spinning) {
    await shot(later, 'runs-running');
    await detail(watch.runs.first(), 'row-running', 10);
    fact('runningRow', { title: await text(watch.runTitles), meta: await text(watch.runMetas), words: await text(watch.runWords) });
  }
  const finished = await runFinished(later, scheduled!.id);
  fact('run', finished);

  await watch.open(`?run=${scheduled!.id}`);
  await expect(watch.detailMeta).toContainText(scheduled!.id);
  await expect(watch.steps).toHaveCount(6);
  await expect(watch.runSpinners).toHaveCount(0);
  await expect(watch.description).toContainText('next at');
  await shot(later, 'runs-done');
  await detail(watch.runs.first(), 'row-done', 10);
  await detailAll([watch.heading, watch.description], 'header-after', 12);
  fact('headerAfter', (await watch.description.innerText()).trim());
  fact('list', { titles: await text(watch.runTitles), metas: await text(watch.runMetas), words: await text(watch.runWords) });
  fact('detail', {
    heading: (await watch.detailHeading.innerText()).trim(),
    badge: (await watch.detailBadge.innerText()).trim(),
    meta: (await watch.detailMeta.innerText()).replace(/\s+/g, ' ').trim(),
  });
  const labels = await text(watch.tileLabels);
  const values = await text(watch.tileValues);
  fact('tiles', labels.map((label, i) => ({ label, value: values[i] })));
  await detail(watch.detail.locator('.card').first(), 'card', 10);
  fact('steps', await stepFacts(watch));
  fact('stepStates', await watch.stepStates());
  await detail(watch.detail.locator('section[aria-labelledby="pipeline-title"]'), 'pipeline', 10);
  const issues = watch.detail.locator('section[aria-labelledby="issues-title"]');
  await issues.scrollIntoViewIfNeeded();
  await shot(later, 'runs-issues');
  await detail(issues, 'issues', 10);
  fact('issues', { titles: await text(watch.issueTitles), details: await text(watch.issueDetails) });

  // What the sites received during the run: robots.txt first, one request at a time per host.
  const hits = (await stage.hits()).slice(hitsAtSlot);
  const byHost: Record<string, { at: string; path: string; status: number }[]> = {};
  for (const hit of hits) (byHost[hit.host] ??= []).push({ at: hit.at, path: hit.path, status: hit.status });
  const gaps = Object.fromEntries(Object.entries(byHost).map(([host, list]) => [host, list.slice(1).map((hit, i) => (Date.parse(hit.at) - Date.parse(list[i].at)) / 1000)]));
  fact('requests', Object.fromEntries(Object.entries(byHost).map(([host, list]) => [host, list.map((hit, i) => ({ path: hit.path, status: hit.status, gap: i ? gaps[host][i - 1] : null }))])));
  fact('requestCount', hits.length);
  fact('firstRequest', hits[0]?.at ?? null);
  fact('lastRequest', hits.at(-1)?.at ?? null);
  fact('minGapSeconds', Math.min(...Object.values(gaps).flat()));
  fact('robotsFirst', Object.values(byHost).every((list) => list[0]?.path === '/robots.txt'));
  fact('userAgents', [...new Set(hits.map((hit) => hit.userAgent))]);
  fact('hostsAsked', Object.keys(byHost));
  const all = await stage.hits();
  fact('requestsToIntranet', all.filter((hit) => hit.host === 'intranet.example').length);
  fact('lakeshoreFeedRequests', all.filter((hit) => hit.host === 'lakeshorewellness.example' && hit.path !== '/robots.txt').length);

  await context.close();
});
