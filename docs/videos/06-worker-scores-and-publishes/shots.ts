import { expect, test } from '@playwright/test';
import { ArticlesPage } from '../../../frontend/e2e/page-objects/admin/articles.page';
import { OverviewPage } from '../../../frontend/e2e/page-objects/admin/overview.page';
import { RunsPage } from '../../../frontend/e2e/page-objects/admin/runs.page';
import { ShellPage } from '../../../frontend/e2e/page-objects/admin/shell.page';
import { SourcesPage } from '../../../frontend/e2e/page-objects/admin/sources.page';
import { addSource, adminGet, collect, detail, detailAll, fact, frame, issueKey, product, shot, signIn, type Size } from '../../../tools/video-record/shots';

// Journey 6 · Worker scores and publishes. Everything here is the real admin app on a recording
// stage: the worker fetches four stand-in sites (tools/video-record/stage/world.mjs) through the
// product's own fetcher, scores every item with the seeded settings and gives each its status.
// The film is about what the worker decided, so the sources and the run are set up off camera
// and every picture is a screen that shows the decision.
const HOSTS = ['redeemedrun.example', 'templefit.example', 'shepherdstable.example', 'faithfitnessweekly.example'];

interface Settings { publish_threshold: number; topics: string[]; exclusions: string[]; focus_areas: string[]; include_ontario_wide: boolean; include_national: boolean }
interface Row { id: string; title: string; organization: string; region: string; relevance: number; status: string }
interface Article extends Row { status_reason: string | null; threshold: number; decided_by: string; summary: string; source: { id: string; name: string } | null }
interface Run { id: string; outcome: string; added: number; held: number; off_topic: number; stages: { stage: string; status: string; counts: Record<string, number> }[];
  issues: { severity: string; kind: string; subject_name: string | null; detail: string }[] }

const words = (text: string) => text.replace(/\s+/g, ' ').trim();
/** A whole word or phrase, without regard to case: how RelevanceScorer.Mentions matches. */
const mentions = (text: string, phrase: string) =>
  phrase.length > 0 && new RegExp(`(?<!\\w)${phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\w)`, 'i').test(text);
/** Two decimal places, half away from zero: how RelevanceScore.Of rounds (hundredths, so no binary half). */
const round = (hundredths: number) => Math.round(hundredths + 1e-9) / 100;

/**
 * The working of one score, by the rule of backend/src/Keryx.Application/Scoring/RelevanceScorer.cs,
 * from what the running system served: the item's title and summary, its source's region and the
 * settings. The film prints the product's score; this only names the words and the weights behind
 * it, and the recording stops if the working does not give the product's score.
 */
function working(article: Article, place: string, settings: Settings) {
  const text = `${article.title}\n${article.summary}`;
  const excluded = settings.exclusions.filter((word) => mentions(text, word));
  const topics = settings.topics.filter((word) => mentions(text, word));
  const focus = settings.focus_areas.filter((area) => mentions(place, area) || mentions(text, area));
  const geography = focus.length > 0 ? 1.0
    : settings.include_ontario_wide && (mentions(place, 'Ontario') || /,\s*ON\b/.test(place)) ? 0.6
    : settings.include_national && mentions(place, 'Canada') ? 0.5 : 0.2;
  const counted = Math.min(topics.length, 3);
  const byRule = excluded.length > 0 ? 0.1 : topics.length === 0 ? round(30 * geography) : round(60 * counted / 3 + 40 * geography);
  return { title: article.title, organization: article.organization, place, topics, counted, excluded, focus, geography, byRule,
    relevance: article.relevance, status: article.status, status_reason: article.status_reason, threshold: article.threshold, decided_by: article.decided_by };
}

test('journey 6: worker scores and publishes', async ({ page }) => {
  const articles = new ArticlesPage(page);
  const overview = new OverviewPage(page);
  const runs = new RunsPage(page);
  const sources = new SourcesPage(page);

  // ── Off camera: staff sign in, four sources, one collection ──────────────────────────────
  await frame(page, 'XL');
  await signIn(page, 'staff', '/articles');
  await articles.heading.waitFor();
  for (const host of HOSTS) await addSource(page, host);
  const settings = await adminGet<Settings>(page, '/admin/v1/settings');
  fact('settings', { publish_threshold: settings.publish_threshold, topics: settings.topics, exclusions: settings.exclusions, focus_areas: settings.focus_areas,
    include_ontario_wide: settings.include_ontario_wide, include_national: settings.include_national });
  const finished = await collect(page);
  const run = await adminGet<Run>(page, `/admin/v1/runs/${finished.id}`);
  const classify = run.stages.find((stage) => stage.stage === 'classify')!;
  fact('run', { id: run.id, outcome: run.outcome, added: run.added, held: run.held, off_topic: run.off_topic,
    classify: { status: classify.status, counts: classify.counts },
    issues: run.issues.map(({ severity, kind, subject_name, detail }) => ({ severity, kind, subject_name, detail })) });

  // What the worker decided, as the admin API serves it: every article with its score and status.
  const counts = await adminGet<Record<string, number>>(page, '/admin/v1/articles/counts');
  fact('counts', counts);
  const list = await adminGet<{ items: Row[]; total: number }>(page, '/admin/v1/articles?page=1&page_size=100');
  const regions = await adminGet<{ items: { slug: string; name: string }[] }>(page, '/admin/v1/regions');
  const place = (slug: string) => regions.items.find((region) => region.slug === slug)?.name ?? '';
  const worked = [] as ReturnType<typeof working>[];
  for (const row of list.items) {
    const article = await adminGet<Article>(page, `/admin/v1/articles/${row.id}`);
    const work = working(article, place(article.region), settings);
    // The rule as the film states it gives the score the product gave: otherwise the film would be wrong.
    expect(work.byRule, `${article.title}: the rule gives ${work.byRule}, the product ${article.relevance}`).toBe(article.relevance);
    worked.push(work);
  }
  fact('articles', worked);
  const titled = (status: string) => worked.filter((article) => article.status === status).map((article) => article.title);

  // ── Articles: every item with its relevance and its status ───────────────────────────────
  await articles.open();
  await expect(articles.rows).toHaveCount(Math.min(10, counts['all']));
  await shot(page, 'articles');
  fact('tabs', (await articles.tabs.allInnerTexts()).map(words));
  fact('description', words(await articles.description.innerText()));
  // The four tabs alone: the tab list itself spans the whole width of the page.
  await detailAll(await articles.tabs.all(), 'tabs', 12);

  // The three statuses, each on its tab; one row and one open article of each.
  for (const [name, tab, status, pick] of [
    ['review', 'Needs review', 'needs_review', 'strength training'],
    ['published', 'Published', 'published', 'devotional'],
    ['hidden', 'Hidden', 'hidden', 'Casino'],
  ] as const) {
    await articles.tab(tab).click();
    await expect(articles.tab(tab)).toHaveAttribute('aria-selected', 'true');
    await expect(articles.rows).toHaveCount(Math.min(10, titled(status).length));
    await shot(page, `articles-${name}`);
    const row = articles.rows.filter({ hasText: pick });
    await expect(row).toHaveCount(1);
    await detail(row, `row-${name}`, 0);
    await row.locator('.table__title').click();
    await expect(articles.detail).toBeVisible();
    await expect(articles.panelTitle).toContainText(pick);
    await shot(page, `article-${name}`);
    await detail(articles.detail, `panel-${name}`, 0);
    const terms = await articles.panelTerms.allInnerTexts();
    const values = await articles.panelValues.allInnerTexts();
    fact(`panel-${name}`, {
      id: words(await articles.panelId.innerText()), status: words(await articles.panelStatus.innerText()), title: words(await articles.panelTitle.innerText()),
      relevance: words(values[terms.findIndex((term) => words(term) === 'Relevance')] ?? ''),
      region: words(values[terms.findIndex((term) => words(term) === 'Region')] ?? ''),
      says: (await articles.panelAlert.count()) ? words(await articles.panelAlert.innerText()) : null,
    });
    if (await articles.panelAlert.count()) await detail(articles.panelAlert, `says-${name}`, 12);
    await detailAll([articles.panelStatus, articles.panelTitle], `head-${name}`, 14);
    await articles.panelClose.click();
    await expect(articles.detail).toHaveCount(0);
  }

  // ── The run that decided: its Classify stage and the issue it raised ─────────────────────
  await runs.open(`?run=${run.id}`);
  await expect(runs.steps).toHaveCount(6);
  await shot(page, 'run');
  const step = runs.steps.filter({ hasText: 'Classify' });
  await detail(step, 'stage-classify', 8);
  fact('stage', { name: words(await step.locator('.timeline__name').innerText()), detail: words(await step.locator('.timeline__detail').innerText()) });
  // Publish to API counts only what the run newly made visible on /v1/articles (L2-057 AC2): here,
  // every published article the run added; the held and hidden ones are not counted.
  const publish = runs.steps.filter({ hasText: 'Publish to API' });
  await expect(publish.locator('.timeline__detail')).toHaveText(`${titled('published').length} new articles available at /v1/articles`);
  await detail(publish, 'stage-publish', 8);
  const publishCounts = run.stages.find((stage) => stage.stage === 'publish')!.counts;
  fact('publish', { name: words(await publish.locator('.timeline__name').innerText()), detail: words(await publish.locator('.timeline__detail').innerText()),
    published: publishCounts['published'] ?? 0, publishedArticles: titled('published').length });
  // The Runs link's failing-sources badge: none of these four sources is failing.
  const shell = new ShellPage(page);
  fact('runsBadge', { count: await shell.runsBadge.count(), link: words(await shell.runsLink.innerText()) });
  await expect(runs.issues).toHaveCount(run.issues.length);
  await detail(runs.issues.first(), 'run-issue', 8);
  fact('issue', { title: words(await runs.issueTitles.first().innerText()), detail: words(await runs.issueDetails.first().innerText()) });

  // ── Overview and Sources say the same thing ──────────────────────────────────────────────
  await overview.open();
  await expect(overview.issueCards).toHaveCount(run.issues.length);
  await shot(page, 'overview');
  await detail(overview.issueCards.first(), 'overview-issue', 8);
  fact('attention', { title: words(await overview.issueTitles.first().innerText()), source: words(await overview.issueSources.first().innerText()) });

  await sources.open();
  await expect(sources.rows).toHaveCount(HOSTS.length + 1);
  await shot(page, 'sources');
  const weekly = sources.rows.filter({ hasText: 'Faith & Fitness Weekly' });
  await detail(weekly, 'source-weekly', 0);
  fact('health', words(await weekly.locator('td.from-lg .health').innerText()));

  // ── What a product is served: published articles, and nothing else ───────────────────────
  const { key } = await issueKey(page, 'Christian Fitness', ['articles:read']);
  const served = await product('/v1/articles?limit=100', key);
  const servedTitles = (served.json?.data ?? []).map((article: { title: string }) => article.title) as string[];
  const kept = [...titled('needs_review'), ...titled('hidden')];
  fact('served', { request: 'GET /v1/articles?limit=100', status: served.status, count: servedTitles.length, next_cursor: served.json?.next_cursor ?? null,
    titles: servedTitles, heldOrHiddenServed: servedTitles.filter((title) => kept.includes(title)).length,
    publishedNotServed: titled('published').filter((title) => !servedTitles.includes(title)).length });
  const heldId = worked.length ? list.items.find((row) => row.status === 'needs_review')?.id : undefined;
  if (heldId) {
    const one = await product(`/v1/articles/${heldId}`, key);
    fact('heldById', { request: 'GET /v1/articles/{id of a held article}', status: one.status, code: one.json?.code ?? null, title: one.json?.title ?? null });
  }

  // ── The Articles screen at every width ───────────────────────────────────────────────────
  for (const size of ['XS', 'M', 'L'] as Size[]) {
    await frame(page, size);
    await articles.open();
    await expect(articles.rows).toHaveCount(Math.min(10, counts['all']));
    await shot(page, `articles-${size.toLowerCase()}`);
  }
});
