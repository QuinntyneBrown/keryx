import { expect, test, type Page } from '@playwright/test';
import { OverviewPage } from '../../../frontend/e2e/page-objects/admin/overview.page';
import { ShellPage } from '../../../frontend/e2e/page-objects/admin/shell.page';
import { addSource, adminCall, adminGet, collect, detail, detailAll, fact, frame, runFinished, shot, signIn, stage, type SiteItem, type Size } from '../../../tools/video-record/shots';

// Journey 13 · Staff checks the Overview. Everything here is the real admin app on a recording
// stage: each run is the real worker collecting stand-in sites (tools/video-record/stage/world.mjs)
// through the product's own fetcher, and every number on Overview is the API's. The day's
// history is built off camera: sources, runs, and new stories published by the sites between
// runs, as real sites publish. What the film is about, Overview, is opened and read on screen.
const HEALTHY = ['redeemedrun.example', 'templefit.example', 'covenantcycling.example', 'shepherdstable.example', 'tcsn.example'];
// Joining for the last run: an international newsletter whose stories mostly name no GTA place (held
// for review, an open warning while they wait), and the three sites in trouble.
const LATE = ['faithfitnessweekly.example', 'stbrendans.example', 'harvesthoops.example', 'lakeshorewellness.example'];

// New stories, written like world.mjs's items: a GTA place and the seeded topics, so they publish.
const LATER: { host: string; item: SiteItem }[][] = [
  [
    { host: 'redeemedrun.example', item: { slug: 'hill-repeats', hours: 1, title: 'Hill repeats night added for Toronto runners', summary: 'A Wednesday running session on the Riverdale hill, with fitness drills and prayer at the church after.' } },
    { host: 'templefit.example', item: { slug: 'seniors-strength', hours: 1, title: 'Gentle strength classes for seniors in Mississauga', summary: 'Chair-based strength and wellness sessions, hosted with a local church on Tuesday mornings.' } },
  ],
  [
    { host: 'covenantcycling.example', item: { slug: 'gravel-ride', hours: 1, title: 'Gravel ride and picnic for Oakville church families', summary: 'A 25 km fitness ride on quiet roads, then lunch and a short devotional on faith and rest.' } },
    { host: 'shepherdstable.example', item: { slug: 'soup-night', hours: 1, title: 'Soup and nutrition night returns to Markham', summary: 'A church kitchen evening on healthy cooking, nutrition on a budget and wellness for families.' } },
    { host: 'redeemedrun.example', item: { slug: 'track-tuesdays', hours: 1, title: 'Track Tuesdays come to a Toronto high school', summary: 'Interval running for every pace, coached by church volunteers, with fitness tips each week.' } },
    { host: 'templefit.example', item: { slug: 'core-clinic', hours: 1, title: 'Core strength clinic in Mississauga this Saturday', summary: 'A free fitness clinic on core strength and back wellness, open to the whole church community.' } },
    { host: 'tcsn.example', item: { slug: 'volleyball-league', hours: 1, title: 'Church volleyball league forms in Toronto', summary: 'Sports ministry teams from six congregations, with fitness nights and a faith talk at each game.' } },
  ],
  [
    { host: 'covenantcycling.example', item: { slug: 'bike-tune-up', hours: 1, title: 'Free bike tune-ups at an Oakville church', summary: 'Volunteers check brakes and gears before the spring fitness rides; wellness snacks and faith chat.' } },
  ],
  [
    { host: 'redeemedrun.example', item: { slug: 'trail-run', hours: 1, title: 'Trail running group explores the Don Valley in Toronto', summary: 'A Saturday running and fitness outing for the church club, with a devotional at the trailhead.' } },
    { host: 'shepherdstable.example', item: { slug: 'garden-plots', hours: 1, title: 'Community garden plots open in Markham', summary: 'Grow vegetables for the church kitchen: nutrition, wellness and fellowship in one summer.' } },
    { host: 'templefit.example', item: { slug: 'family-yoga', hours: 1, title: 'Family stretch and strength mornings in Mississauga', summary: 'Strength, stretching and wellness for parents and kids, with a short faith reflection.' } },
  ],
];
// With the sites in trouble: one more story that publishes, and one that names no GTA place, held for review.
const LAST: { host: string; item: SiteItem }[] = [
  { host: 'tcsn.example', item: { slug: 'futsal-cup', hours: 1, title: 'Futsal cup for church youth teams in Toronto', summary: 'Sports ministry teams play a winter fitness tournament, with a faith talk at half time.' } },
  { host: 'faithfitnessweekly.example', item: { slug: 'stretch-scripture', hours: 1, title: 'Stretching with scripture: a ten minute wellness routine', summary: 'A short church devotional for the end of the day.' } },
];

interface Status { last_run: { id: string; outcome: string; added: number; sources_ok: number; sources_total: number; duration_ms: number; started_at: string } | null;
  current_run: unknown; has_sources: boolean; has_runs: boolean; next_run_at: string; time_zone: string }
interface Run { id: string; outcome: string; added: number; started_at: string; [key: string]: unknown }
interface Issue { severity: string; kind: string; subject_name: string | null; consecutive_runs: number; run_id: string }
interface ArticleRow { title: string; organization: string; region: string; status: string; collected_at: string }

const words = (text: string) => text.replace(/\s+/g, ' ').trim();

test('journey 13: staff checks the overview', async ({ page }) => {
  const overview = new OverviewPage(page);
  const shell = new ShellPage(page);
  /** The Runs link's failing-sources badge (L2-042 AC3): its digit and the words read with it, or null. */
  const badge = async () => ((await shell.runsBadge.count()) ? { digit: words(await shell.runsBadgeCount.innerText()), read: words((await shell.runsBadge.textContent()) ?? '') } : null);
  const shown = async () => {
    await overview.open();
    await expect(overview.heading).toHaveText('Overview');
    // Loaded: the page's empty state, or the two lists with what they hold.
    await expect(overview.pageStateTitle.or(overview.attentionHeading)).toBeVisible();
    await expect(overview.body).not.toHaveAttribute('aria-busy', 'true');
  };
  /** What the status card, the chart and the two lists read on screen. */
  const read = async () => ({
    eyebrow: words(await overview.eyebrow.innerText()),
    headline: words(await overview.headline.innerText()),
    meta: words(await overview.meta.innerText()),
    stats: (await overview.statLabels.allInnerTexts()).map(words),
    values: (await overview.statValues.allInnerTexts()).map(words),
    subs: (await overview.statSubs.allInnerTexts()).map(words),
    caption: words(await overview.chartCaption.innerText()),
    bars: (await overview.barLabels()).map(words),
    statuses: await overview.barStatuses(),
    latest: words(await overview.latestHeading.innerText()),
    viewAll: words(await overview.viewAll.innerText()),
    titles: (await overview.latestTitles.allInnerTexts()).map(words),
    metas: (await overview.latestMetas.allInnerTexts()).map(words),
    ages: (await overview.latestAges.allInnerTexts()).map(words),
    badges: await overview.latestBadges(),
    open: (await overview.openCount.count()) ? words(await overview.openCount.innerText()) : null,
    severities: (await overview.issueSeverities.allInnerTexts()).map(words),
    issues: (await overview.issueTitles.allInnerTexts()).map(words),
    sources: (await overview.issueSources.allInnerTexts()).map(words),
    when: (await overview.issueMetas.allInnerTexts()).map(words),
    allClear: (await overview.allClear.count()) ? words(await overview.allClear.innerText()) : null,
  });
  /** What the admin API serves to the same screen, for the film to set beside it. */
  const served = async (from: Page) => {
    const status = await adminGet<Status>(from, '/admin/v1/overview/status');
    const runs = await adminGet<{ items: Run[]; total: number }>(from, '/admin/v1/runs?worker=collection&page=1&page_size=14');
    const latest = await adminGet<{ items: ArticleRow[]; total: number }>(from, '/admin/v1/articles?page=1&page_size=7');
    const issues = await adminGet<{ items: Issue[]; total: number }>(from, '/admin/v1/issues?state=open&page_size=5');
    return {
      last_run: status.last_run && { id: status.last_run.id, outcome: status.last_run.outcome, added: status.last_run.added, sources_ok: status.last_run.sources_ok, sources_total: status.last_run.sources_total, duration_ms: status.last_run.duration_ms },
      has_sources: status.has_sources, has_runs: status.has_runs, next_run_at: status.next_run_at, time_zone: status.time_zone,
      runs: runs.items.map(({ id, outcome, added }) => ({ id, outcome, added })), runsTotal: runs.total,
      latest: latest.items.map(({ title, status }) => ({ title, status })), articlesTotal: latest.total,
      issues: issues.items.map(({ severity, kind, subject_name, consecutive_runs }) => ({ severity, kind, subject_name, consecutive_runs })), issuesTotal: issues.total,
    };
  };

  // ── A fresh stage: no run yet ────────────────────────────────────────────────────────────
  await frame(page, 'XL');
  await signIn(page, 'staff', '/');
  await shown();
  await expect(overview.pageStateTitle).toBeVisible();
  await shot(page, 'fresh');
  await detail(overview.pageState, 'fresh-empty', 12);
  const fresh = await served(page);
  fact('fresh', {
    served: { last_run: fresh.last_run, has_sources: fresh.has_sources, has_runs: fresh.has_runs, runs: fresh.runsTotal, articles: fresh.articlesTotal, issues: fresh.issuesTotal },
    sources: await stage.sql(`select "Kind", "OrganizationName" from "Sources" order by "Id"`),
    pageState: (await overview.pageState.count()) ? { title: words(await overview.pageStateTitle.innerText()), text: words(await overview.pageStateText.innerText()), actions: (await overview.pageStateActions.allInnerTexts()).map(words) } : null,
    statusCard: await overview.statusCard.count(),
    latestItems: await overview.latestItems.count(),
    latest: await overview.latest.count(),
    attention: await overview.attention.count(),
    badge: await badge(),
  });

  // ── The first run, followed on screen while it runs ─────────────────────────────────────────
  // Five healthy sources are added off camera. To give the card time to be seen advancing, the
  // sites answer at their own pace, as real ones do: three ask for a Crawl-delay in robots.txt,
  // and Redeemed Run Club's feed does not answer at first; it is answered again before the
  // fetcher's second attempt, so the run still hears from every source.
  for (const host of HEALTHY) await addSource(page, host);
  await stage.site('templefit.example', { crawlDelay: 4 });
  await stage.site('covenantcycling.example', { crawlDelay: 8 });
  await stage.site('shepherdstable.example', { crawlDelay: 12 });
  await stage.site('redeemedrun.example', { mode: 'slow' });
  const started = await adminCall<{ id: string }>(page, 'POST', '/admin/v1/runs');
  expect(started.status).toBe(202);
  await shown();
  await expect(overview.eyebrow).toHaveText('Current run');
  const checked = async () => Number(/(\d+) of \d+ sources checked/.exec(await overview.meta.innerText())?.[1] ?? -1);
  const running = async () => ({
    ...(await read()),
    progress: await overview.progress.getAttribute('aria-valuenow'),
    progressMax: await overview.progress.getAttribute('aria-valuemax'),
    runNow: words(await overview.runNow.innerText()),
    runNowDisabled: await overview.runNow.isDisabled(),
    badge: await badge(),
  });
  const early = await running();
  await shot(page, 'running-early');
  await detail(overview.statusCard.locator('.status-card__summary'), 'running-early-card', 12);
  await overview.markDocument();
  const first = await checked();
  // The watcher reads the run every 3 seconds; the card advances with each read, with no reload.
  await expect.poll(checked, { timeout: 30_000 }).toBeGreaterThan(first);
  const mid = await running();
  await detail(overview.statusCard.locator('.status-card__summary'), 'running-mid-card', 12);
  await expect.poll(checked, { timeout: 30_000 }).toBe(4);
  const late = await running();
  await shot(page, 'running-late');
  await detail(overview.statusCard.locator('.status-card__summary'), 'running-late-card', 12);
  await detail(overview.attention, 'running-attention', 12);
  fact('running', { early, mid, late, kept: await overview.documentWasKept(), served: await adminGet(page, `/admin/v1/runs/${started.body.id}`) });
  await stage.site('redeemedrun.example', { mode: 'ok' });
  const runs: { id: string; outcome: string; added: number }[] = [];
  const keep = (run: Run) => runs.push({ id: run.id, outcome: run.outcome, added: run.added });
  keep(await runFinished(page, started.body.id) as Run);
  expect(runs[0].outcome).toBe('succeeded');

  // ── The day's other runs, off camera: the sites publish between runs ─────────────────────────
  for (const batch of LATER) {
    for (const { host, item } of batch) await stage.site(host, { addItem: item });
    keep(await collect(page) as Run);
  }
  fact('runs', runs);

  // All clear: every source answered the last run.
  await shown();
  await expect(overview.allClear).toBeVisible();
  await shot(page, 'all-clear');
  await detail(overview.allClear, 'all-clear-card', 12);
  await detail(overview.statusCard.locator('.status-card__stats'), 'clear-stats', 12);
  const clear = await read();
  fact('clear', { screen: clear, served: await served(page), badge: await badge() });

  // ── The newsletter and the sites in trouble join, and one more run ──────────────────────────────────────────
  for (const host of LATE) await addSource(page, host);
  for (const { host, item } of LAST) await stage.site(host, { addItem: item });
  const last = await collect(page) as Run;
  runs.push({ id: last.id, outcome: last.outcome, added: last.added });
  fact('runs', runs);
  const detailRun = await adminGet<{ issues: { severity: string; kind: string; subject_name: string | null; detail: string }[]; [key: string]: unknown }>(page, `/admin/v1/runs/${last.id}`);
  fact('lastRun', { id: last.id, outcome: last.outcome, added: last.added, issues: detailRun.issues.map(({ severity, kind, subject_name, detail }) => ({ severity, kind, subject_name, detail })) });

  await shown();
  await expect(overview.issueCards.first()).toBeVisible();
  await shot(page, 'overview');
  const now = await read();
  const api = await served(page);
  fact('screen', now);
  fact('served', api);
  fact('badge', await badge());

  // The screen's numbers are the API's: the recording stops if they differ.
  expect(now.values[0]).toBe(String(api.last_run!.added));
  expect(now.values[1]).toContain(String(api.last_run!.sources_ok));
  expect(now.bars.length).toBe(api.runs.length);
  expect(now.bars.map((bar) => /: (\d+) new$/.exec(bar)?.[1])).toEqual([...api.runs].reverse().map((run) => String(run.added)));
  expect(now.titles).toEqual(api.latest.map((row) => row.title));
  expect(now.badges.map((badge) => badge === 'Review')).toEqual(api.latest.map((row) => row.status === 'needs_review'));
  expect(now.issues.length).toBe(api.issues.length);
  expect(now.open).toBe(`${api.issuesTotal} open`);

  // Close-ups of each part.
  await detail(overview.statusCard.locator('.status-card__summary'), 'card-summary', 12);
  await detail(overview.statusCard.locator('.status-card__stats'), 'card-stats', 12);
  await detail(overview.statusCard.locator('.status-card__history'), 'card-chart', 12);
  await detailAll([overview.statusCard.locator('.status-card__summary'), overview.statusCard.locator('.status-card__stats')], 'card-top', 12);
  await detail(overview.latest, 'latest', 12);
  await detail(overview.attention, 'attention', 12);
  await detail(overview.runNow, 'run-now', 10);
  await detail(shell.runsLink, 'runs-badge', 10);

  // One screen at four widths.
  for (const size of ['XS', 'M', 'L'] as Size[]) {
    await frame(page, size);
    await shown();
    await shot(page, `overview-${size.toLowerCase()}`);
  }
  await frame(page, 'XL');
});
