import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { RunsPage } from '../../../frontend/e2e/page-objects/admin/runs.page';
import { addSource, adminCall, adminGet, collect, detail, fact, frame, issueKey, product, shot, signIn, stage, type Span } from '../../../tools/video-record/shots';

// Journey 25 · Operator observes the system. The "user" of this journey is an operator reading
// what the API and the worker export over OTLP. The stage's collector (tools/video-record/stage/
// telemetry.mjs) stands in for the operator's own, such as an OpenTelemetry Collector: it keeps
// what it received, and everything printed here is read back from it with stage.telemetry().
// The work that makes the telemetry (sources, a collection, a key, product requests) is set up
// off camera; the Runs screen shows the run the trace covers.
const HOSTS = ['redeemedrun.example', 'templefit.example', 'covenantcycling.example', 'shepherdstable.example', 'faithfitnessweekly.example',
  'tcsn.example', 'stbrendans.example', 'harvesthoops.example', 'lakeshorewellness.example'];
const EMAIL = 'miriam.okafor@keryx.example';

const words = (text: string) => text.replace(/\s+/g, ' ').trim();
/** How many times `needle` occurs in `haystack`. */
const count = (haystack: string, needle: string) => (needle ? haystack.split(needle).length - 1 : 0);

test('journey 25: operator observes the system', async ({ page }) => {
  test.setTimeout(240_000);
  const runs = new RunsPage(page);

  // ── Off camera: staff sign in and set the alert address ───────────────────────────────────
  await frame(page, 'XL');
  await signIn(page, 'staff', '/runs');
  await runs.heading.waitFor();
  const settings = await adminGet<Record<string, unknown>>(page, '/admin/v1/settings');
  const saved = await adminCall<Record<string, unknown>>(page, 'PUT', '/admin/v1/settings', { ...settings, alert_email: EMAIL });
  expect(saved.status).toBe(200);
  fact('alertEmail', { status: saved.status, alert_email: saved.body['alert_email'] });

  // ── Off camera: nine sources, one collection ──────────────────────────────────────────────
  const sourceIds: Record<string, string> = {};
  for (const host of HOSTS) sourceIds[await addSource(page, host)] = host;
  const run = await collect(page);
  fact('run', { id: run.id, outcome: run.outcome, trigger: run.trigger, started_at: run['started_at'], finished_at: run['finished_at'],
    added: run['added'], updated: run['updated'], unchanged: run['unchanged'], sources_ok: run['sources_ok'], sources_failed: run['sources_failed'], sources_total: run['sources_total'] });

  // ── Off camera: a product's key, and requests to the consumer API ─────────────────────────
  const { id: clientId, key } = await issueKey(page, 'Christian Fitness');
  fact('client', { id: clientId, prefix: `${key.slice(0, 12)}…` });
  const listed = await product('/v1/articles?region=toronto&limit=2', key);
  const first = listed.json.data[0] as { id: string; title: string; summary: string };
  const one = await product(`/v1/articles/${first.id}`, key);
  const missing = await product('/v1/articles/art_000000000000', key);
  const refused = await product('/v1/articles?region=toronto&limit=2');
  fact('requests', [
    { request: 'GET /v1/articles?region=toronto&limit=2', key: true, status: listed.status, count: listed.json.data.length },
    { request: `GET /v1/articles/${first.id}`, key: true, status: one.status },
    { request: 'GET /v1/articles/art_000000000000', key: true, status: missing.status, code: missing.json?.code ?? null },
    { request: 'GET /v1/articles?region=toronto&limit=2', key: false, status: refused.status, code: refused.json?.code ?? null, trace_id: refused.json?.trace_id ?? null },
  ]);

  // ── The run, as staff see it on Runs ──────────────────────────────────────────────────────
  await runs.open();
  await expect(runs.runs).toHaveCount(1);
  await expect(runs.detailMeta).toContainText(run.id);
  await expect(runs.steps).toHaveCount(6);
  await shot(page, 'runs');
  await detail(runs.detail.locator('.card').first(), 'run-card', 10);
  await detail(runs.detail.locator('section[aria-labelledby="pipeline-title"]'), 'pipeline', 10);
  fact('screen', {
    heading: words(await runs.detailHeading.innerText()),
    badge: words(await runs.detailBadge.innerText()),
    meta: words(await runs.detailMeta.innerText()),
  });
  const labels = (await runs.tileLabels.allInnerTexts()).map(words);
  const values = (await runs.tileValues.allInnerTexts()).map(words);
  fact('tiles', labels.map((label, i) => [label, values[i]]));

  // The secrets an operator must never find: the session cookie and an antiforgery token.
  const cookies = (await page.context().cookies()).filter((cookie) => cookie.value.length >= 16).map((cookie) => cookie.value);
  const antiforgery = await adminGet<{ request_token: string }>(page, '/admin/v1/auth/antiforgery');

  // Metrics are exported every 5 s on the stage (OTEL_METRIC_EXPORT_INTERVAL): wait one export
  // and a little more, so the requests above are in the collector.
  await page.waitForTimeout(6000);
  const telemetry = await stage.telemetry();
  mkdirSync(path.resolve(process.cwd(), '..', '.cache'), { recursive: true });
  writeFileSync(path.resolve(process.cwd(), '..', '.cache', 'film-25-telemetry.json'), JSON.stringify(telemetry, null, 1));

  // ── The run's trace ───────────────────────────────────────────────────────────────────────
  const root = telemetry.spans.find((span) => span.name === 'collection.run' && span.attributes['keryx.run.id'] === run.id)!;
  expect(root).toBeTruthy();
  const inTrace = telemetry.spans.filter((span) => span.traceId === root.traceId);
  const t0 = Date.parse(root.startedAt);
  const byId = new Map(inTrace.map((span) => [span.spanId, span]));
  const depth = (span: Span): number => (span.parentSpanId && byId.has(span.parentSpanId) ? 1 + depth(byId.get(span.parentSpanId)!) : 0);
  const ordered = [...inTrace].sort((a, b) => Date.parse(a.startedAt) - Date.parse(b.startedAt) || depth(a) - depth(b));
  fact('trace', {
    traceId: root.traceId,
    service: root.service,
    scope: root.scope,
    spans: ordered.map((span) => ({
      name: span.name, kind: span.kind, depth: depth(span), spanId: span.spanId, parent: byId.get(span.parentSpanId)?.name ?? null,
      startMs: Date.parse(span.startedAt) - t0, durationMs: Math.round(span.durationMs * 10) / 10,
      attributes: span.attributes, host: sourceIds[String(span.attributes['keryx.source.id'] ?? '')] ?? null,
    })),
  });

  // ── Metrics ───────────────────────────────────────────────────────────────────────────────
  fact('metrics', telemetry.metrics.map(({ service, scope, name, unit, kind, points }) => ({ service, scope, name, unit, kind, points })));

  // ── Consumer requests: spans and the request-duration measurement ────────────────────────
  const consumerSpans = telemetry.spans.filter((span) => span.kind === 'server' && String(span.attributes['http.route'] ?? '').startsWith('v1/'));
  fact('consumerSpans', consumerSpans.map((span) => ({ name: span.name, traceId: span.traceId, durationMs: Math.round(span.durationMs * 10) / 10, attributes: span.attributes })));

  // ── Logs ──────────────────────────────────────────────────────────────────────────────────
  // Keryx's own lines (the host's start-up lines name this machine's folders, so they are left out of facts.js).
  fact('logs', telemetry.logs.filter((line) => line.scope.startsWith('Keryx.')).map(({ service, scope, severity, body, attributes, traceId }) => ({ service, scope, severity, body, attributes, traceId })));
  fact('logScopes', [...new Set(telemetry.logs.map((line) => `${line.service} ${line.scope}`))]);
  // The refused request: its answer's trace_id, its span and its log line share one trace.
  const refusedId = refused.json?.trace_id as string;
  const refusedSpan = telemetry.spans.find((span) => span.traceId === refusedId && span.kind === 'server');
  const refusedLog = telemetry.logs.find((line) => line.traceId === refusedId && line.scope === 'Keryx.Api.Session.AccessRefusals');
  fact('refusal', {
    responseTraceId: refusedId,
    span: refusedSpan ? { name: refusedSpan.name, traceId: refusedSpan.traceId, attributes: refusedSpan.attributes } : null,
    log: refusedLog ? { severity: refusedLog.severity, body: refusedLog.body, attributes: refusedLog.attributes, traceId: refusedLog.traceId } : null,
  });

  // ── Without private data: search everything the collector received ───────────────────────
  const all = JSON.stringify(telemetry);
  fact('received', { spans: telemetry.spans.length, metrics: telemetry.metrics.length, logs: telemetry.logs.length, characters: all.length,
    services: [...new Set([...telemetry.spans, ...telemetry.metrics, ...telemetry.logs].map((item) => item.service))] });
  fact('search', [
    ['the alert e-mail address', EMAIL, count(all, EMAIL)],
    ['the name Miriam Okafor', 'Miriam Okafor', count(all, 'Miriam Okafor')],
    ['the API key', `${key.slice(0, 12)}…`, count(all, key)],
    ['its prefix', key.slice(0, 12), count(all, key.slice(0, 12))],
    ['the Authorization header', 'Bearer', count(all, 'Bearer')],
    ['the query string', '?region=toronto&limit=2', count(all, 'region=toronto')],
    ['the article id in the path', first.id, count(all, first.id)],
    ['an article title', first.title, count(all, first.title)],
    ['the session cookie', 'cookie value', cookies.reduce((sum, value) => sum + count(all, value), 0)],
    ['an antiforgery token', 'request_token', count(all, antiforgery.request_token)],
    ['a feed address', 'redeemedrun.example', count(all, 'redeemedrun.example')],
  ].map(([what, shown, found]) => ({ what, shown, found })));
});
