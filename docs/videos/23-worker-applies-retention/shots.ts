import { expect, test, type Page } from '@playwright/test';
import { ArticlesPage } from '../../../frontend/e2e/page-objects/admin/articles.page';
import { RunsPage } from '../../../frontend/e2e/page-objects/admin/runs.page';
import { SettingsPage } from '../../../frontend/e2e/page-objects/admin/settings.page';
import { addSource, adminGet, collect, detail, detailAll, fact, followStageClock, frame, runFinished, shot, signIn, stage } from '../../../tools/video-record/shots';

// Journey 23 · Worker applies retention. Everything here is the real admin app, API and worker on
// a recording stage. Three stand-in sites are collected; staff set "Keep articles for" to 1 month
// on Settings; then, to reach a month later without waiting one, the stage's clock (which the
// API, the worker and the stand-in sites share) is moved forward to a few minutes before 03:00
// Toronto time, and the worker is restarted so its sleep is computed on the new time. Meanwhile
// the sites have published new items and dropped the old ones, as feeds do; the worker's own
// schedule collects them. Nobody starts retention: the worker runs it at 03:00, as it does every
// night. Nothing else is changed.
const HOSTS = ['redeemedrun.example', 'covenantcycling.example', 'shepherdstable.example'];

// What the sites publish a month on (invented, like every stand-in site).
const NEW_ITEMS = {
  'redeemedrun.example': [
    { slug: 'winter-trail-run', hours: 4, title: 'Winter trail run along the Humber for church runners', summary: 'The club’s first winter trail run leaves the church steps at 8:00 in Toronto. All paces welcome: running, faith and fitness.' },
    { slug: 'new-year-running-group', hours: 20, title: 'New year running group starts at the Toronto church', summary: 'A six week running plan for beginners, with a coach from the club and a short prayer at every session.' },
  ],
  'covenantcycling.example': [
    { slug: 'indoor-trainer-series', hours: 9, title: 'Indoor trainer series raises funds for the Oakville food bank', summary: 'Covenant Cycling riders train indoors at the church hall all winter. Fitness riders and families welcome.',
      event: { inDays: 14, at: '09:00', hours: 2, place: 'St. Jude’s Hall, Oakville' } },
  ],
  'shepherdstable.example': [
    { slug: 'winter-soup-nights', hours: 14, title: 'Winter soup nights bring healthy meals to Markham families', summary: 'Volunteers from three Markham congregations cook with donated produce. Nutrition first, always.' },
  ],
} as const;

const words = (text: string) => text.replace(/\s+/g, ' ').trim();
const TABLES = ['Articles', 'ArticleProvenance', 'Events', 'Organizations', 'Runs', 'RunIssues', 'ApiUsageHours', 'AuditEntries'] as const;

/** How many rows each table holds, read from the stage's database. */
async function rows() {
  const [[...values]] = await stage.sql(`select ${TABLES.map((table) => `(select count(*) from "${table}")`).join(', ')}`);
  return Object.fromEntries(TABLES.map((table, i) => [table, Number(values[i])])) as Record<(typeof TABLES)[number], number>;
}
async function runsByWorker() {
  return Object.fromEntries((await stage.sql(`select "Worker", count(*) from "Runs" group by "Worker" order by 1`)).map(([worker, n]) => [worker, Number(n)]));
}
async function articleList() {
  return (await stage.sql(`select "Title", to_char("CollectedAt" at time zone 'UTC', 'YYYY-MM-DD HH24:MI') from "Articles" order by "CollectedAt", "Title"`))
    .map(([title, collected]) => ({ title, collected }));
}

/** The UTC instant of `hh:mm:ss` Toronto time on the Toronto calendar day of `day`. */
function torontoInstant(day: Date, time: string): Date {
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit' }).format(day);
  const zone = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Toronto', timeZoneName: 'longOffset' }).formatToParts(day).find((p) => p.type === 'timeZoneName')!.value;
  return new Date(`${date}T${time}${zone.replace('GMT', '') || '+00:00'}`);
}
const toronto = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', dateStyle: 'medium', timeStyle: 'short', hour12: false }).format(new Date(iso));

async function articlesShots(page: Page, name: string, expected: number) {
  const articles = new ArticlesPage(page);
  await articles.open();
  await expect(articles.rows).toHaveCount(Math.min(10, expected));
  await shot(page, `articles-${name}`);
  await detailAll(await articles.tabs.all(), `tabs-${name}`, 12);
  fact(`tabs-${name}`, (await articles.tabs.allInnerTexts()).map(words));
  fact(`titles-${name}`, (await articles.rows.locator('.table__title').allInnerTexts()).map(words));
}

async function runsShot(page: Page, name: string, expected: number) {
  const runs = new RunsPage(page);
  await runs.open();
  await expect(runs.runs).toHaveCount(expected);
  await shot(page, `runs-${name}`);
  await detail(runs.history, `history-${name}`, 8);
  fact(`history-${name}`, { titles: (await runs.runTitles.allInnerTexts()).map(words), metas: (await runs.runMetas.allInnerTexts()).map(words) });
}

test('journey 23: the worker applies retention', async ({ page, browser }) => {
  const settings = new SettingsPage(page);

  // ── Off camera: staff sign in, three sources, one collection ─────────────────────────────
  await frame(page, 'XL');
  await signIn(page, 'staff', '/articles');
  for (const host of HOSTS) await addSource(page, host);
  const first = await collect(page);
  fact('firstRun', { id: first.id, trigger: first.trigger, outcome: first.outcome, started_at: first.started_at });
  const old = await articleList();
  fact('oldArticles', old);
  await articlesShots(page, 'old', old.length);
  await runsShot(page, 'old', 1);

  // ── On camera: "Keep articles for" set to 1 month on Settings ────────────────────────────
  await settings.open();
  await expect(settings.retention).toBeVisible();
  const storage = page.locator('main .settings-section', { has: settings.retention });
  await storage.scrollIntoViewIfNeeded();
  fact('retentionBefore', await settings.retention.inputValue());
  await detail(storage, 'storage-before', 12);
  await settings.retention.fill('1');
  await expect(settings.saveBar).toBeVisible();
  await detail(storage, 'storage-edited', 12);
  fact('saveBarEdited', words(await settings.saveBarText.innerText()));
  await settings.save.click();
  await expect(settings.saveBarText).toHaveText(/Saved at/);
  await shot(page, 'settings-saved');
  await detailAll([storage, settings.saveBar], 'storage-saved', 12);
  fact('saveBarSaved', words(await settings.saveBarText.innerText()));
  fact('field', { label: 'Keep articles for', value: await settings.retention.inputValue(), suffix: words(await storage.locator('.input-affix__suffix').innerText()) });
  const saved = await adminGet<{ retention_months: number }>(page, '/admin/v1/settings');
  fact('savedMonths', saved.retention_months);
  expect(saved.retention_months).toBe(1);

  // ── A month on: the feeds roll over; the clock moves; the worker wakes on the new time ───
  for (const [host, items] of Object.entries(NEW_ITEMS)) {
    const site = (await stage.sites())[host];
    for (const item of site.items) await stage.site(host, { removeItem: item.slug });
    for (const item of items) await stage.site(host, { addItem: { ...item } as never });
  }
  const realNow = new Date();
  const target = torontoInstant(new Date(realNow.getTime() + 40 * 86_400_000), '02:56:00');
  const moved = await stage.clock({ now: target.toISOString() });
  fact('clock', { from: realNow.toISOString(), to: moved.now, days: Math.floor((target.getTime() - realNow.getTime()) / 86_400_000), toronto: toronto(moved.now) });
  await stage.process('worker', 'restart');
  await page.close();

  const context = await browser.newContext({ baseURL: stage.web, viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, locale: 'en-CA', timezoneId: 'America/Toronto', colorScheme: 'light', reducedMotion: 'reduce' });
  const later = await context.newPage();
  await followStageClock(later);
  await signIn(later, 'staff', '/runs');

  // The worker's own schedule collects what the sites published since (the slot passed while the clock moved).
  let scheduled: { id: string; trigger: string } | undefined;
  await expect.poll(async () => {
    scheduled = (await adminGet<{ items: { id: string; trigger: string }[] }>(later, '/admin/v1/runs?page=1&page_size=5')).items.find((run) => run.trigger === 'schedule');
    return scheduled?.trigger;
  }, { timeout: 120_000, intervals: [500] }).toBe('schedule');
  const second = await runFinished(later, scheduled!.id);
  fact('secondRun', { id: second.id, trigger: second.trigger, outcome: second.outcome, started_at: second.started_at, added: second['added'] });
  const both = await articleList();
  fact('allArticles', both);
  const before = await rows();
  fact('rowsBefore', before);
  fact('runsBefore', await runsByWorker());
  fact('stageBefore', (await stage.clock()).now);
  await articlesShots(later, 'both', both.length);
  await runsShot(later, 'both', 2);
  expect(Date.parse((await stage.clock()).now)).toBeLessThan(torontoInstant(target, '03:00:00').getTime());

  // ── 03:00 Toronto: nobody asks; the worker runs retention ────────────────────────────────
  let retention: { id: string; outcome: string } | undefined;
  await expect.poll(async () => {
    retention = (await adminGet<{ items: { id: string; outcome: string }[] }>(later, '/admin/v1/runs?worker=retention&page=1&page_size=5')).items[0];
    return retention && retention.outcome !== 'running';
  }, { timeout: 420_000, intervals: [1000] }).toBe(true);
  const run = await adminGet<Record<string, unknown>>(later, `/admin/v1/runs/${retention!.id}`);
  fact('retentionRun', { request: `GET /admin/v1/runs/${run['id']}`, id: run['id'], worker: run['worker'], trigger: run['trigger'], started_at: run['started_at'], finished_at: run['finished_at'],
    duration_ms: run['duration_ms'], outcome: run['outcome'], deleted: run['deleted'], added: run['added'], updated: run['updated'], toronto: toronto(String(run['started_at'])) });
  const after = await rows();
  fact('rowsAfter', after);
  fact('runsAfter', await runsByWorker());
  const kept = await articleList();
  fact('keptArticles', kept);
  // What went, table by table, and that the run's number is their sum (what goes with them is not counted).
  const counted = ['Articles', 'Events', 'Organizations', 'Runs', 'RunIssues', 'ApiUsageHours', 'AuditEntries'] as const;
  const gone = Object.fromEntries(TABLES.map((table) => [table, before[table] - after[table] + (table === 'Runs' ? 1 : 0)]));
  fact('gone', gone);
  expect(counted.reduce((sum, table) => sum + gone[table], 0)).toBe(run['deleted']);
  expect(kept.map((article) => article.title).sort()).toEqual(both.filter((article) => !old.some((o) => o.title === article.title)).map((article) => article.title).sort());
  const oldIds = await stage.sql(`select count(*) from "Runs" where "PublicId" = '${first.id}'`);
  fact('firstRunLeft', Number(oldIds[0][0]));

  await articlesShots(later, 'after', kept.length);
  await runsShot(later, 'after', 1);
  const oldRun = await later.evaluate(async (id) => (await fetch(`/admin/v1/runs/${id}`, { credentials: 'include' })).status, first.id);
  fact('oldRunStatus', { request: `GET /admin/v1/runs/${first.id}`, status: oldRun });
  await context.close();
});
