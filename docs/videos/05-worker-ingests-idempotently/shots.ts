import { expect, test, type Page } from '@playwright/test';
import { ArticlesPage } from '../../../frontend/e2e/page-objects/admin/articles.page';
import { RunsPage } from '../../../frontend/e2e/page-objects/admin/runs.page';
import { addSource, adminGet, collect, detail, detailAll, fact, frame, shot, signIn, stage } from '../../../tools/video-record/shots';

// Journey 5 · Worker ingests idempotently. Everything here is the real admin app on a recording
// stage: the worker fetches stand-in sites (tools/video-record/stage/world.mjs) through the
// product's own fetcher, matches every item against what it holds (ArticleIngestion) and stores
// it. Each run is started as "Run now" starts it and done by the real worker; the counts are the
// run as the admin API serves it, and the rows are the stage's database.
const FIRST = ['redeemedrun.example', 'templefit.example', 'covenantcycling.example'];
const FIVE_K = 'https://redeemedrun.example/news/redeemer-5k';
const STUDIO = 'https://templefit.example/news/second-studio';
const AGAIN = 'https://templefit.example/news/second-studio-update';

interface Run { id: string; outcome: string; started_at: string; finished_at: string; added: number; updated: number; unchanged: number; duplicates: number; rejected: number;
  held: number; off_topic: number; sources_ok: number; sources_failed: number; stages: { stage: string; status: string; counts: Record<string, number> }[] }

const count = async (sql: string) => Number((await stage.sql(sql))[0]?.[0] ?? NaN);
const articleCount = () => count(`select count(*) from "Articles"`);
const counts = (run: Run) => ({ id: run.id, outcome: run.outcome, added: run.added, updated: run.updated, unchanged: run.unchanged, duplicates: run.duplicates, rejected: run.rejected,
  held: run.held, off_topic: run.off_topic, stages: Object.fromEntries(run.stages.map((s) => [s.stage, s.counts])) });
const utc = (column: string) => `to_char("${column}" at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')`;

/** One article's row and its provenance entries, from the database. */
async function record(url: string) {
  const rows = await stage.sql(`select "Id", "PublicId", "Title", "Summary", ${utc('CollectedAt')}, ${utc('PublishedAt')} from "Articles" where "Url" = '${url}'`);
  const provenance = rows.length === 0 ? [] : await stage.sql(`select "SourceName", "Url", ${utc('FirstSeenAt')}, ${utc('LastSeenAt')} from "ArticleProvenance" where "ArticleId" = ${rows[0][0]} order by "Id"`);
  return { rows: rows.length, id: rows[0]?.[1], title: rows[0]?.[2], summary: rows[0]?.[3], collected: rows[0]?.[4], published: rows[0]?.[5],
    provenance: provenance.map(([source, at, first, last]) => ({ source, url: at, first, last })) };
}

/** Every stored article's link and publish time. */
const published = async () => Object.fromEntries(await stage.sql(`select "Url", ${utc('PublishedAt')} from "Articles" order by "Url"`));

/** The run on the Runs screen: its card, tiles and pipeline, with close-ups. */
async function runShots(page: Page, runs: RunsPage, run: Run, name: string) {
  await runs.open(`?run=${run.id}`);
  await expect(runs.current).toHaveCount(1);
  await expect(runs.stepDetails).toHaveCount(6);
  await expect(runs.tileValues.first()).toHaveText(String(run.added));
  await shot(page, `runs-${name}`);
  await detail(runs.tiles.first().locator('..'), `tiles-${name}`, 10);
  await detailAll([runs.steps.nth(3), runs.steps.nth(4)], `dedupe-${name}`, 10);
  return {
    tiles: Object.fromEntries(await Promise.all((await runs.tiles.all()).map(async (tile) => [await tile.locator('.stat__label').innerText(), await tile.locator('.stat__value').innerText()]))),
    steps: (await runs.stepDetails.allInnerTexts()).map((text) => text.trim()),
    heading: (await runs.detailHeading.innerText()).trim(),
    badge: (await runs.detailBadge.innerText()).trim(),
    history: (await runs.runTitles.allInnerTexts()).map((text) => text.trim()),
  };
}

test('journey 5: worker ingests idempotently', async ({ page }) => {
  test.setTimeout(300_000);
  const runs = new RunsPage(page);
  const articles = new ArticlesPage(page);

  await frame(page, 'XL');
  await signIn(page, 'staff', '/runs');
  await runs.heading.waitFor();
  for (const host of FIRST) await addSource(page, host);

  // Run 1: three sources, collected for the first time.
  const run1 = await collect(page) as unknown as Run;
  const after1 = await articleCount();
  const published1 = await published();
  const studio1 = await record(STUDIO);
  const fiveK1 = await record(FIVE_K);

  // Run 2: nothing changed at any site.
  const before2 = await articleCount();
  const run2 = await collect(page) as unknown as Run;
  const after2 = await articleCount();
  const published2 = await published();
  const studio2 = await record(STUDIO);

  // Run 3: Temple Fit corrects one story's summary.
  const corrected = 'The new strength and conditioning studio opens Saturday with a free week of fitness training and a family open house.';
  await stage.site('templefit.example', { editItem: { slug: 'second-studio', summary: corrected } });
  const run3 = await collect(page) as unknown as Run;
  const after3 = await articleCount();
  const studio3 = await record(STUDIO);

  // Run 4: a network that reposts Redeemed's 5K story, with tracking on the link.
  const tcsn = (await stage.sites())['tcsn.example'].items;
  await addSource(page, 'tcsn.example');
  const run4 = await collect(page) as unknown as Run;
  const after4 = await articleCount();
  const fiveK4 = await record(FIVE_K);
  const fiveKRows = await count(`select count(*) from "Articles" where "Url" like 'https://redeemedrun.example/news/redeemer-5k%'`);
  const tcsnArticles = await stage.sql(`select "Url" from "Articles" a where a."SourceId" = (select "Id" from "Sources" where "NormalizedAddress" like '%tcsn.example%')`);
  const galleryRows = await count(`select count(*) from "Articles" where "Title" = 'Photo gallery: summer league finals'`);

  // Run 5: Temple Fit publishes the same headline again, at another address.
  const again = { slug: 'second-studio-update', hours: 1, title: 'Temple Fit Opens a Second Studio in Mississauga!', summary: 'The second Temple Fit studio is open in Mississauga, with a free week of fitness training.' };
  await stage.site('templefit.example', { addItem: again });
  const run5 = await collect(page) as unknown as Run;
  const after5 = await articleCount();
  const againRows = await count(`select count(*) from "Articles" where "Url" = '${AGAIN}'`);
  const studio5 = await record(STUDIO);
  const merge = (await adminGet<{ merge_duplicates: boolean }>(page, '/admin/v1/settings')).merge_duplicates;

  // Run 6: nothing changed since run 5; the merged headline is known by its own address now.
  const run6 = await collect(page) as unknown as Run;
  const after6 = await articleCount();
  const studio6 = await record(STUDIO);
  const studioDetail = await adminGet<{ id: string; url: string; title: string; provenance: unknown[] }>(page, `/admin/v1/articles/${studio6.id}`);
  fact('provenanceStudio', { id: studioDetail.id, url: studioDetail.url, title: studioDetail.title, provenance: studioDetail.provenance });

  fact('runs', [run1, run2, run3, run4, run5, run6].map(counts));
  fact('articles', { after1, before2, after2, after3, after4, after5, after6 });
  fact('published', { sameAfterRun2: Object.keys(published1).every((url) => published1[url] === published2[url]), stored: Object.keys(published1).length });
  fact('studio', { run1: studio1, run2: studio2, run3: studio3, run5: studio5, run6: studio6, summary: corrected });
  fact('tcsn', tcsn.map(({ slug, title, link }) => ({ slug, title, link: link ?? `https://tcsn.example/news/${slug}` })));
  fact('fiveK', { run1: fiveK1, run4: fiveK4, rows: fiveKRows });
  fact('tcsnArticles', tcsnArticles.map(([url]) => url));
  fact('galleryRows', galleryRows);
  fact('again', { title: again.title, url: AGAIN, rows: againRows, merge, studioTitle: studio5.title, studioUrl: STUDIO });

  // The Runs screen, each run chosen in turn.
  const screens: Record<string, unknown> = {};
  for (const [name, run] of [['run1', run1], ['run2', run2], ['run3', run3], ['run4', run4], ['run5', run5], ['run6', run6]] as const) {
    screens[name] = await runShots(page, runs, run, name);
  }
  fact('screens', screens);

  // The 5K story on Articles: one row, and its panel.
  await articles.open('?q=Redeemer');
  await expect(articles.rows).toHaveCount(1);
  await articles.row(0).title.click();
  await expect(articles.detail).toBeVisible();
  await expect(articles.panelId).toHaveText(fiveK4.id!);
  await shot(page, 'articles-5k');
  await detail(articles.detail, 'panel-5k', 0);
  fact('panel5k', { rows: await articles.rows.count(), id: await articles.panelId.innerText(), terms: await articles.panelTerms.allInnerTexts(), values: (await articles.panelValues.allInnerTexts()).map((v) => v.trim()) });
  const detail5k = await adminGet<{ id: string; url: string; provenance: unknown[] }>(page, `/admin/v1/articles/${fiveK4.id}`);
  fact('provenance5k', { id: detail5k.id, url: detail5k.url, provenance: detail5k.provenance });

  // The corrected story on Articles: one row for "second studio", with the new words.
  await articles.open('?q=second studio');
  await expect(articles.rows).toHaveCount(1);
  await articles.row(0).title.click();
  await expect(articles.detail).toBeVisible();
  await expect(articles.panelSummary).toContainText('Saturday');
  await shot(page, 'articles-studio');
  await detail(articles.detail, 'panel-studio', 0);
  fact('panelStudio', { rows: await articles.rows.count(), id: await articles.panelId.innerText(), titles: await articles.rows.locator('.table__title').allInnerTexts(), summary: (await articles.panelSummary.innerText()).trim() });
});
