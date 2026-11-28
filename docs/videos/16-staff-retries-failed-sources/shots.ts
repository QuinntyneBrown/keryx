import { expect, test, type Locator } from '@playwright/test';
import { RunsPage } from '../../../frontend/e2e/page-objects/admin/runs.page';
import { ShellPage } from '../../../frontend/e2e/page-objects/admin/shell.page';
import { addSource, adminCall, adminGet, collect, detail, fact, frame, runFinished, shot, signIn, stage, type Size } from '../../../tools/video-record/shots';

// Journey 16 · Staff retries failed sources. Everything here is the real admin app on a recording
// stage: collection runs the worker really executes against the stand-in sites
// (tools/video-record/stage/world.mjs), stored in the stage's database and served by the API.
// The first run and the sources are set up off camera; the retry is pressed on the Runs screen.
const HOSTS = ['redeemedrun.example', 'templefit.example', 'covenantcycling.example', 'shepherdstable.example', 'faithfitnessweekly.example', 'tcsn.example', 'stbrendans.example', 'harvesthoops.example', 'lakeshorewellness.example'];
const TROUBLED = ['stbrendans.example', 'harvesthoops.example', 'lakeshorewellness.example'];

const text = async (locator: Locator) => (await locator.allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
type Issue = { subject_name: string | null; kind: string; severity: string; consecutive_runs: number; state: string; detail: string };
type Run = { id: string; trigger: string; outcome: string; added: number; sources_ok: number; sources_failed: number; sources_checked: number; sources_total: number; finished_at: string; issues: Issue[]; stages: { stage: string; status: string; counts: Record<string, number> }[] };
const brief = (run: Run) => ({
  id: run.id, trigger: run.trigger, outcome: run.outcome, added: run.added, sources_ok: run.sources_ok, sources_failed: run.sources_failed,
  sources_checked: run.sources_checked, sources_total: run.sources_total, finished_at: run.finished_at,
  fetch: run.stages.find((s) => s.stage === 'fetch'),
  issues: run.issues.map((i) => ({ subject: i.subject_name, kind: i.kind, severity: i.severity, consecutive_runs: i.consecutive_runs, state: i.state })),
});

test('journey 16: staff retries failed sources', async ({ page }) => {
  const runs = new RunsPage(page);
  const shell = new ShellPage(page);
  // The Runs link's failing-sources badge (L2-042 AC3): its digit, and the words read with the link.
  const badge = async () => ((await shell.runsBadge.count()) ? { count: (await shell.runsBadgeCount.innerText()).trim(), text: (await shell.runsBadge.innerText()).replace(/\s+/g, ' ').trim() } : null);
  const issues = runs.detail.locator('section[aria-labelledby="issues-title"]');
  const card = runs.detail.locator('.card').first();
  const fetchStep = runs.steps.first();
  const readDetail = async () => ({
    badge: (await runs.detailBadge.innerText()).trim(),
    meta: (await runs.detailMeta.innerText()).replace(/\s+/g, ' ').trim(),
    values: await text(runs.tileValues),
    retry: (await runs.retry.count()) ? (await runs.retry.innerText()).trim() : null,
    fetch: { word: (await runs.stepWords.first().innerText()).trim(), time: (await runs.stepTimes.first().innerText()).trim(), detail: (await runs.stepDetails.first().innerText()).replace(/\s+/g, ' ').trim() },
    publish: (await runs.stepDetails.last().innerText()).replace(/\s+/g, ' ').trim(),
    nav: await badge(),
    steps: await runs.stepStates(),
    issues: await text(runs.issueTitles),
    details: await text(runs.issueDetails),
    streaks: await runs.issueStreaks(),
  });

  await frame(page, 'XL');
  await signIn(page, 'staff', '/runs');
  await expect(runs.heading).toHaveText('Runs');

  // Off camera: the nine sources and a first collection, in which three sites fail.
  const ids: Record<string, string> = {};
  for (const host of HOSTS) ids[host] = await addSource(page, host);
  const first = await collect(page);
  const hitsFirst = await stage.hits();
  fact('firstHits', hitsFirst.filter((h) => TROUBLED.includes(h.host)).map(({ host, path, status }) => ({ host, path, status })));

  // The run's detail, as staff find it: three sources failed, the fetch stage warns.
  await runs.open(`?run=${first.id}`);
  await expect(runs.detailMeta).toContainText(first.id);
  await expect(runs.steps).toHaveCount(6);
  await expect(runs.retry).toBeVisible();
  fact('labels', await text(runs.tileLabels));
  fact('before', await readDetail());
  fact('servedBefore', brief(await adminGet<Run>(page, `/admin/v1/runs/${first.id}`)));
  await shot(page, 'failed');
  await detail(card, 'card-before', 10);
  await detail(runs.retry, 'retry-button', 14);
  await detail(fetchStep, 'fetch-before', 10);
  await expect(shell.runsBadgeCount).toHaveText('3');
  await detail(shell.runsLink, 'nav-before', 10);
  await issues.scrollIntoViewIfNeeded();
  await shot(page, 'failed-issues');
  await detail(issues, 'issues-before', 10);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }));

  // The world changes: two of the sites are back. Lakeshore still asks Keryx to stay out.
  await stage.site('stbrendans.example', { mode: 'ok' });
  await stage.site('harvesthoops.example', { mode: 'ok' });
  const runsBefore = await adminGet<{ total?: number; items: unknown[] }>(page, '/admin/v1/runs?worker=collection&page_size=50');
  const mark = (await stage.hits()).length;

  // Retry failed sources, pressed on the screen.
  const answer = page.waitForResponse((r) => r.request().method() === 'POST' && /\/admin\/v1\/runs\/[^/]+\/retry$/.test(new URL(r.url()).pathname));
  await runs.retry.click();
  const response = await answer;
  const retried = await response.json();
  fact('retryRequest', { method: 'POST', path: new URL(response.url()).pathname, status: response.status(), body: retried });
  const started = runs.toast.filter({ hasText: 'Retrying' });
  await expect(started).toBeVisible();
  await shot(page, 'retrying');
  await detail(started, 'toast-started', 12);
  fact('started', { title: (await started.locator('.toast__title').innerText()).trim(), text: (await started.locator('.toast__text').innerText()).trim() });
  // A retry in progress keeps its starting counts until it merges (Run.cs, f1f79d6).
  fact('during', { badge: (await runs.detailBadge.innerText()).trim(), values: await text(runs.tileValues), nav: await badge() });

  const after = await runFinished(page, retried.id);
  // The app learns of the end on its own 3 s poll of the run in progress (collection-watcher.ts).
  const ended = runs.toast.filter({ hasText: 'recovered' });
  await expect(ended).toBeVisible({ timeout: 20_000 });
  await expect(runs.tileValues.nth(3)).toHaveText('1');
  // The badge is read again when the collection ends (schedule-store.ts).
  await expect(shell.runsBadgeCount).toHaveText('1');
  await shot(page, 'retried');
  await detail(ended, 'toast-ended', 12);
  fact('ended', {
    title: (await ended.locator('.toast__title').innerText()).trim(),
    text: (await ended.locator('.toast__text').innerText()).trim(),
    action: (await ended.locator('.toast__action').count()) ? (await ended.locator('.toast__action').innerText()).trim() : null,
  });
  // Dismissed, so the close-ups below show the run itself.
  await ended.getByRole('button', { name: 'Dismiss' }).click();
  // Any other toast leaves on the app's own 8 s timer (notifier-store.ts).
  await expect(runs.toast).toHaveCount(0, { timeout: 10_000 });
  fact('after', await readDetail());
  fact('servedAfter', brief(after as unknown as Run));
  const runsAfter = await adminGet<{ total?: number; items: unknown[] }>(page, '/admin/v1/runs?worker=collection&page_size=50');
  fact('runCount', { before: runsBefore.total ?? runsBefore.items.length, after: runsAfter.total ?? runsAfter.items.length });
  await detail(card, 'card-after', 10);
  await detail(fetchStep, 'fetch-after', 10);
  await detail(shell.runsLink, 'nav-after', 10);
  await issues.scrollIntoViewIfNeeded();
  await detail(issues, 'issues-after', 10);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }));

  // What the sites received after the mark: the failed sources only.
  const since = (await stage.hits()).slice(mark).map(({ host, path, status }) => ({ host, path, status }));
  fact('retryHits', since);
  fact('healthyAsked', since.filter((h) => !TROUBLED.includes(h.host)).length);
  fact('lakeshoreAsked', since.filter((h) => h.host === 'lakeshorewellness.example').length);
  const open = await adminGet<{ items: Issue[] }>(page, '/admin/v1/issues?page_size=50');
  fact('openIssues', open.items.map((i) => ({ subject: i.subject_name, kind: i.kind, consecutive_runs: i.consecutive_runs, state: i.state })));

  // The run's detail at four widths, its retry done.
  for (const size of ['XS', 'M', 'L', 'XL'] as Size[]) {
    await frame(page, size);
    await runs.open(`?run=${first.id}`);
    await expect(runs.detailMeta).toContainText(first.id);
    await expect(runs.steps).toHaveCount(6);
    await shot(page, `runs-${size.toLowerCase()}`);
    fact(`sideways-${size.toLowerCase()}`, await runs.scrollsSideways());
  }

  // A run with nothing to retry: Lakeshore removed off camera, and a collection where every source answers.
  const removed = await adminCall(page, 'DELETE', `/admin/v1/sources/${ids['lakeshorewellness.example']}`);
  fact('removed', removed.status);
  const clean = await collect(page);
  fact('servedClean', brief(await adminGet<Run>(page, `/admin/v1/runs/${clean.id}`)));
  await runs.open(`?run=${clean.id}`);
  await expect(runs.detailMeta).toContainText(clean.id);
  await expect(runs.steps).toHaveCount(6);
  await expect(runs.retry).toHaveCount(0);
  fact('clean', await readDetail());
  await shot(page, 'clean');
  await detail(card, 'card-clean', 10);
  await detail(runs.steps.last(), 'publish-clean', 10);
  const quiet = (await stage.hits()).length;
  const refused = await adminCall(page, 'POST', `/admin/v1/runs/${clean.id}/retry`);
  fact('nothing', { method: 'POST', path: `/admin/v1/runs/${clean.id}/retry`, status: refused.status, body: refused.body });
  fact('nothingAsked', (await stage.hits()).length - quiet);
  fact('cleanAfter', (await adminGet<Run>(page, `/admin/v1/runs/${clean.id}`)).outcome);
});
