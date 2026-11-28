import { expect, test, type Locator, type Page } from '@playwright/test';
import { RunsPage } from '../../../frontend/e2e/page-objects/admin/runs.page';
import { ShellPage } from '../../../frontend/e2e/page-objects/admin/shell.page';
import { addSource, adminCall, adminGet, collect, detail, detailAll, fact, frame, runFinished, shot, signIn, stage, type RunView, type Size } from '../../../tools/video-record/shots';

// Journey 14 · Staff reviews run history. Everything here is the real admin app on a recording
// stage: four collection runs the worker really executed against the stand-in sites
// (tools/video-record/stage/world.mjs), stored in the stage's database and served by the API. One
// is cut short by stopping the worker mid-run; the worker records it failed when it starts again
// (L2-019 AC5). The history is built off camera; the film is about reading it through Runs.
const HEALTHY = ['redeemedrun.example', 'templefit.example', 'covenantcycling.example', 'shepherdstable.example', 'faithfitnessweekly.example', 'tcsn.example'];
const TROUBLED = ['stbrendans.example', 'harvesthoops.example', 'lakeshorewellness.example'];

const text = async (locator: Locator) => (await locator.allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
const search = (page: Page) => new URL(page.url()).search;

test('journey 14: staff reviews run history', async ({ page }) => {
  const runs = new RunsPage(page);
  const shell = new ShellPage(page);

  await frame(page, 'XL');
  await signIn(page, 'staff', '/runs');
  await expect(runs.heading).toHaveText('Runs');
  await expect(runs.pageState).toBeVisible();
  await shot(page, 'runs-empty');
  fact('empty', { title: (await runs.pageStateTitle.innerText()).trim(), text: (await runs.pageStateText.innerText()).trim() });
  fact('badgeBefore', await shell.runsBadge.count());

  // The history, off camera: three runs the worker really executes.
  for (const host of HEALTHY) await addSource(page, host);
  const first = await collect(page);
  await stage.site('redeemedrun.example', {
    addItem: { slug: 'hill-repeats', hours: 1, title: 'Saturday hill repeats at Riverdale Park, Toronto', summary: 'A church running group adds a hill workout to its weekend fitness plan. All paces welcome.' },
  });
  const second = await collect(page);
  // A run cut short: started as "Run now" starts one, the worker stopped while it fetches, then
  // started again, when it records the run it was executing as failed (L2-019 AC5).
  const started = await adminCall<{ id: string }>(page, 'POST', '/admin/v1/runs');
  expect(started.status).toBe(202);
  await expect.poll(async () => (await adminGet<RunView>(page, `/admin/v1/runs/${started.body.id}`))['sources_checked'], { timeout: 60_000, intervals: [100] }).toBeGreaterThanOrEqual(1);
  const during = await adminGet<RunView>(page, `/admin/v1/runs/${started.body.id}`);
  fact('cutDuring', { outcome: during.outcome, sources_checked: during['sources_checked'], sources_total: during['sources_total'] });
  await stage.process('worker', 'stop');
  await stage.process('worker', 'start');
  const cut = await runFinished(page, started.body.id);
  expect(cut.outcome).toBe('failed');
  for (const host of TROUBLED) await addSource(page, host);
  const third = await collect(page);
  fact('history', [first, second, cut, third].map((run) => ({ id: run.id, outcome: run.outcome, trigger: run.trigger, added: run['added'], sources_failed: run['sources_failed'] })));

  // The list, and the newest run chosen when none is named.
  await runs.open();
  await expect(runs.runs).toHaveCount(4);
  await expect(runs.current).toHaveCount(1);
  await expect(runs.detailMeta).toContainText(third.id);
  await expect(runs.steps).toHaveCount(6);
  await expect(shell.runsBadge).toBeVisible();
  await shot(page, 'runs-all');
  await detail(shell.runsLink, 'nav', 10);
  fact('badge', { digit: (await shell.runsBadgeCount.innerText()).trim(), link: (await shell.runsLink.ariaSnapshot()).trim() });
  await detailAll([runs.filter, runs.runs.last()], 'history', 10);
  fact('list', {
    titles: await text(runs.runTitles),
    metas: await text(runs.runMetas),
    words: await text(runs.runWords),
    flags: await text(runs.runFlags),
    tones: await runs.runTones(),
    current: (await runs.current.locator('.list__title').innerText()).trim(),
    search: search(page),
  });
  fact('header', (await runs.description.innerText()).trim());

  // The newest run's detail: badge, tiles, the six stages, its issues.
  fact('detail', {
    heading: (await runs.detailHeading.innerText()).trim(),
    badge: (await runs.detailBadge.innerText()).trim(),
    meta: (await runs.detailMeta.innerText()).replace(/\s+/g, ' ').trim(),
  });
  const labels = await text(runs.tileLabels);
  const values = await text(runs.tileValues);
  fact('tiles', labels.map((label, i) => ({ label, value: values[i] })));
  await detail(runs.detail.locator('.card').first(), 'card', 10);
  const names = await runs.stepNames.evaluateAll((els) => els.map((el) => {
    const copy = el.cloneNode(true) as HTMLElement;
    copy.querySelectorAll('.visually-hidden').forEach((hidden) => hidden.remove());
    return (copy.textContent ?? '').replace(/\s+/g, ' ').trim();
  }));
  const words = await text(runs.stepWords);
  const times = await text(runs.stepTimes);
  const summaries = await text(runs.stepDetails);
  fact('steps', names.map((name, i) => ({ name, word: words[i], time: times[i], summary: summaries[i] })));
  fact('stepStates', await runs.stepStates());
  await detail(runs.detail.locator('section[aria-labelledby="pipeline-title"]'), 'pipeline', 10);

  const issues = runs.detail.locator('section[aria-labelledby="issues-title"]');
  await issues.scrollIntoViewIfNeeded();
  await shot(page, 'runs-issues');
  await detail(issues, 'issues', 10);
  fact('issues', {
    heading: (await runs.issuesHeading.innerText()).trim(),
    titles: await text(runs.issueTitles),
    words: await text(runs.issueWords),
    subjects: await text(runs.issueSubjects),
    details: await text(runs.issueDetails),
    streaks: await runs.issueStreaks(),
    tones: await runs.issueTones(),
    mutes: await runs.issueMutes().count(),
    edits: await runs.issueEdits().count(),
  });
  fact('retry', (await runs.retry.count()) ? (await runs.retry.innerText()).trim() : null);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }));

  // With problems: only the run that had one, and the choice is in the address.
  await runs.withProblems.click();
  await expect.poll(() => search(page)).toContain('problems=true');
  await expect(runs.runs).toHaveCount(2);
  await shot(page, 'runs-problems');
  await detailAll([runs.filter, runs.runs.last()], 'history-problems', 10);
  fact('problems', { search: search(page), titles: await text(runs.runTitles), metas: await text(runs.runMetas), flags: await text(runs.runFlags) });

  // All runs again, and the run cut short chosen: the address names it.
  await runs.allRuns.click();
  await expect(runs.runs).toHaveCount(4);
  await runs.runs.nth(1).click();
  await expect(runs.detailMeta).toContainText(cut.id);
  await expect.poll(() => search(page)).toBe(`?run=${cut.id}`);
  await expect(runs.runs.nth(1)).toHaveAttribute('aria-current', 'true');
  await expect(runs.steps).toHaveCount(6);
  await shot(page, 'runs-cut');
  await detail(runs.detail.locator('.card').first(), 'card-cut', 10);
  await detail(runs.detail.locator('section[aria-labelledby="pipeline-title"]'), 'pipeline-cut', 10);
  fact('cutSteps', { words: await text(runs.stepWords), times: await text(runs.stepTimes), details: await text(runs.stepDetails), states: await runs.stepStates() });
  fact('cutList', { title: (await runs.runTitles.nth(1).innerText()).trim(), meta: (await runs.runMetas.nth(1).innerText()).trim(), word: (await runs.runWords.nth(1).innerText()).trim() });
  fact('chosen', {
    path: new URL(page.url()).pathname + search(page),
    heading: (await runs.detailHeading.innerText()).trim(),
    badge: (await runs.detailBadge.innerText()).trim(),
    meta: (await runs.detailMeta.innerText()).replace(/\s+/g, ' ').trim(),
    tiles: await text(runs.tileValues),
    issues: await text(runs.issueTitles),
    noIssues: (await runs.noIssues.count()) ? (await runs.noIssues.innerText()).replace(/\s+/g, ' ').trim() : null,
  });

  // The address on its own opens that run: a fresh tab, straight to the run cut short.
  const fresh = await page.context().newPage();
  const again = new RunsPage(fresh);
  await fresh.setViewportSize({ width: 1440, height: 900 });
  await fresh.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await again.open(`?run=${cut.id}`);
  await expect(again.detailMeta).toContainText(cut.id);
  await expect(again.runs.nth(1)).toHaveAttribute('aria-current', 'true');
  await shot(fresh, 'runs-opened');
  fact('opened', {
    path: new URL(fresh.url()).pathname + new URL(fresh.url()).search,
    current: (await again.current.locator('.list__title').innerText()).trim(),
    badge: (await again.detailBadge.innerText()).trim(),
    meta: (await again.detailMeta.innerText()).replace(/\s+/g, ' ').trim(),
    tiles: await text(again.tileValues),
  });
  await fresh.close();

  // The same run as the API serves it.
  fact('served', await adminGet<Record<string, unknown>>(page, `/admin/v1/runs/${third.id}`));
  fact('servedCut', await adminGet<Record<string, unknown>>(page, `/admin/v1/runs/${cut.id}`));

  // Runs at four widths, the newest run named.
  for (const size of ['XS', 'M', 'L', 'XL'] as Size[]) {
    await frame(page, size);
    await runs.open(`?run=${third.id}`);
    await expect(runs.detailMeta).toContainText(third.id);
    await expect(runs.steps).toHaveCount(6);
    await shot(page, `runs-${size.toLowerCase()}`);
    fact(`sideways-${size.toLowerCase()}`, await runs.scrollsSideways());
  }
});
