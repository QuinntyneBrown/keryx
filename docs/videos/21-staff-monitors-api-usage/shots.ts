import { expect, test } from '@playwright/test';
import { ApiPage } from '../../../frontend/e2e/page-objects/admin/api.page';
import { addSource, adminGet, collect, detail, fact, frame, issueKey, product, shot, signIn, stage, type Size } from '../../../tools/video-record/shots';

// Journey 21 · Staff monitors API usage. Everything here is the real system on a recording stage:
// two products' keys send real requests to the API's own address (product(), tools/video-record/
// shots.ts), the API counts them in memory and flushes them to the stage's database on its own
// 60-second timer (ApiUsageFlushService), and the API screen reads them back. The sites, the
// collection and the keys are set up off camera; every number the film prints is in facts.js.
const HOSTS = ['redeemedrun.example', 'templefit.example', 'covenantcycling.example', 'shepherdstable.example', 'faithfitnessweekly.example', 'tcsn.example'];
const PRODUCTS = ['Christian Fitness', 'Parish Bulletin'] as const;
type ProductName = (typeof PRODUCTS)[number];
const words = (text: string) => text.replace(/\s+/g, ' ').trim();

test('journey 21: staff monitors API usage', async ({ page }) => {
  const api = new ApiPage(page);

  // ── Off camera: staff sign in, add the six healthy sites, collect once, issue two keys ─────
  await frame(page, 'XL');
  await signIn(page, 'staff', '/api');
  await api.heading.waitFor();
  for (const host of HOSTS) await addSource(page, host);
  const run = await collect(page);
  fact('run', { outcome: run.outcome, added: run['added'] });
  const keys = {} as Record<ProductName, string>;
  for (const name of PRODUCTS) keys[name] = (await issueKey(page, name)).key;
  fact('keys', Object.fromEntries(PRODUCTS.map((name) => [name, `${keys[name].slice(0, 12)}…`])));

  // Every request this film sends, by product and by status, so the film can set them beside what
  // Keryx counted. Nothing else calls /v1 on this stage.
  const sent: Record<string, Record<string, number>> = { 'Christian Fitness': {}, 'Parish Bulletin': {}, 'no valid key': {} };
  const byRoute: Record<string, Record<string, number>> = { 'Christian Fitness': {}, 'Parish Bulletin': {} };
  const call = async (who: ProductName | 'no valid key', route: string, template = route) => {
    const answer = await product(route, who === 'no valid key' ? 'kx_live_notakey0000000000000000000000' : keys[who]);
    sent[who][answer.status] = (sent[who][answer.status] ?? 0) + 1;
    if (who !== 'no valid key') byRoute[who][template] = (byRoute[who][template] ?? 0) + 1;
    return answer;
  };
  const flushed = async () => Number((await stage.sql(`select coalesce(sum("Requests"), 0) from "ApiUsageHours"`))[0][0]);

  // The ids a product would read one by one, from the lists. These three calls count too, and the
  // API's next flush saves them: that flush marks the start of a fresh minute of the timer.
  const articles = (await call('Christian Fitness', '/v1/articles?limit=20', '/v1/articles')).json.data.map((a: { id: string }) => a.id) as string[];
  const events = (await call('Christian Fitness', '/v1/events?limit=20', '/v1/events')).json.data.map((e: { id: string }) => e.id) as string[];
  const organizations = (await call('Christian Fitness', '/v1/organizations?limit=20', '/v1/organizations')).json.data.map((o: { id: string }) => o.id) as string[];
  fact('catalogue', { articles: articles.length, events: events.length, organizations: organizations.length });
  // The API flushes usage every 60 s by its own timer: this waits, polling the database, for it.
  await expect.poll(flushed, { timeout: 90_000, intervals: [500] }).toBe(3);

  // The API screen right after that flush, before the traffic below.
  await api.open();
  await expect(api.rows).toHaveCount(2);
  await expect(api.statValues.first()).toHaveText('3');
  await shot(page, 'api-before');
  fact('before', { stats: (await api.statValues.allInnerTexts()).map(words), cells: await api.usageCells() });

  // ── The traffic: Christian Fitness reads a lot, Parish Bulletin a little; some 4xx ─────────
  const started = Date.now();
  for (let i = 0; i < 60; i++) await call('Christian Fitness', `/v1/articles?limit=${(i % 5) + 5}`, '/v1/articles');
  for (let i = 0; i < 60; i++) await call('Christian Fitness', `/v1/articles/${articles[i % articles.length]}`, '/v1/articles/{id}');
  for (let i = 0; i < 40; i++) await call('Christian Fitness', '/v1/events?limit=10', '/v1/events');
  for (let i = 0; i < 20; i++) await call('Christian Fitness', `/v1/events/${events[i % events.length]}`, '/v1/events/{id}');
  for (let i = 0; i < 25; i++) await call('Christian Fitness', '/v1/organizations?limit=10', '/v1/organizations');
  for (let i = 0; i < 15; i++) await call('Christian Fitness', `/v1/organizations/${organizations[i % organizations.length]}`, '/v1/organizations/{id}');
  for (let i = 0; i < 15; i++) await call('Christian Fitness', '/v1/categories', '/v1/categories');
  for (let i = 0; i < 10; i++) await call('Christian Fitness', '/v1/regions', '/v1/regions');
  for (let i = 0; i < 10; i++) await call('Christian Fitness', '/v1/status', '/v1/status');
  // A product's mistakes: a limit out of range, an id that does not exist.
  let badLimit = null, unknown = null;
  for (let i = 0; i < 8; i++) badLimit = await call('Christian Fitness', '/v1/articles?limit=500', '/v1/articles');
  for (let i = 0; i < 4; i++) unknown = await call('Christian Fitness', '/v1/articles/art_missing', '/v1/articles/{id}');
  for (let i = 0; i < 30; i++) await call('Parish Bulletin', '/v1/articles?limit=5', '/v1/articles');
  for (let i = 0; i < 20; i++) await call('Parish Bulletin', '/v1/events?limit=5', '/v1/events');
  for (let i = 0; i < 5; i++) await call('Parish Bulletin', '/v1/status', '/v1/status');
  for (let i = 0; i < 3; i++) await call('Parish Bulletin', '/v1/events?limit=0', '/v1/events');
  for (let i = 0; i < 2; i++) await call('Parish Bulletin', '/v1/events/evt_missing', '/v1/events/{id}');
  // A key Keryx never issued: refused, and counted for no one.
  let stranger = null;
  for (let i = 0; i < 5; i++) stranger = await call('no valid key', '/v1/articles');
  const seconds = Math.round((Date.now() - started) / 100) / 10;
  const total = (who: string) => Object.values(sent[who]).reduce((a, b) => a + b, 0);
  fact('sent', Object.fromEntries(Object.keys(sent).map((who) => [who, { total: total(who), byStatus: sent[who] }])));
  fact('byRoute', byRoute);
  fact('seconds', seconds);
  const problem = (answer: typeof badLimit) => ({ status: answer!.status, type: answer!.headers['content-type'], code: answer!.json?.code ?? null, detail: answer!.json?.detail ?? answer!.json?.title ?? null, errors: answer!.json?.errors ?? null });
  fact('refusals', { badLimit: problem(badLimit), unknown: problem(unknown), stranger: { status: stranger!.status, code: stranger!.json?.code ?? null } });

  // Counted in memory until the next flush: the screen still shows only the three calls.
  await api.open();
  await expect(api.statValues.first()).toHaveText('3');
  await shot(page, 'api-unflushed');
  await detail(api.usage, 'usage-unflushed', 12);
  fact('unflushed', { stats: (await api.statValues.allInnerTexts()).map(words), cells: await api.usageCells(), inDatabase: await flushed() });

  // The next tick of the API's 60-second timer saves everything counted (polled, not slept).
  const expected = total('Christian Fitness') + total('Parish Bulletin');
  await expect.poll(flushed, { timeout: 90_000, intervals: [500] }).toBe(expected);
  fact('flushedAfterSeconds', Math.round((Date.now() - started) / 1000));

  // ── The API screen after the flush ─────────────────────────────────────────────────────────
  await api.open();
  await expect(api.statValues.first()).toHaveText(expected.toLocaleString('en-CA'));
  await shot(page, 'api-after');
  await detail(api.usage, 'usage-after', 12);
  await detail(api.table, 'consumers-after', 12);
  fact('labels', (await api.statLabels.allInnerTexts()).map(words));
  fact('after', { stats: (await api.statValues.allInnerTexts()).map(words), products: (await api.products.allInnerTexts()).map(words), cells: await api.usageCells() });
  fact('columns', (await api.columns.allInnerTexts()).map(words));
  fact('base', { caption: words(await api.baseUrlCaption.innerText()), url: words(await api.baseUrl.innerText()) });

  // The same numbers as the API serves them to the screen.
  fact('usageApi', await adminGet(page, '/admin/v1/api-usage'));
  const clients = await adminGet<{ items: Record<string, unknown>[]; total: number; page: number; page_size: number }>(page, '/admin/v1/api-clients');
  fact('clientsApi', { total: clients.total, page_size: clients.page_size, items: clients.items.map(({ product_name, key_prefix, requests_24h, errors_24h, error_rate, last_call_at }) => ({ product_name, key_prefix, requests_24h, errors_24h, error_rate, last_call_at })) });

  // What is stored: one row per client per hour, counts only (L2-037 AC4).
  fact('columnsStored', (await stage.sql(`select column_name from information_schema.columns where table_name = 'ApiUsageHours' order by ordinal_position`)).map(([name]) => name));
  fact('hours', (await stage.sql(`select c."ProductName", to_char(h."HourStart" at time zone 'UTC', 'YYYY-MM-DD HH24:MI'), h."Requests", h."Errors", h."LatencyBucketCounts" from "ApiUsageHours" h join "ApiClients" c on c."Id" = h."ClientId" order by c."ProductName", h."HourStart"`))
    .map(([product, hour, requests, errors, buckets]) => ({ product, hour, requests: Number(requests), errors: Number(errors), buckets })));
  fact('window', (await stage.sql(`select to_char(date_trunc('hour', now() at time zone 'UTC') - interval '23 hours', 'YYYY-MM-DD HH24:MI'), to_char(date_trunc('hour', now() at time zone 'UTC'), 'YYYY-MM-DD HH24:MI')`))[0]);

  // ── The screen at four widths ──────────────────────────────────────────────────────────────
  for (const size of ['XS', 'M', 'L'] as Size[]) {
    await frame(page, size);
    await api.open();
    await expect(api.statValues.first()).toHaveText(expected.toLocaleString('en-CA'));
    await shot(page, `api-after-${size.toLowerCase()}`);
  }
  await frame(page, 'XS');
  await detail(api.usage, 'usage-xs', 12);
});
