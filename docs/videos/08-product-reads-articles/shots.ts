import http from 'node:http';
import https from 'node:https';
import zlib from 'node:zlib';
import { expect, test } from '@playwright/test';
import { ApiPage } from '../../../frontend/e2e/page-objects/admin/api.page';
import { ArticlesPage } from '../../../frontend/e2e/page-objects/admin/articles.page';
import { addSource, adminGet, collect, detail, detailAll, fact, frame, issueKey, product, shot, signIn, stage, type Answer } from '../../../tools/video-record/shots';

// Journey 8 · Product reads articles. The "user" of this journey is another product, Christian
// Fitness: every response the film prints is what the real API answered a request sent to its own
// address with a real key (product(), tools/video-record/shots.ts). The six healthy stand-in sites,
// the collection and the key are set up off camera; the admin screens are context only. Nothing
// here is typed: facts.js holds what came back.
const HOSTS = ['redeemedrun.example', 'templefit.example', 'covenantcycling.example', 'shepherdstable.example', 'faithfitnessweekly.example', 'tcsn.example'];
const KEPT = ['content-type', 'content-encoding', 'cache-control', 'etag', 'ratelimit-limit', 'ratelimit-remaining', 'ratelimit-reset', 'www-authenticate', 'content-length'];

interface Summary { id: string; title: string; organization: { id: string; name: string } | null; category: string; region: string; published_at: string | null; url: string; summary: string }

/** One answer as the film prints it: the request line, the status, the headers a product reads, and the body. */
const told = (route: string, answer: Answer) => ({
  request: `GET ${route}`,
  status: answer.status,
  headers: Object.fromEntries(KEPT.filter((name) => name in answer.headers).map((name) => [name, answer.headers[name]])),
  bytes: answer.text.length,
  body: answer.json,
});
/** A cursor is opaque and long: the film prints its first characters. */
const short = (cursor: string | null) => (cursor ? `${cursor.slice(0, 16)}…` : null);
const brief = (a: Summary) => ({ id: a.id, title: a.title, organization: a.organization?.name ?? null, category: a.category, region: a.region, published_at: a.published_at });
const words = (text: string) => text.replace(/\s+/g, ' ').trim();

test('journey 8: product reads articles', async ({ page }) => {
  const api = new ApiPage(page);
  const articles = new ArticlesPage(page);

  // ── Off camera: staff sign in, add the six healthy sites, collect once, issue the key ──────
  await frame(page, 'XL');
  await signIn(page, 'staff', '/api');
  await api.heading.waitFor();
  for (const host of HOSTS) await addSource(page, host);
  const run = await collect(page);
  fact('run', { outcome: run.outcome, added: run['added'], sources_ok: run['sources_ok'], sources_total: run['sources_total'] });
  const counts = await adminGet<{ all: number; published: number; needs_review: number; hidden: number }>(page, '/admin/v1/articles/counts');
  fact('counts', counts);
  const { key } = await issueKey(page, 'Christian Fitness');
  const prefix = `${key.slice(0, 12)}…`;
  fact('key', prefix);
  fact('scopes', ['articles:read', 'events:read', 'sources:read']);

  // ── Context, before any product call: the API screen ──────────────────────────────────────
  // API: the base address and the two articles endpoints staff point a product's developers at.
  await api.open();
  await expect(api.rows).toHaveCount(1);
  await expect(api.baseUrl).toBeVisible();
  await shot(page, 'api-screen');
  await detailAll([api.baseUrlCaption, api.baseUrl], 'api-base', 16);
  fact('base', { caption: words(await api.baseUrlCaption.innerText()), url: words(await api.baseUrl.innerText()) });
  await api.endpointsHeading.scrollIntoViewIfNeeded();
  const rows = ['/v1/articles', '/v1/articles/{id}'].map((path) => api.endpoint(path));
  await expect(rows[1]).toBeVisible();
  await detailAll(rows, 'api-endpoints', 12);
  fact('endpoints', await Promise.all(rows.map(async (row) => ({ path: await api.pathOf(row), description: words(await row.locator('.endpoint__desc').innerText()) }))));
  fact('clients', (await api.products.allInnerTexts()).map(words));

  // ── The list, three at a time, following the cursor to the end ────────────────────────────
  const pages: { request: string; status: number; count: number; next_cursor: string | null; articles: ReturnType<typeof brief>[] }[] = [];
  let cursor: string | null = null;
  let first: Answer | null = null;
  do {
    const route = `/v1/articles?limit=3${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`;
    const answer = await product(route, key);
    expect(answer.status).toBe(200);
    first ??= answer;
    pages.push({ request: `GET /v1/articles?limit=3${cursor ? `&cursor=${short(cursor)}` : ''}`, status: answer.status, count: answer.json.data.length, next_cursor: short(answer.json.next_cursor), articles: answer.json.data.map(brief) });
    cursor = answer.json.next_cursor;
  } while (cursor && pages.length < 20);
  const all = pages.flatMap((p) => p.articles);
  fact('firstPage', { ...told('/v1/articles?limit=3', first!), body: { data: first!.json.data.map(brief), next_cursor: short(first!.json.next_cursor) } });
  fact('pages', pages.map(({ request, status, count, next_cursor }) => ({ request, status, count, next_cursor })));
  fact('paging', {
    pages: pages.length, total: all.length, distinct: new Set(all.map((a) => a.id)).size,
    newestFirst: all.every((a, i) => i === 0 || (a.published_at ?? '') <= (all[i - 1].published_at ?? '')),
    lastCursor: pages.at(-1)!.next_cursor,
  });
  const whole = await product('/v1/articles', key);
  fact('defaultLimit', { request: 'GET /v1/articles', status: whole.status, count: whole.json.data.length, next_cursor: whole.json.next_cursor });

  // ── Filters, each with a value the data really holds ──────────────────────────────────────
  const list = whole.json.data as Summary[];
  const tally = (pick: (a: Summary) => string | undefined) => {
    const seen: Record<string, number> = {};
    for (const a of list) { const k = pick(a); if (k) seen[k] = (seen[k] ?? 0) + 1; }
    return Object.entries(seen).sort((a, b) => b[1] - a[1]);
  };
  const region = tally((a) => a.region)[0][0];
  const category = tally((a) => a.category)[0][0];
  const orgEntry = tally((a) => a.organization?.id)[0][0];
  const orgName = list.find((a) => a.organization?.id === orgEntry)!.organization!.name;
  const since = list[Math.min(3, list.length - 1)].published_at!;
  const filters: Record<string, unknown> = {};
  for (const [name, query] of [['region', `region=${region}`], ['category', `category=${category}`], ['org', `org=${orgEntry}`], ['since', `since=${since}`], ['together', `region=${region}&category=${category}`]] as const) {
    // A time's '+' must be escaped in a query string, as any product would.
    const answer = await product(`/v1/articles?${query.replace(/\+/g, '%2B')}`, key);
    if (answer.status !== 200) throw new Error(`${query} answered ${answer.status}: ${answer.text}`);
    const data = answer.json.data as Summary[];
    filters[name] = { request: `GET /v1/articles?${query}`, status: answer.status, count: data.length, articles: data.map(brief) };
  }
  fact('filters', { region, category, org: { id: orgEntry, name: orgName }, since, results: filters, total: list.length });

  // ── One article: the list fields and more; its url is the source's own page ───────────────
  const details = [] as { id: string; title: string; sources: { name: string; url: string }[]; url: string; tags: string[]; event_id: string | null }[];
  for (const a of list) details.push((await product(`/v1/articles/${a.id}`, key)).json);
  // The article two sources reported (Redeemed Run Club and the network that reposted it), if any.
  const shared = details.find((d) => (d.sources ?? []).length > 1) ?? details[0];
  const one = await product(`/v1/articles/${shared.id}`, key);
  fact('article', told(`/v1/articles/${shared.id}`, one));
  fact('articleFields', { list: Object.keys(list[0]), detail: Object.keys(one.json) });
  fact('urls', details.map((d) => ({ id: d.id, url: d.url, host: new URL(d.url).host, sourceHosts: (d.sources ?? []).map((s) => new URL(s.url).host) })));
  fact('withEvent', details.filter((d) => d.event_id).length);
  fact('multiSource', details.filter((d) => (d.sources ?? []).length > 1).map((d) => ({ id: d.id, title: d.title, sources: d.sources })));

  // An unknown id, and articles that are held or hidden: the same 404.
  fact('unknown', told('/v1/articles/art_000000000000', await product('/v1/articles/art_000000000000', key)));
  const held = await adminGet<{ items: { id: string; title: string; status: string }[] }>(page, '/admin/v1/articles?status=needs_review&page=1&page_size=5');
  const hidden = await adminGet<{ items: { id: string; title: string; status: string }[] }>(page, '/admin/v1/articles?status=hidden&page=1&page_size=5');
  const notServed = [] as { status: string; title: string; request: string; answer: number; code: string | null; body: unknown }[];
  for (const item of [held.items[0], hidden.items[0]].filter(Boolean)) {
    const answer = await product(`/v1/articles/${item.id}`, key);
    const { trace_id: _trace, ...rest } = answer.json ?? {};
    notServed.push({ status: item.status, title: item.title, request: `GET /v1/articles/${item.id}`, answer: answer.status, code: answer.json?.code ?? null, body: rest });
  }
  const { trace_id: _t, ...unknownRest } = (await product('/v1/articles/art_000000000000', key)).json ?? {};
  fact('notServed', { answers: notServed, sameBody: notServed.every((n) => JSON.stringify(n.body) === JSON.stringify(unknownRest)) });

  // ── Caching: an ETag, a private minute, and 304 for the same content ──────────────────────
  // Each read is sent twice: once plainly, then with the first answer's ETag in If-None-Match.
  const conditional = async (route: string) => {
    const fresh = await product(route, key);
    const again = await product(route, key, { 'If-None-Match': fresh.headers['etag'] });
    return {
      request: `GET ${route}`, status: fresh.status, etag: fresh.headers['etag'], cacheControl: fresh.headers['cache-control'],
      nextCursor: fresh.json?.next_cursor === undefined ? undefined : short(fresh.json.next_cursor),
      again: { ifNoneMatch: fresh.headers['etag'], status: again.status, etag: again.headers['etag'] ?? null, bodyBytes: again.text.length },
    };
  };
  fact('cache', {
    article: await conditional(`/v1/articles/${shared.id}`),
    lastPage: await conditional('/v1/articles'),
    pagedList: await conditional('/v1/articles?limit=3'),
  });
  // The cursor's text is protected afresh on every read; the page, and so its ETag, stay the same.
  const reads = [await product('/v1/articles?limit=3', key), await product('/v1/articles?limit=3', key)];
  fact('cursorReads', {
    reads: reads.map((r) => ({ status: r.status, etag: r.headers['etag'], next_cursor: short(r.json.next_cursor) })),
    sameEtag: reads[0].headers['etag'] === reads[1].headers['etag'],
    sameCursor: reads[0].json.next_cursor === reads[1].json.next_cursor,
  });

  // ── The rate limit, as headers on every success (the limit itself is not hit) ─────────────
  const limited = await product('/v1/articles?limit=1', key);
  fact('rate', { request: 'GET /v1/articles?limit=1', status: limited.status, limit: limited.headers['ratelimit-limit'] ?? null, remaining: limited.headers['ratelimit-remaining'] ?? null, reset: limited.headers['ratelimit-reset'] ?? null });

  // ── Compression of a body over 1 KB (L2-086 AC5) ──────────────────────────────────────────
  // fetch() decompresses on its own, so the bytes on the wire are read with node:http instead.
  const wire = (route: string, acceptEncoding?: string) => new Promise<{ status: number; contentEncoding: string | null; vary: string | null; bytes: number; decoded: number }>((resolve, reject) => {
    const url = new URL(`${stage.api}${route}`);
    const request = (url.protocol === 'https:' ? https : http).get(url, { headers: { Authorization: `Bearer ${key}`, ...(acceptEncoding ? { 'Accept-Encoding': acceptEncoding } : {}) }, rejectUnauthorized: false, timeout: 10_000 }, (response) => {
      const chunks: Buffer[] = [];
      response.on('data', (chunk: Buffer) => chunks.push(chunk));
      response.on('end', () => {
        const body = Buffer.concat(chunks);
        const encoding = (response.headers['content-encoding'] as string | undefined) ?? null;
        const decoded = encoding === 'br' ? zlib.brotliDecompressSync(body) : encoding === 'gzip' ? zlib.gunzipSync(body) : body;
        resolve({ status: response.statusCode ?? 0, contentEncoding: encoding, vary: (response.headers['vary'] as string | undefined) ?? null, bytes: body.length, decoded: decoded.length });
      });
    });
    request.on('timeout', () => request.destroy(new Error(`${route} timed out`)));
    request.on('error', reject);
  });
  fact('compression', {
    request: 'GET /v1/articles',
    plain: await wire('/v1/articles'),
    brotli: { acceptEncoding: 'gzip, br', ...(await wire('/v1/articles', 'gzip, br')) },
    gzip: { acceptEncoding: 'gzip', ...(await wire('/v1/articles', 'gzip')) },
  });

  // ── Refusals: a ProblemDetails body with a code to branch on ──────────────────────────────
  const strip = (answer: Answer, route: string) => ({ ...told(route, answer), traceId: Boolean(answer.json?.trace_id) });
  fact('noKey', strip(await product('/v1/articles'), '/v1/articles'));
  fact('badLimit', strip(await product('/v1/articles?limit=500', key), '/v1/articles?limit=500'));
  fact('badCursor', strip(await product('/v1/articles?cursor=not-a-keryx-cursor', key), '/v1/articles?cursor=not-a-keryx-cursor'));
  fact('badRegion', strip(await product('/v1/articles?region=hamilton', key), '/v1/articles?region=hamilton'));
  const events = await issueKey(page, 'Christian Fitness Events', ['events:read']);
  fact('eventsKey', { key: `${events.key.slice(0, 12)}…`, scopes: ['events:read'] });
  fact('noScope', strip(await product('/v1/articles', events.key), '/v1/articles'));

  // ── The contract: the OpenAPI document the API serves ─────────────────────────────────────
  const openapi = await product('/openapi/v1.json');
  const paths = openapi.json?.paths ?? {};
  const listOp = paths['/v1/articles']?.get ?? {};
  const oneOp = paths['/v1/articles/{id}']?.get ?? {};
  fact('openapi', {
    request: 'GET /openapi/v1.json', status: openapi.status,
    paths: Object.keys(paths).sort(),
    articles: Object.keys(paths).filter((p) => p.startsWith('/v1/articles')),
    list: {
      summary: listOp.summary ?? listOp.description ?? null,
      parameters: (listOp.parameters ?? []).map((p: { name: string; schema?: Record<string, unknown> }) => ({ name: p.name, ...(p.schema ? Object.fromEntries(['type', 'format', 'minimum', 'maximum', 'default'].filter((k) => k in p.schema!).map((k) => [k, p.schema![k]])) : {}) })),
      responses: Object.keys(listOp.responses ?? {}),
    },
    one: { summary: oneOp.summary ?? oneOp.description ?? null, responses: Object.keys(oneOp.responses ?? {}) },
  });

  // ── Context: the admin app ────────────────────────────────────────────────────────────────
  // Articles, Published tab: what staff see is what a product is served.
  await articles.open();
  await expect(articles.rows.first()).toBeVisible();
  await articles.tab('Published').click();
  await expect.poll(() => articles.query().get('status')).toBe('published');
  await expect(articles.rows).toHaveCount(Math.min(counts.published, 10));
  await expect(articles.range).toBeVisible();
  await shot(page, 'articles-published');
  await detailAll([articles.tabs.first(), articles.tabs.last()], 'tabs', 14);
  fact('published', {
    tabs: (await articles.tabs.allInnerTexts()).map(words),
    rows: await articles.rows.count(),
    range: words(await articles.range.innerText()),
    titles: (await articles.rows.locator('.table__title').allInnerTexts()).map(words),
  });
  const shown = (await articles.rows.locator('.table__title').allInnerTexts()).map(words);
  fact('servedOfShown', { shown: shown.length, served: shown.filter((t) => all.some((a) => words(a.title) === t)).length, missing: shown.filter((t) => !all.some((a) => words(a.title) === t)) });

  // What the six sites were asked: Keryx keeps a link, and the product follows it to the source.
  fact('requests', (await stage.hits()).length);
});
