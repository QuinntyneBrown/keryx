// Journey 4 · Worker collects on schedule. Nine scenes on the 93 BPM grid of Beautiful Boom Bap (a bar is 2.58 s).
// The pictures are the running admin app on a recording stage, taken by shots.ts: the run is started by
// the worker's own schedule, after the stage's clock was moved to 30 seconds before the slot. Every
// line a terminal prints is read from facts.js, which the recording wrote. Every position is a pure
// function of the scene's time (docs/videos/README.md).
const { facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, flow, json, prompt, ok, bad, warn, dim, key, volt, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 4 · Worker collects on schedule';
const run = facts.run ?? { stages: [], issues: [] };
const stage = (id) => run.stages.find((s) => s.stage === id)?.counts ?? {};
const step = (i) => facts.steps?.[i]?.name ?? '';
/** A recorded instant as Toronto wall-clock time. */
const toronto = (iso) => (iso ? new Date(iso).toLocaleTimeString('en-US', { timeZone: 'America/Toronto', hour: 'numeric', minute: '2-digit', second: '2-digit' }) : '');
const offset = (s) => `+${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m ${s % 60}s`;
const secs = (g) => `+${g.toFixed(2)} s`;

// ── Act 1: the schedule ─────────────────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'On schedule,',
  accent: 'by itself.',
  width: 860,
  device: (S) => onBrowser(S, 'runs-done', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('slots', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-005 AC2 · L2-087', 'On a grid,', 'from Toronto midnight.', 110, 170, 820)}
  ${closeup('run-every', `${at(1000, 170, 820)}`, pop(S, onBeat(S, part('slots', 0, 0.3)), { tilt: -1 }))}
  ${terminal(S, 'GET the schedule', json(facts.schedule ?? {}, { only: ['next_run_at', 'interval_hours', 'time_zone'] }), onBeat(S, part('slots', 0, 0.7)), `${at(110, 600, 780)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${closeup('header-before', `${at(1060, 560, 670)}`, pop(S, onBeat(S, part('slots', 0, 0.8)), { tilt: 1 }))}
  </div>`);

Film.scene('clock', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-005 AC1', 'Thirty seconds', 'before noon.', 110, 170, 800)}
  ${terminal(S, 'the stage, and only its clock', [
    [`${dim('real time        ')} ${toronto(facts.realNow)}`],
    [`${dim('clock moved to   ')} ${key(toronto(facts.clock?.now))}`],
    [`${dim('moved forward    ')} ${offset(facts.clock?.offsetSeconds ?? 0)}`],
    [`${dim('worker           ')} restarted on the new time`],
    [`${dim('requests so far  ')} ${ok(facts.hitsBeforeSlot ?? 0)}`],
  ], onBeat(S, part('clock', 0, 0.2)), `${at(110, 560, 800)};font-size:22px`, { every: S.BEAT })}
  ${onBrowser(S, 'runs-waiting', 960, 190, 860, S.beat(2), { tilt: -1 })}
  ${closeup('header-waiting', `${at(1020, 720, 760)}`, pop(S, onBeat(S, part('clock', 0, 0.75)), { tilt: -1 }))}
  </div>`);

// ── Act 2: the run ──────────────────────────────────────────────────────────────────────────
Film.scene('started', (S) => `
  <div class="fill field--volt">
  ${title(S, 'L2-005 AC1 · L2-019 AC1', 'At noon,', 'it starts.', 110, 170, 720)}
  ${onBrowser(S, 'runs-done', 880, 250, 940, S.beat(1), { tilt: -2 })}
  ${closeup('row-done', `${at(110, 560, 640)}`, pop(S, onBeat(S, part('started', 0, 0.3)), { tilt: -1 }))}
  <div style="${at(110, 790, 720)};display:flex;gap:16px;flex-wrap:wrap">
    ${pill(S, onBeat(S, part('started', 0, 0.45)), `trigger: ${facts.started?.trigger ?? ''}`, 'plain')}
    ${pill(S, onBeat(S, part('started', 0, 0.55)), `started ${toronto(facts.started?.started_at)}`, 'plain')}
    ${pill(S, onBeat(S, part('started', 0, 0.8)), `${run.duration_ms ?? ''} ms`, 'plain')}
    ${pill(S, onBeat(S, part('started', 0, 0.9)), run.outcome ?? '', 'warn')}
  </div>
  </div>`);

Film.scene('pipeline', (S) => {
  const f = [0.08, 0.22, 0.38, 0.58, 0.8, 0.9].map((x) => onBeat(S, part('pipeline', 0, x)));
  const nodes = [
    { label: step(0), small: `${stage('fetch').sources_ok} ok · ${stage('fetch').sources_failed} failed`, when: f[0] },
    { label: step(1), small: `${stage('parse').items} items`, when: f[1] },
    { label: step(2), small: `${stage('classify').relevant} relevant · ${stage('classify').held} held · ${stage('classify').off_topic} off-topic`, when: f[2] },
    { label: step(3), small: `${stage('deduplicate').duplicates} merged · ${stage('deduplicate').rejected} rejected`, when: f[3] },
    { label: step(4), small: `${stage('store').added} added`, when: f[4], app: true },
    { label: step(5), small: `${stage('publish').published} published`, when: f[5], app: true },
  ];
  return `
  <div class="fill field--blue" ${push(S)}>
  ${title(S, 'L2-007 AC2, AC4', 'Six stages,', 'in order.', 110, 120, 1500)}
  ${flow(S, nodes, { x: 90, y: 360, w: 1740, h: 190, gap: 30 })}
  ${closeup('pipeline', `${at(110, 610, 760)}`, pop(S, onBeat(S, part('pipeline', 0, 0.5)), { tilt: -1 }))}
  ${closeup('card', `${at(990, 660, 820)}`, pop(S, onBeat(S, part('pipeline', 0, 0.85)), { tilt: 1 }))}
  </div>`;
}, { after: 0.6 });

// ── Act 3: safely ───────────────────────────────────────────────────────────────────────────
Film.scene('polite', (S) => {
  const hosts = Object.entries(facts.requests ?? {});
  const lines = hosts.flatMap(([host, list]) => [
    [key(host)],
    [`  ${list.map((r, i) => `${dim(r.path === '/robots.txt' ? 'robots.txt' : r.path)} ${(r.status < 400 ? ok : bad)(r.status)}${i ? ` ${dim(secs(r.gap))}` : ''}`).slice(0, 2).join('  ')}`],
    ...(list.length > 2 ? [[`  ${list.slice(2).map((r) => `${dim(r.path)} ${bad(r.status)} ${warn(secs(r.gap))}`).join('  ')}`]] : []),
  ]);
  return `
  <div class="fill field--ink" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-021 AC1, AC3 · L2-022 AC1, AC2', 'Robots first,', 'one at a time.', 110, 150, 760, 'headline--sm')}
  ${terminal(S, 'what each site received, in order', lines, onBeat(S, part('polite', 0, 0.1)), `${at(930, 150, 840)};font-size:20px`, { every: S.BEAT * 0.25 })}
  ${terminal(S, 'every request of the run', [
    [`${dim('User-Agent ')}`],
    [`  ${volt(facts.userAgents?.[0] ?? '')}`],
    [`${dim('requests   ')} ${facts.requestCount ?? 0}, ${toronto(facts.firstRequest)} to ${toronto(facts.lastRequest)}`],
    [`${dim('robots.txt first on every host ')} ${ok(facts.robotsFirst ? 'yes' : 'no')}`],
  ], onBeat(S, part('polite', 0, 0.3)), `${at(110, 560, 780)};font-size:22px`, { every: S.BEAT })}
  </div>`;
}, { before: 0.6 });

Film.scene('trouble', (S) => `
  <div class="fill field--paper" ${zoomOut(S, 1380, 330)}><div class="grid-lines"></div>
  ${title(S, 'L2-008 AC1 · L2-021 AC1 · L2-024 AC1', 'Three fail,', 'the run goes on.', 110, 150, 800, 'headline--sm')}
  ${closeup('issues', `${at(940, 160, 820)}`, pop(S, onBeat(S, part('trouble', 0, 0.15)), { tilt: 1 }))}
  ${terminal(S, 'what the troubled sites received', [
    [`${key('stbrendans.example')}  ${dim('feed')} ${bad('404')}`],
    [`${key('lakeshorewellness.example')}  ${dim('robots.txt')} ${ok('200')}`],
    [`  ${dim('feed requests:')} ${ok(facts.lakeshoreFeedRequests ?? 0)}`],
    [`${key('harvesthoops.example')}  ${dim('feed')} ${bad('503')} ${dim('×')} ${(facts.requests?.['harvesthoops.example'] ?? []).filter((r) => r.status === 503).length}`],
    [`${key('intranet.example')}  ${dim('add →')} ${warn(`${facts.unsafeAdd?.status ?? ''} ${facts.unsafeAdd?.code ?? ''}`)}`],
    [`  ${dim('requests sent:')} ${ok(facts.requestsToIntranet ?? 0)}`],
  ], onBeat(S, part('trouble', 0, 0.2)), `${at(110, 560, 800)};font-size:22px`, { every: S.BEAT * 0.75 })}
  <div style="${at(940, 560, 820)};display:flex;gap:16px;flex-wrap:wrap">
    ${run.issues.filter((i) => i.severity === 'error').map((issue, i) => pill(S, onBeat(S, part('trouble', 0, 0.3 + i * 0.12)), issue.kind, 'plain')).join('')}
    ${pill(S, onBeat(S, part('trouble', 0, 0.62)), `sources ok: ${run.sources_ok ?? ''}`, 'ok')}
  </div>
  </div>`, { after: 0.7 });

Film.scene('proof', (S) => `
  <div class="fill field--ink" ${zoomIn(S)}><div class="grid-lines"></div>
  ${terminal(S, 'every check, on this machine', [
    prompt('dotnet test'),
    [`  ${ok('1007 passed')}`],
    prompt('npm test'),
    [`  ${ok('616 passed')}`],
  ], 0.1, `${at(80, 250, 620)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${title(S, 'What the tests prove', 'One run a slot,', 'robots obeyed.', 780, 110, 1000)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.3)), 'At 05:59:59 on six hours, one second later exactly one run starts, triggered by the schedule')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.55)), 'Two of four sources fail: the others’ items are classified and the run completes with issues')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.8)), 'A path robots.txt disallows is blocked by robots and never requested')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('started');
bug();

Film.start();
