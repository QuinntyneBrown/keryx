import { request } from 'node:http';
import { expect, test } from '@playwright/test';
import { ApiPage } from '../../../frontend/e2e/page-objects/admin/api.page';
import { ArticlesPage } from '../../../frontend/e2e/page-objects/admin/articles.page';
import { SourcesPage } from '../../../frontend/e2e/page-objects/admin/sources.page';
import { addSource, collect, detail, detailAll, fact, frame, issueKey, product, shot, signIn, stage, type Answer } from '../../../tools/video-record/shots';

// Journey 9 · Product reads events and organizations. The "user" of this journey is another
// product: every response the film prints is what the real API answered a request sent to its own
// address with a real key (product(), tools/video-record/shots.ts). The sources, one past event and
// the collection are set up off camera; the admin screens are context. Nothing here is typed:
// facts.js holds what came back.
const HOSTS = ['redeemedrun.example', 'templefit.example', 'covenantcycling.example', 'shepherdstable.example', 'faithfitnessweekly.example', 'tcsn.example'];
const KEPT = ['content-type', 'cache-control'];
const DAY = 86_400_000;

/** One answer as the film prints it: the request line, the status, two headers and the body. */
const told = (route: string, answer: Answer) => ({
  request: `GET ${route}`,
  status: answer.status,
  headers: Object.fromEntries(KEPT.filter((name) => name in answer.headers).map((name) => [name, answer.headers[name]])),
  body: answer.json,
});
const ask = async (route: string, key?: string) => told(route, await product(route, key));
const words = (text: string) => text.replace(/\s+/g, ' ').trim();
/** Midnight UTC, `days` from now: a range a product would send. */
const midnight = (days: number) => `${new Date(Date.now() + days * DAY).toISOString().slice(0, 10)}T00:00:00Z`;

/** The feed exactly as the stand-in site serves it, asked for on the stage's world port as Keryx's fetcher would reach it. */
const feedOf = (host: string, path: string) => new Promise<string>((done, fail) => {
  const port = 5400 + stage.n;
  request({ host: '127.0.0.1', port, path, headers: { host } }, (response) => {
    let text = '';
    response.setEncoding('utf8');
    response.on('data', (chunk) => { text += chunk; });
    response.on('end', () => done(text));
  }).on('error', fail).end();
});
const tag = (item: string, name: string) => item.match(new RegExp(`<${name}>([^<]*)</${name}>`))?.[1] ?? null;

interface EventView { id: string; title: string; starts_at: string; ends_at: string | null; time_zone: string; place_name: string; region: string; organization: { id: string; name: string } | null; url: string; article_id: string | null }
interface OrganizationView { id: string; name: string; kind: string; region: string; website_url: string | null; article_count: number }
const brief = (e: EventView) => ({ title: e.title, starts_at: e.starts_at, place_name: e.place_name, region: e.region, organization: e.organization?.name ?? null });

// An event three days gone, published by a site that keeps its news up: Keryx stores it, a list of upcoming events leaves it out.
const PAST = {
  slug: 'harvest-fun-run', hours: 4, title: 'Harvest fun run brings 60 church runners to High Park',
  summary: 'The Redeemed Run Club harvest 5K in Toronto: a fitness run for every pace, with prayer at the finish.',
  event: { inDays: -3, at: '09:00', hours: 2, place: 'High Park, Toronto' },
};

test('journey 9: product reads events and organizations', async ({ page }) => {
  const api = new ApiPage(page);
  const articles = new ArticlesPage(page);
  const sources = new SourcesPage(page);

  // ── Off camera: staff sign in, six healthy sources, one past event, one collection, the key ──
  await frame(page, 'XL');
  await signIn(page, 'staff', '/api');
  await api.heading.waitFor();
  fact('pastItem', await stage.site('redeemedrun.example', { addItem: PAST }));
  for (const host of HOSTS) await addSource(page, host);
  const run = await collect(page);
  fact('run', { id: run.id, outcome: run.outcome, added: run['added'], sources_ok: run['sources_ok'], sources_total: run['sources_total'] });
  const { key } = await issueKey(page, 'Christian Fitness');
  fact('key', `${key.slice(0, 12)}…`);
  fact('scopes', ['articles:read', 'events:read', 'sources:read']);
  fact('now', new Date().toISOString());

  // ── What the sites publish: the event fields of each item that has them ──────────────────
  const sites = await stage.sites();
  fact('siteEvents', Object.entries(sites).flatMap(([host, site]) => site.items.filter((item) => item.event).map((item) => ({ host, organization: site.organization, slug: item.slug, title: item.title, ...item.event }))));
  const xml = await feedOf('redeemedrun.example', new URL(sites['redeemedrun.example'].feed).pathname);
  const item = xml.split('<item>').find((part) => part.includes('/news/redeemer-5k')) ?? '';
  fact('published', { feed: sites['redeemedrun.example'].feed, title: tag(item, 'title'), startdate: tag(item, 'ev:startdate'), enddate: tag(item, 'ev:enddate'), location: tag(item, 'ev:location') });

  // ── The events list ───────────────────────────────────────────────────────────────────────
  const events = await ask('/v1/events', key);
  fact('events', events);
  const list = events.body.data as EventView[];
  fact('eventsBrief', { count: list.length, next_cursor: events.body.next_cursor, fields: Object.keys(list[0] ?? {}), items: list.map(brief),
    ordered: list.every((e, i) => i === 0 || list[i - 1].starts_at <= e.starts_at), allUpcoming: list.every((e) => new Date(e.starts_at).getTime() > Date.now()) });
  const fiveK = list.find((e) => e.url.includes('redeemer-5k'));
  fact('fiveK', fiveK ?? null);
  if (fiveK?.article_id) {
    const article = await product(`/v1/articles/${fiveK.article_id}`, key);
    fact('fiveKArticle', { request: `GET /v1/articles/${fiveK.article_id}`, status: article.status, title: article.json?.title ?? null, url: article.json?.url ?? null });
  }

  // ── Filters: a range, a region, an organization ───────────────────────────────────────────
  const orgs = await ask('/v1/organizations', key);
  fact('organizations', orgs);
  const orgList = orgs.body.data as OrganizationView[];
  const covenant = orgList.find((o) => o.name === 'Covenant Cycling');
  const from = midnight(14);
  const to = midnight(30);
  const filters: Record<string, unknown>[] = [];
  for (const route of [`/v1/events?from=${from}&to=${to}`, '/v1/events?region=oakville', `/v1/events?org=${covenant?.id}`, '/v1/events?region=mississauga']) {
    const answer = await product(route, key);
    filters.push({ request: `GET ${route}`, status: answer.status, titles: (answer.json?.data as EventView[] | undefined)?.map((e) => e.title) ?? [], starts: (answer.json?.data as EventView[] | undefined)?.map((e) => e.starts_at) ?? [] });
  }
  fact('filters', filters);
  fact('badRange', await ask(`/v1/events?from=${to}&to=${from}`, key));

  // ── The past event: stored, with its article, but not listed as upcoming ─────────────────
  const [past] = await stage.sql(`select e."PublicId", e."Title", e."StartsAtUtc"::text, e."PlaceName" from "Events" e where e."Title" like 'Harvest fun run%'`);
  fact('pastRow', past ?? null);
  const servedArticles = await product('/v1/articles?limit=100', key);
  const pastArticle = (servedArticles.json?.data as { id: string; title: string; status?: string }[] | undefined)?.find((a) => a.title.startsWith('Harvest fun run'));
  fact('pastArticle', pastArticle ? { id: pastArticle.id, title: pastArticle.title } : null);
  fact('pastListed', list.some((e) => e.title.startsWith('Harvest fun run')));
  if (past) {
    const read = await product(`/v1/events/${past[0]}`, key);
    fact('pastRead', { request: `GET /v1/events/${past[0]}`, status: read.status, starts_at: read.json?.starts_at ?? null, title: read.json?.title ?? null, place_name: read.json?.place_name ?? null, article_id: read.json?.article_id ?? null });
  }

  // ── Organizations and sources ─────────────────────────────────────────────────────────────
  fact('orgsBrief', orgList.map((o) => ({ name: o.name, kind: o.kind, region: o.region, website_url: o.website_url, article_count: o.article_count })));
  fact('orgFields', Object.keys(orgList[0] ?? {}));
  fact('kindFilter', await ask('/v1/organizations?kind=gym', key));
  const src = await ask('/v1/sources', key);
  fact('sources', src);
  fact('sourceFields', Object.keys(src.body.data?.[0] ?? {}));
  fact('sourcesText', { hasFeedAddress: JSON.stringify(src.body).includes('/feed'), hasHealth: /healthy|failing|status|health/i.test(JSON.stringify(src.body)), hasQueryText: JSON.stringify(src.body).includes('near:') });

  // ── A key that may read articles only ─────────────────────────────────────────────────────
  const narrow = await issueKey(page, 'Christian Fitness Articles', ['articles:read']);
  const refused = [];
  for (const path of ['/v1/events', '/v1/organizations', '/v1/sources', '/v1/articles?limit=1']) {
    const answer = await product(path, narrow.key);
    refused.push({ request: `GET ${path}`, status: answer.status, code: answer.json?.code ?? null, required_scope: answer.json?.required_scope ?? null, title: answer.json?.title ?? null });
  }
  fact('narrow', { key: `${narrow.key.slice(0, 12)}…`, scopes: ['articles:read'], answers: refused });

  // ── The contract: what the OpenAPI document says of the three lists ───────────────────────
  const openapi = await product('/openapi/v1.json');
  const paths = openapi.json?.paths ?? {};
  fact('openapi', Object.fromEntries(['/v1/events', '/v1/events/{id}', '/v1/organizations', '/v1/organizations/{id}', '/v1/sources'].map((path) => [path, {
    summary: paths[path]?.get?.summary ?? null,
    parameters: (paths[path]?.get?.parameters ?? []).map((p: { name: string }) => p.name),
    responses: Object.keys(paths[path]?.get?.responses ?? {}),
    security: paths[path]?.get?.security ?? null,
  }])));

  // ── Context: what staff see ───────────────────────────────────────────────────────────────
  // API: the endpoints of this journey.
  await api.open();
  await expect(api.rows).toHaveCount(2);
  await api.endpointsHeading.scrollIntoViewIfNeeded();
  const rows = ['/v1/events', '/v1/events/{id}', '/v1/organizations', '/v1/organizations/{id}', '/v1/sources'].map((path) => api.endpoint(path));
  await expect(rows[4]).toBeVisible();
  await rows[0].click();
  await expect.poll(() => api.pathOf(api.currentEndpoint)).toBe('/v1/events');
  await detailAll(rows, 'api-endpoints', 12);
  fact('endpoints', await Promise.all(rows.map(async (row) => ({ path: await api.pathOf(row), description: words(await row.locator('.endpoint__desc').innerText()) }))));
  await shot(page, 'api-screen');

  // Articles: the article the 5K event came from, open in its panel.
  await articles.open();
  await expect(articles.rows.first()).toBeVisible();
  await shot(page, 'articles');
  // Staff find it as they would: by searching its title.
  await articles.search.pressSequentially('Redeemer 5K');
  await expect.poll(() => articles.query().get('q')).toBe('Redeemer 5K');
  await expect(articles.rows).toHaveCount(1);
  await articles.row(0).title.click();
  await expect(articles.panelTitle).toContainText('Redeemer 5K');
  await shot(page, 'article-5k');
  await detail(articles.detail, 'article-5k-panel', 0);
  fact('panel', { id: words(await articles.panelId.innerText()), title: words(await articles.panelTitle.innerText()), terms: (await articles.panelTerms.allInnerTexts()).map(words), values: (await articles.panelValues.allInnerTexts()).map(words) });

  // Sources: what staff see of each source, health included.
  await sources.open();
  await expect(sources.rows).toHaveCount(HOSTS.length + 1);
  await shot(page, 'sources');
  await detail(sources.table, 'sources-table', 8);
  fact('sourcesScreen', { columns: (await sources.columns.allInnerTexts()).map(words), rows: (await sources.rows.allInnerTexts()).map(words) });
});
