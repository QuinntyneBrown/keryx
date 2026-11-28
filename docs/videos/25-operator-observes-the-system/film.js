// Journey 25 · Operator observes the system. Nine scenes on the 93 BPM grid of Beautiful Boom Bap
// (a bar is 2.58 s). The operator's view is what the stage's collector received over OTLP from the
// real API and worker (stage.telemetry()): the trace waterfall below is drawn from the recorded
// spans' start offsets and durations, and every terminal line is read from facts.js. The one app
// picture is the Runs screen, taken by shots.ts. Every position is a pure function of the scene's
// time (docs/videos/README.md).
const { ease, prog, enter, esc, facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, flow, counter, prompt, ok, bad, warn, dim, key, volt, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 25 · Operator observes the system';
const trace = facts.trace ?? { spans: [] };
const root = trace.spans[0] ?? { durationMs: 1 };
const metric = (name) => (facts.metrics ?? []).find((m) => m.name === name) ?? { points: [] };
const ms = (v) => `${Math.round(v)} ms`;
const secs = (v) => `${Number(v).toFixed(2)} s`;
const pad = (text, n) => String(text).padEnd(n, ' ');

// ── Act 1: what a run sends ──────────────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'Seen from outside,',
  accent: 'nothing private.',
  width: 860,
  device: (S) => terminal(S, 'what the collector received', [
    [`${key('services')}  ${(facts.received?.services ?? []).join(', ')}`],
    [`${key('spans   ')}  ${facts.received?.spans ?? ''}`],
    [`${key('metrics ')}  ${facts.received?.metrics ?? ''}`],
    [`${key('logs    ')}  ${facts.received?.logs ?? ''}`],
    [`${dim('private data found:')} ${ok((facts.search ?? []).reduce((sum, s) => sum + s.found, 0))}`],
  ], S.beat(3), `${at(1000, 360, 800)};font-size:24px`, { every: S.BEAT * 0.5 }),
});

Film.scene('exported', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-094 AC1', 'Two services,', 'one collector.', 110, 170, 1100)}
  ${flow(S, [
    { label: 'The API and the worker', small: (facts.received?.services ?? []).join(' · '), app: true, when: onBeat(S, part('exported', 0, 0.05)) },
    { label: 'OTLP', small: 'HTTP · protobuf', when: onBeat(S, part('exported', 0, 0.55)) },
    { label: 'The collector', small: 'a stand-in on this machine', when: onBeat(S, part('exported', 0, 0.85)) },
  ], { x: 110, y: 560, w: 1700, h: 220, gap: 90 })}
  <div style="${at(110, 880, 1700)};display:flex;gap:20px;flex-wrap:wrap">
    ${[`${facts.received?.spans} spans`, `${facts.received?.metrics} metrics`, `${facts.received?.logs} log lines`].map((text, i) =>
      pill(S, onBeat(S, part('exported', 0, 0.3)) + i * S.BEAT * 0.5, text, 'volt')).join('')}
  </div>
  </div>`);

// The run's trace, drawn from the recorded spans: one row each, a bar from its start offset for its duration.
Film.scene('trace', (S) => {
  const X = 690, LABEL = 350, BARS = 670, Y = 160, ROW = 46;
  const scale = BARS / root.durationMs;
  const slow = trace.spans.reduce((a, b) => (b.name === 'source.fetch' && b.durationMs > (a?.durationMs ?? 0) ? b : a), null);
  const when = (span, i) => {
    if (span.name === 'collection.run') return onBeat(S, part('trace', 0, 0.02));
    if (span.name === 'source.fetch') return onBeat(S, part('trace', 0, 0.55)) + (i % 9) * 0.12;
    if (span.name === 'collection.publish') return onBeat(S, part('trace', 0, 0.38));
    return onBeat(S, part('trace', 0, 0.18)) + i * 0.12;
  };
  const rows = trace.spans.map((span, i) => {
    const y = Y + i * ROW;
    const shown = when(span, i);
    const color = span.name === 'collection.run' ? 'var(--palette-volt-400)' : span.name === 'source.fetch' ? 'var(--palette-ink-300)' : 'var(--palette-blue-300)';
    const isSlow = span === slow;
    const label = span.name === 'source.fetch'
      ? `${esc(span.name)} <span class="terminal__dim">${esc(span.attributes['keryx.source.id'] ?? '')}</span>`
      : esc(span.name);
    return `
    <div style="${at(X + span.depth * 18, y, LABEL - span.depth * 18)};font:500 17px/${ROW}px var(--font-family-mono);white-space:nowrap;color:var(--palette-ink-100)" ${S.rise(shown, { y: 10, dur: 0.2 })}>${label}</div>
    <div style="position:absolute;left:${X + LABEL + 10 + span.startMs * scale}px;top:${y + 11}px;height:${ROW - 22}px;width:${Math.max(3, span.durationMs * scale)}px;border-radius:5px;background:${color};transform-origin:left center" ${S.ref((el, t) => {
      el.style.transform = `scaleX(${enter(t, shown, 0.5)})`;
      el.style.boxShadow = isSlow && t >= onBeat(S, part('trace', 0, 0.86)) ? '0 0 0 4px var(--palette-volt-400)' : 'none';
    })}></div>
    <div style="position:absolute;left:${X + LABEL + BARS + 20}px;top:${y}px;width:120px;text-align:right;font:500 17px/${ROW}px var(--font-family-mono);color:${isSlow ? 'var(--palette-volt-400)' : 'var(--palette-ink-350)'}" ${S.rise(shown + 0.3, { y: 0, dur: 0.2 })}>${ms(span.durationMs)}</div>`;
  }).join('');
  return `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-094 AC3', 'One run,', 'one trace.', 110, 150, 520)}
  ${terminal(S, `${trace.service} · ${trace.scope}`, [
    [`${key('trace')}`],
    [`${volt(trace.traceId ?? '')}`],
    [`${key('keryx.run.id')}`],
    [`${root.attributes?.['keryx.run.id'] ?? ''}`],
    [`${key('slowest fetch')}`],
    [`${slow?.host ?? ''} ${dim(ms(slow?.durationMs ?? 0))}`],
  ], onBeat(S, part('trace', 0, 0.1)), `${at(110, 520, 540)};font-size:20px`, { every: S.BEAT * 0.5 })}
  ${rows}
  </div>`;
});

Film.scene('runs', (S) => `
  <div class="fill field--volt" ${push(S)}>
  ${title(S, 'L2-094 AC3 · the same run', 'The run staff', 'see on Runs.', 110, 200, 720)}
  ${onBrowser(S, 'runs', 880, 250, 940, S.beat(1), { tilt: -2 })}
  ${closeup('run-card', `${at(110, 640, 720)}`, pop(S, onBeat(S, part('runs', 0, 0.45)), { tilt: -1 }))}
  </div>`, { after: 0.6 });

// ── Act 2: what an operator counts ───────────────────────────────────────────────────────────
Film.scene('metrics', (S) => {
  const duration = metric('keryx.run.duration').points[0] ?? { attributes: {} };
  const items = Object.fromEntries(metric('keryx.run.items').points.map((p) => [p.attributes.result, p.value]));
  const failed = metric('keryx.run.sources_failed').points[0]?.value ?? '';
  const fetches = metric('keryx.fetch.duration').points;
  const slowest = Math.max(...fetches.map((p) => p.sum));
  return `
  <div class="fill field--blue" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-094 AC3', 'Each run,', 'counted.', 110, 130, 820, 'headline--sm')}
  ${terminal(S, 'meter Keryx.Runs · keryx-worker', [
    [`${key('keryx.run.duration')}  ${dim('s · histogram')}`],
    [`  keryx.run.outcome=${duration.attributes['keryx.run.outcome'] ?? ''}`],
    [`  ${dim('count')} ${duration.count ?? ''}  ${dim('sum')} ${secs(duration.sum ?? 0)}`],
    [`${key('keryx.run.items')}  ${dim('{item} · sum')}`],
    [`  result=added ${ok(items.added ?? '')}  updated ${items.updated ?? ''}  unchanged ${items.unchanged ?? ''}`],
    [`${key('keryx.run.sources_failed')}  ${dim('{source} · sum')}`],
    [`  ${bad(failed)}`],
  ], onBeat(S, part('metrics', 0, 0.05)), `${at(110, 400, 840)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${terminal(S, 'keryx.fetch.duration · s · histogram', [
    [dim('keryx.source.id        count   sum')],
    ...fetches.map((p) => [`${pad(p.attributes['keryx.source.id'], 22)} ${pad(p.count, 7)} ${p.sum === slowest ? warn(secs(p.sum)) : secs(p.sum)}`]),
  ], onBeat(S, part('metrics', 0, 0.72)), `${at(1010, 170, 800)};font-size:22px`, { every: S.BEAT * 0.25 })}
  </div>`;
}, { before: 0.6 });

Film.scene('requests', (S) => {
  const points = metric('http.server.request.duration').points.filter((p) => String(p.attributes['http.route'] ?? '').startsWith('v1/'));
  const refusal = facts.refusal ?? {};
  const asked = (facts.requests ?? [])[0]?.request ?? '';
  const id = refusal.responseTraceId ?? '';
  return `
  <div class="fill field--panel"><div class="grid-lines"></div>
  ${title(S, 'L2-094 AC2, AC4, AC5', 'By route template,', 'and by client.', 110, 130, 840, 'headline--sm')}
  ${terminal(S, 'http.server.request.duration · keryx-api', [
    [`${dim('asked   ')} ${asked}`],
    [`${dim('recorded')} ${volt(points[0]?.attributes['http.route'] ?? '')}`],
    [''],
    [dim('http.route        status  keryx.client.id')],
    ...points.map((p) => [`${pad(p.attributes['http.route'], 17)} ${p.attributes['http.response.status_code'] >= 400 ? warn(pad(p.attributes['http.response.status_code'], 7)) : pad(p.attributes['http.response.status_code'], 7)} ${p.attributes['keryx.client.id'] ?? dim('none')}`]),
  ], onBeat(S, part('requests', 0, 0.05)), `${at(110, 420, 840)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${terminal(S, 'one request with no key', [
    [`${dim('answer')}  ${warn('401')} ${(facts.requests ?? [])[3]?.code ?? ''}`],
    [`  trace_id ${volt(id)}`],
    [`${dim('span')}    ${refusal.span?.name ?? ''}`],
    [`  trace    ${volt(refusal.span?.traceId ?? '')}`],
    [`${dim('log')}     ${refusal.log?.severity ?? ''}`],
    [`  ${esc(refusal.log?.body ?? '')}`],
    [`  ${Object.entries(refusal.log?.attributes ?? {}).map(([k, v]) => `${k}=${v}`).join(' ')}`],
    [`  trace    ${volt(refusal.log?.traceId ?? '')}`],
  ], onBeat(S, part('requests', 0, 0.55)), `${at(1000, 300, 820)};font-size:20px`, { every: S.BEAT * 0.5 })}
  </div>`;
});

// ── Act 3: what is never sent ────────────────────────────────────────────────────────────────
Film.scene('private', (S) => {
  const search = facts.search ?? [];
  const short = (text) => (String(text).length > 30 ? `${String(text).slice(0, 29)}…` : String(text));
  const from = onBeat(S, part('private', 0, 0.08));
  const total = search.reduce((sum, s) => sum + s.found, 0);
  return `
  <div class="fill field--white" ${zoomOut(S, 1300, 560)}><div class="grid-lines"></div>
  ${title(S, 'L2-094 AC2, AC6', 'Searched for,', 'found nowhere.', 110, 170, 620)}
  ${counter(S, [[onBeat(S, part('private', 0, 0.92)), String(total)]], `${at(110, 560, 400)};font-size:240px`)}
  <p class="lede" style="${at(110, 800, 560)};font-size:30px" ${S.rise(onBeat(S, part('private', 0, 0.92)) + 0.2)}>matches in ${esc(facts.received?.characters ?? '')} characters of spans, metrics and logs</p>
  ${terminal(S, 'searched in everything the collector received', [
    [dim(`${pad('what', 28)} ${pad('as sent', 31)} found`)],
    ...search.map((s) => [`${pad(s.what, 28)} ${dim(pad(short(s.shown), 31))} ${ok(s.found)}`]),
  ], from, `${at(770, 170, 1060)};font-size:20px`, { every: S.BEAT * 0.33 })}
  </div>`;
}, { after: 0.7 });

Film.scene('proof', (S) => `
  <div class="fill field--ink" ${zoomIn(S)}><div class="grid-lines"></div>
  ${terminal(S, 'every check, on this machine', [
    prompt('dotnet test'),
    [`  ${ok('1031 passed')}`],
    prompt('npm test'),
    [`  ${ok('617 passed')}`],
  ], 0.1, `${at(80, 250, 620)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${title(S, 'What the tests prove', 'Templates only,', 'nothing private.', 780, 110, 1080)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.25)), 'A request’s span: its route template, method and status, nothing of the URL')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.5)), 'A run is one trace, with a span per stage and per source fetch')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.75)), 'An unhandled exception is logged by its type and trace, never its message')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('runs');
bug();

Film.start();
