import { expect, test } from '@playwright/test';
import { ApiPage } from '../../../frontend/e2e/page-objects/admin/api.page';
import { ArticlesPage } from '../../../frontend/e2e/page-objects/admin/articles.page';
import { OverviewPage } from '../../../frontend/e2e/page-objects/admin/overview.page';
import { addSource, collect, detail, detailAll, fact, frame, issueKey, product, shot, signIn, stage, type Answer } from '../../../tools/video-record/shots';

// Journey 10 · Product reads reference data and status. The "user" of this journey is another
// product: every response the film prints is what the real API answered a request sent to its own
// address with a real key (product(), tools/video-record/shots.ts). The sources and the collection
// are set up off camera; the admin screens are context, to show that staff and a product read the
// same lists. Nothing here is typed: facts.js holds what came back.
const HOSTS = ['redeemedrun.example', 'templefit.example', 'covenantcycling.example', 'shepherdstable.example', 'faithfitnessweekly.example',
  'tcsn.example', 'stbrendans.example', 'harvesthoops.example', 'lakeshorewellness.example'];
const KEPT = ['content-type', 'cache-control', 'etag', 'ratelimit-limit', 'ratelimit-remaining', 'www-authenticate'];

/** One answer as the film prints it: the request line, the status, the headers a product reads and the body. */
const told = (route: string, answer: Answer) => ({
  request: `GET ${route}`,
  status: answer.status,
  headers: Object.fromEntries(KEPT.filter((name) => name in answer.headers).map((name) => [name, answer.headers[name]])),
  body: answer.json,
});
const ask = async (route: string, key?: string) => told(route, await product(route, key));
const words = (text: string) => text.replace(/\s+/g, ' ').trim();
/** A UTC instant as a clock time in Toronto, the zone the schedule is aligned to. */
const inToronto = (instant: string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(instant));

interface Category { slug: string; name: string; article_count: number }
interface Region extends Category { time_zone: string }

test('journey 10: product reads reference data and status', async ({ page }) => {
  const api = new ApiPage(page);
  const articles = new ArticlesPage(page);
  const overview = new OverviewPage(page);

  // ── Off camera: staff sign in and issue Christian Fitness its key ─────────────────────────
  await frame(page, 'XL');
  await signIn(page, 'staff', '/api');
  await api.heading.waitFor();
  const { key } = await issueKey(page, 'Christian Fitness');
  fact('key', `${key.slice(0, 12)}…`);

  // ── Before anything is collected: the three reads on a new system ─────────────────────────
  const statusBefore = await ask('/v1/status', key);
  fact('statusBefore', statusBefore);
  const categoriesBefore = await ask('/v1/categories', key);
  const regionsBefore = await ask('/v1/regions', key);
  fact('before', {
    categories: { status: categoriesBefore.status, count: categoriesBefore.body.data.length, articles: categoriesBefore.body.data.reduce((sum: number, c: Category) => sum + c.article_count, 0) },
    regions: { status: regionsBefore.status, count: regionsBefore.body.data.length, articles: regionsBefore.body.data.reduce((sum: number, r: Region) => sum + r.article_count, 0) },
  });

  // ── Off camera: nine sources, one collection ──────────────────────────────────────────────
  for (const host of HOSTS) await addSource(page, host);
  const run = await collect(page);
  fact('run', { id: run.id, outcome: run.outcome, trigger: run.trigger, started_at: run['started_at'], finished_at: run['finished_at'],
    added: run['added'], sources_ok: run['sources_ok'], sources_total: run['sources_total'] });

  // ── The three reads, with the key ─────────────────────────────────────────────────────────
  const categories = await ask('/v1/categories', key);
  const regions = await ask('/v1/regions', key);
  const status = await ask('/v1/status', key);
  fact('categories', categories);
  fact('regions', regions);
  fact('status', status);
  const cats = categories.body.data as Category[];
  const regs = regions.body.data as Region[];
  fact('counts', {
    categories: cats.length, regions: regs.length,
    categoryFields: Object.keys(cats[0]), regionFields: Object.keys(regs[0]), statusFields: Object.keys(status.body),
    inCategories: cats.reduce((sum, c) => sum + c.article_count, 0), inRegions: regs.reduce((sum, r) => sum + r.article_count, 0),
    zones: [...new Set(regs.map((r) => r.time_zone))],
  });
  fact('times', {
    lastRunInToronto: inToronto(status.body.last_run_at), nextRunInToronto: inToronto(status.body.next_run_at),
    nextRunBeforeInToronto: inToronto(statusBefore.body.next_run_at),
  });

  // ── What a product builds its filters from: a slug of each list, on the articles endpoint ─
  // The region and the category with the most published articles, read from the two lists.
  const region = [...regs].sort((a, b) => b.article_count - a.article_count)[0];
  const inRegion = await product(`/v1/articles?region=${region.slug}&limit=100`, key);
  const held: Record<string, number> = {};
  for (const article of inRegion.json.data as { category: string }[]) held[article.category] = (held[article.category] ?? 0) + 1;
  const category = cats.filter((c) => held[c.slug]).sort((a, b) => held[b.slug] - held[a.slug])[0];
  const route = `/v1/articles?region=${region.slug}&category=${category.slug}`;
  const filtered = await product(route, key);
  fact('filter', {
    region, category, request: `GET ${route}`, status: filtered.status,
    inRegion: { request: `GET /v1/articles?region=${region.slug}`, status: inRegion.status, count: inRegion.json.data.length },
    count: filtered.json.data.length, next_cursor: filtered.json.next_cursor,
    articles: (filtered.json.data as { title: string; category: string; region: string; organization: { name: string } | null }[])
      .map((a) => ({ title: a.title, organization: a.organization?.name ?? null, category: a.category, region: a.region })),
  });
  // A slug neither list holds is refused, and the refusal says where the slugs are.
  fact('unknownRegion', await ask('/v1/articles?region=hamilton', key));
  fact('unknownCategory', await ask('/v1/articles?category=pilates', key));

  // ── No key, and a key with one scope ──────────────────────────────────────────────────────
  fact('noKey', await ask('/v1/status'));
  fact('noKeyEach', await Promise.all(['/v1/categories', '/v1/regions', '/v1/status'].map(async (path) => {
    const answer = await product(path);
    return { request: `GET ${path}`, status: answer.status, code: answer.json?.code ?? null };
  })));
  const events = await issueKey(page, 'Christian Fitness Events', ['events:read']);
  const oneScope = [];
  for (const path of ['/v1/categories', '/v1/regions', '/v1/status', '/v1/articles']) {
    const answer = await product(path, events.key);
    oneScope.push({ request: `GET ${path}`, status: answer.status, code: answer.json?.code ?? null, required_scope: answer.json?.required_scope ?? null });
  }
  fact('oneScope', { key: `${events.key.slice(0, 12)}…`, scopes: ['events:read'], answers: oneScope });

  // ── The contract: the OpenAPI document the API serves ─────────────────────────────────────
  const openapi = await product('/openapi/v1.json');
  const paths = openapi.json?.paths ?? {};
  fact('openapi', {
    status: openapi.status,
    paths: Object.keys(paths).sort(),
    reference: Object.fromEntries(['/v1/categories', '/v1/regions', '/v1/status'].map((path) => [path, {
      summary: paths[path]?.get?.summary ?? paths[path]?.get?.description ?? null,
      responses: Object.keys(paths[path]?.get?.responses ?? {}),
      parameters: (paths[path]?.get?.parameters ?? []).map((p: { name: string }) => p.name),
    }])),
  });

  // ── Context: the admin app reads the same lists ───────────────────────────────────────────
  // API: the endpoints staff can point a product's developers at.
  await api.open();
  await expect(api.rows).toHaveCount(2);
  await api.endpointsHeading.scrollIntoViewIfNeeded();
  const rows = ['/v1/categories', '/v1/regions', '/v1/status'].map((path) => api.endpoint(path));
  await expect(rows[2]).toBeVisible();
  await detailAll(rows, 'api-endpoints', 12);
  fact('endpoints', await Promise.all(rows.map(async (row) => ({ path: await api.pathOf(row), description: words(await row.locator('.endpoint__desc').innerText()) }))));
  await rows[2].click();
  await expect.poll(() => api.pathOf(api.currentEndpoint)).toBe('/v1/status');
  await shot(page, 'api-screen');

  // Articles: the Region and Category menus hold the same names the two lists serve.
  await articles.open();
  await expect(articles.rows.first()).toBeVisible();
  await expect(articles.region.locator('option')).not.toHaveCount(1);
  const optionsOf = async (select: typeof articles.region) => (await select.locator('option').allTextContents()).map(words);
  fact('menus', { region: await optionsOf(articles.region), category: await optionsOf(articles.category) });
  await shot(page, 'articles');

  // The same two choices, made through the screen, on the Published tab.
  await articles.tab('Published').click();
  await expect.poll(() => articles.query().get('status')).toBe('published');
  await articles.region.selectOption(region.slug);
  await expect.poll(() => articles.query().get('region')).toBe(region.slug);
  await articles.category.selectOption(category.slug);
  await expect.poll(() => articles.query().get('category')).toBe(category.slug);
  await expect(articles.rows).toHaveCount(filtered.json.data.length);
  await expect(articles.range).toBeVisible();
  await shot(page, 'articles-filtered');
  await detailAll([articles.region, articles.category], 'menus', 14);
  fact('screen', {
    query: new URL(page.url()).search,
    rows: await articles.rows.count(),
    range: words(await articles.range.innerText()),
    region: words(await articles.region.locator('option:checked').innerText()),
    category: words(await articles.category.locator('option:checked').innerText()),
    titles: (await articles.rows.locator('.table__title').allInnerTexts()).map(words),
  });

  // Overview: the next run staff see is the next run a product is told.
  await overview.open();
  await expect(overview.headline).toBeVisible();
  await expect(overview.statValues).toHaveCount(3);
  await shot(page, 'overview');
  await detail(overview.statusCard, 'status-card', 12);
  const next = overview.statusCard.locator('.stat').filter({ hasText: 'Next run' });
  await detail(next, 'next-run', 16);
  fact('overview', {
    eyebrow: words(await overview.eyebrow.innerText()), headline: words(await overview.headline.innerText()), meta: words(await overview.meta.innerText()),
    stats: (await overview.statusCard.locator('.stat').allInnerTexts()).map(words),
    nextRun: words(await next.locator('.stat__value').innerText()),
  });

  // The status once more, last: what a product reads at the moment staff read Overview.
  fact('statusLast', await ask('/v1/status', key));
  fact('requests', (await stage.hits()).length);
});
