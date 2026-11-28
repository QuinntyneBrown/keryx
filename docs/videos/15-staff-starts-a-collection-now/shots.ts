import { expect, test, type Locator, type Page } from '@playwright/test';
import { OverviewPage } from '../../../frontend/e2e/page-objects/admin/overview.page';
import { RunsPage } from '../../../frontend/e2e/page-objects/admin/runs.page';
import { ShellPage } from '../../../frontend/e2e/page-objects/admin/shell.page';
import { addSource, adminGet, detail, detailAll, fact, frame, shot, signIn, stage, type Size } from '../../../tools/video-record/shots';

// Journey 15 · Staff starts a collection now. Everything here is the real admin app on a recording
// stage: "Run now" is the app's own POST to the API, the run is the real worker's, fetching the
// stand-in sites of tools/video-record/stage/world.mjs, and the screen follows it with its own
// 3-second reads. Shepherd's Table Kitchen is set never to answer its feed, so its fetch lasts the
// product's own time-out (30 s an attempt, three attempts) and the run stays running long enough
// to be watched; it then shows a real "Source timed out" issue.
const SITES = ['redeemedrun.example', 'templefit.example', 'covenantcycling.example', 'shepherdstable.example', 'faithfitnessweekly.example', 'tcsn.example', 'stbrendans.example', 'harvesthoops.example', 'lakeshorewellness.example'];
const SLOW = 'shepherdstable.example';

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const text = async (locator: Locator) => (await locator.allInnerTexts()).map(clean);
const search = (page: Page) => new URL(page.url()).search;

/** The stages as the timeline shows them: name, word, time and line. */
async function steps(runs: RunsPage) {
  const names = await runs.stepNames.evaluateAll((els) => els.map((el) => {
    const copy = el.cloneNode(true) as HTMLElement;
    copy.querySelectorAll('.visually-hidden').forEach((hidden) => hidden.remove());
    return (copy.textContent ?? '').replace(/\s+/g, ' ').trim();
  }));
  const words = await text(runs.stepWords);
  const times = await text(runs.stepTimes);
  const lines = await text(runs.stepDetails);
  const states = await runs.stepStates();
  return names.map((name, i) => ({ name, word: words[i], state: states[i], time: times[i], line: lines[i] }));
}

/** The fetch stage's line: "3 of 9 sources checked" while it runs. */
const fetchLine = async (runs: RunsPage) => ((await runs.stepDetails.count()) ? clean(await runs.stepDetails.first().innerText()) : '');

test('journey 15: staff starts a collection now', async ({ page }) => {
  const overview = new OverviewPage(page);
  const runs = new RunsPage(page);
  const shell = new ShellPage(page);

  await frame(page, 'XL');
  await signIn(page, 'staff', '/');

  // Off camera: the nine stand-in sites as sources, and one of them stops answering.
  for (const host of SITES) await addSource(page, host);
  await stage.site(SLOW, { mode: 'slow' });
  const settings = await adminGet<Record<string, unknown>>(page, '/admin/v1/settings');
  fact('timeoutSeconds', settings['timeout_seconds'] ?? null);

  // A second window, open on Runs before anything starts: it does not know a run will begin.
  const other = await page.context().newPage();
  await other.setViewportSize({ width: 1440, height: 900 });
  await other.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  const second = new RunsPage(other);
  await second.open();
  await expect(second.pageState).toBeVisible();
  await expect(second.runNow).toHaveText('Run now');

  // Overview before: sources, no run yet.
  await overview.open();
  await expect(overview.runNow).toHaveText('Run now');
  await expect(overview.runNow).toBeEnabled();
  // With sources and no run yet, Overview has no status card: only its two lists.
  await expect(overview.attentionHeading).toBeVisible();
  await expect(overview.latestHeading).toBeVisible();
  await shot(page, 'overview-before');
  fact('before', {
    button: clean(await overview.runNow.innerText()),
    eyebrow: (await overview.eyebrow.count()) ? clean(await overview.eyebrow.innerText()) : null,
    headline: (await overview.headline.count()) ? clean(await overview.headline.innerText()) : null,
    meta: (await overview.meta.count()) ? clean(await overview.meta.innerText()) : null,
    badges: await shell.runsBadge.count(),
  });

  // Every detail read of a run, with when it was sent: the screen's own follow-up.
  const reads: { at: number; url: string }[] = [];
  page.on('request', (request) => {
    if (request.method() === 'GET' && /\/admin\/v1\/runs\/run_[^/?]+$/.test(new URL(request.url()).pathname)) reads.push({ at: Date.now(), url: new URL(request.url()).pathname });
  });

  // Run now, pressed.
  const answered = page.waitForResponse((response) => response.request().method() === 'POST' && new URL(response.url()).pathname === '/admin/v1/runs');
  const pressedAt = Date.now();
  await overview.runNow.click();
  const response = await answered;
  const started = (await response.json()) as { id: string; sources_total: number; estimated_duration_ms: number | null };
  fact('post', { request: 'POST /admin/v1/runs', status: response.status(), body: started });
  await expect(overview.toastTitle).toHaveText('Collection started');
  await expect(overview.eyebrow).toHaveText('Current run');
  await expect(overview.runNow).toHaveText('Collecting…');
  await shot(page, 'overview-started');
  await detail(overview.toast, 'toast-started', 12);
  await detail(overview.runNow, 'button-collecting', 12);
  await detail(overview.statusCard, 'card-running', 12);
  fact('started', {
    toast: { title: clean(await overview.toastTitle.innerText()), text: clean(await overview.toastText.innerText()) },
    button: clean(await overview.runNow.innerText()),
    disabled: await overview.runNow.isDisabled(),
    busy: await overview.runNow.getAttribute('aria-busy'),
    eyebrow: clean(await overview.eyebrow.innerText()),
    headline: clean(await overview.headline.innerText()),
    meta: clean(await overview.meta.innerText()),
    allClear: (await overview.allClear.count()) ? clean(await overview.allClear.innerText()) : null,
  });
  await detail(overview.attention, 'attention-first', 12);
  fact('runningNow', await adminGet(page, `/admin/v1/runs/${started.id}`));

  // A third window keeps Overview open through the run, to see whether its card follows it.
  const watch = await page.context().newPage();
  await watch.setViewportSize({ width: 1440, height: 900 });
  await watch.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  const watching = new OverviewPage(watch);
  const watchReads: number[] = [];
  watch.on('request', (request) => {
    if (request.method() === 'GET' && new URL(request.url()).pathname === `/admin/v1/runs/${started.id}`) watchReads.push(Date.now());
  });
  await watching.open();
  await expect(watching.eyebrow).toHaveText('Current run');
  fact('watchFirst', clean(await watching.meta.innerText()));
  // While the run is read, every line the Overview card draws, each with a close-up: does it advance?
  const timeline: { at: number; meta: string; values: string[]; progress: number | null; shot: string }[] = [];
  let watchingOn = true;
  const watchLoop = (async () => {
    while (watchingOn) {
      const meta = await watching.meta.innerText().then(clean, () => '');
      if (meta && meta !== timeline.at(-1)?.meta && timeline.length < 8) {
        const name = `card-watch-${timeline.length + 1}`;
        await detail(watching.statusCard, name, 12);
        timeline.push({ at: Date.now(), meta, values: await text(watching.statValues), progress: await watching.progressShare().catch(() => null), shot: name });
      }
      await watch.waitForTimeout(200); // the card changes only on the screen's own 3-second reads
    }
  })();

  // Runs: the run first in the list, chosen, followed live.
  await runs.navLink.click();
  await expect(runs.current).toHaveCount(1);
  await expect(runs.detailMeta).toContainText(started.id);
  await expect(runs.detailBadge).toHaveText('Running');
  await expect(runs.steps.first()).toBeVisible({ timeout: 30_000 });
  const early = await fetchLine(runs);
  await shot(page, 'runs-running-early');
  fact('early', { line: early, header: clean(await runs.description.innerText()), meta: clean(await runs.detailMeta.innerText()), steps: await steps(runs), list: { titles: await text(runs.runTitles), metas: await text(runs.runMetas) } });

  // The screen reads the run again every 3 seconds; wait until the line it draws changes.
  await expect.poll(() => fetchLine(runs), { timeout: 60_000, intervals: [250] }).not.toBe(early);
  const mid = await fetchLine(runs);
  await shot(page, 'runs-running-mid');
  await detail(runs.detail.locator('section[aria-labelledby="pipeline-title"]'), 'pipeline-mid', 10);
  await detail(runs.runs.first(), 'row-mid', 8);
  await detailAll([runs.detailHeading, runs.tiles.last()], 'card-mid', 10);
  fact('mid', { line: mid, steps: await steps(runs), tiles: await text(runs.tileValues), row: clean(await runs.runMetas.first().innerText()) });

  // Every source but the one that does not answer is checked; that one waits out its time-out.
  await expect.poll(() => fetchLine(runs), { timeout: 60_000, intervals: [250] }).toMatch(/^8 of 9 /);
  await shot(page, 'runs-running-late');
  await detail(runs.detail.locator('section[aria-labelledby="pipeline-title"]'), 'pipeline-late', 10);
  await detailAll([runs.detailHeading, runs.tiles.last()], 'card-late', 10);
  await detail(runs.runs.first(), 'row-running', 8);
  fact('late', {
    line: await fetchLine(runs),
    steps: await steps(runs),
    tiles: await text(runs.tileValues),
    labels: await text(runs.tileLabels),
    meta: clean(await runs.detailMeta.innerText()),
    row: { title: clean(await runs.runTitles.first().innerText()), meta: clean(await runs.runMetas.first().innerText()), word: clean(await runs.runWords.first().innerText()) },
    header: clean(await runs.description.innerText()),
    button: clean(await runs.runNow.innerText()),
  });
  fact('serverLate', await adminGet(page, `/admin/v1/runs/${started.id}`));

  // The Overview window follows the same reads: wait until its card says 8 of 9 too.
  await expect(watching.meta).toContainText('8 of 9', { timeout: 20_000 });
  await shot(watch, 'overview-during');
  await detail(watching.statusCard, 'card-during', 12);
  fact('watchLater', { meta: clean(await watching.meta.innerText()), values: await text(watching.statValues), progress: await watching.progressShare().catch(() => null), reads: watchReads.length });
  watchingOn = false;
  await watchLoop;
  fact('watchTimeline', timeline.map(({ at, ...rest }) => ({ ...rest, afterPressMs: at - pressedAt })));
  await watch.close();

  // The other window presses Run now while the run is in progress: the API refuses, and that
  // window shows the run already running, with no error.
  await other.bringToFront();
  const refusedAnswer = other.waitForResponse((r) => r.request().method() === 'POST' && new URL(r.url()).pathname === '/admin/v1/runs');
  await second.runNow.click();
  const refused = await refusedAnswer;
  fact('conflict', { request: 'POST /admin/v1/runs', status: refused.status(), body: await refused.json() });
  await expect.poll(() => search(other)).toBe(`?run=${started.id}`);
  await expect(second.detailBadge).toHaveText('Running');
  await expect(second.runNow).toHaveText('Collecting…');
  await shot(other, 'second-window');
  fact('secondWindow', {
    search: search(other),
    badge: clean(await second.detailBadge.innerText()),
    button: clean(await second.runNow.innerText()),
    toasts: await second.toast.count(),
    header: clean(await second.description.innerText()),
  });
  await other.close();
  await page.bringToFront();

  // Runs at four widths, while the run is still in progress.
  const widths: Record<string, string> = {};
  for (const size of ['XS', 'M', 'L'] as Size[]) {
    await frame(page, size);
    // Below 1024 px the list and a run are two views: the run's address opens it.
    await runs.open(`?run=${started.id}`);
    await expect(runs.detailBadge).toHaveText('Running');
    await expect(runs.steps).toHaveCount(6);
    await shot(page, `runs-running-${size.toLowerCase()}`);
    widths[size] = await fetchLine(runs);
  }
  await frame(page, 'XL');
  await runs.open(`?run=${started.id}`);
  await expect(runs.detailBadge).toHaveText('Running');
  await expect(runs.steps).toHaveCount(6);
  await shot(page, 'runs-running-xl');
  widths['XL'] = await fetchLine(runs);
  fact('widths', widths);

  // The "running for" line moves with the screen's own 30-second clock: wait for it, if the run lasts.
  const ticked = await expect.poll(async () => clean(await runs.detailMeta.innerText()), { timeout: 45_000, intervals: [500] }).not.toContain('0m 00s').then(() => true, () => false);
  if (ticked && (await runs.detailBadge.innerText()).includes('Running')) {
    await shot(page, 'runs-running-ticked');
    await detailAll([runs.detailHeading, runs.tiles.last()], 'card-ticked', 10);
    fact('ticked', { meta: clean(await runs.detailMeta.innerText()), line: await fetchLine(runs), times: await text(runs.stepTimes), row: clean(await runs.runMetas.first().innerText()) });
  } else fact('ticked', null);

  // The run ends: the screen's next read finds it finished.
  await expect(runs.detailBadge).not.toHaveText('Running', { timeout: 180_000 });
  const endedAt = Date.now();
  await expect(runs.toast).toBeVisible();
  await expect(runs.steps).toHaveCount(6);
  await shot(page, 'runs-finished');
  await detail(runs.toast, 'toast-finished', 12);
  await detail(runs.detail.locator('section[aria-labelledby="pipeline-title"]'), 'pipeline-finished', 10);
  await detailAll([runs.detailHeading, runs.tiles.last()], 'card-finished', 10);
  fact('ended', {
    toast: { title: clean(await runs.toastTitle.innerText()), text: clean(await runs.toastText.innerText()), action: (await runs.toastAction.count()) ? clean(await runs.toastAction.innerText()) : null },
    badge: clean(await runs.detailBadge.innerText()),
    meta: clean(await runs.detailMeta.innerText()),
    tiles: await text(runs.tileValues),
    labels: await text(runs.tileLabels),
    steps: await steps(runs),
    button: clean(await runs.runNow.innerText()),
    header: clean(await runs.description.innerText()),
    row: { title: clean(await runs.runTitles.first().innerText()), meta: clean(await runs.runMetas.first().innerText()), word: clean(await runs.runWords.first().innerText()), flag: (await runs.runFlags.count()) ? clean(await runs.runFlags.first().innerText()) : null },
  });
  // The shell reads the schedule again when a collection ends: the Runs link counts the failing sources.
  await expect(shell.runsBadge).toBeVisible({ timeout: 10_000 });
  await detail(shell.runsLink, 'nav-badge', 10);
  fact('badge', { count: clean(await shell.runsBadgeCount.innerText()), name: clean((await shell.runsLink.getAttribute('aria-label')) ?? (await shell.runsLink.innerText())) });

  // The run's address again, without the notification over its issues.
  await runs.open(`?run=${started.id}`);
  await expect(runs.detailBadge).toHaveText('Completed with issues');
  await expect(runs.issues).toHaveCount(5);
  const issues = runs.detail.locator('section[aria-labelledby="issues-title"]');
  await issues.scrollIntoViewIfNeeded();
  await shot(page, 'runs-issues');
  await detail(issues, 'issues', 10);
  const slowIssue = runs.issues.filter({ hasText: "Shepherd's Table Kitchen" });
  await detail(slowIssue, 'issue-timeout', 10);
  fact('issues', { titles: await text(runs.issueTitles), subjects: await text(runs.issueSubjects), details: await text(runs.issueDetails) });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }));

  // The detail reads the screen sent while the run was in progress, and how far apart.
  const during = reads.filter((read) => read.at >= pressedAt && read.at <= endedAt && read.url.endsWith(started.id));
  const gaps = during.slice(1).map((read, i) => read.at - during[i].at);
  fact('reads', { count: during.length, minGapMs: gaps.length ? Math.min(...gaps) : null, medianGapMs: gaps.length ? [...gaps].sort((a, b) => a - b)[Math.floor(gaps.length / 2)] : null });

  const finished = await adminGet<Record<string, unknown>>(page, `/admin/v1/runs/${started.id}`);
  fact('finished', finished);
  const slowHits = (await stage.hits()).filter((hit) => hit.host === SLOW).map((hit) => ({ at: hit.at, path: hit.path, status: hit.status }));
  fact('slowHits', slowHits);

  // Overview: the last-run card names the run that finished.
  await overview.navLink.click();
  await expect(overview.eyebrow).toHaveText('Last run');
  await expect(overview.runNow).toHaveText('Run now');
  await shot(page, 'overview-after');
  await detail(overview.statusCard, 'card-last', 12);
  fact('after', {
    eyebrow: clean(await overview.eyebrow.innerText()),
    headline: clean(await overview.headline.innerText()),
    meta: clean(await overview.meta.innerText()),
    labels: await text(overview.statLabels),
    values: await text(overview.statValues),
    subs: await text(overview.statSubs),
    button: clean(await overview.runNow.innerText()),
    badge: (await shell.runsBadge.count()) ? clean(await shell.runsBadgeCount.innerText()) : null,
    allClear: (await overview.allClear.count()) ? clean(await overview.allClear.innerText()) : null,
    openCount: (await overview.openCount.count()) ? clean(await overview.openCount.innerText()) : null,
  });
  const list = await adminGet<{ items: Record<string, unknown>[]; total: number }>(page, '/admin/v1/runs?page=1&page_size=5');
  fact('list', { total: list.total, items: list.items.map(({ id, trigger, outcome, started_at, finished_at, duration_ms }) => ({ id, trigger, outcome, started_at, finished_at, duration_ms })) });
});
