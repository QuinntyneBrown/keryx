// Journey 14 · Staff reviews run history. Ten scenes on the 93 BPM grid of Beautiful Boom Bap (a bar
// is 2.58 s). The pictures are the running admin app on a recording stage, taken by shots.ts: four
// collection runs the real worker executed against the stand-in sites (one cut short by a stop of
// the worker), read back through Runs. Every
// word a terminal or a pill prints is read from facts.js, which the recording wrote. Every position
// is a pure function of the scene's time (docs/videos/README.md).
const { ease, prog, facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, prompt, ok, bad, warn, dim, key, json, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 14 · Staff reviews run history';
const web = facts.web ?? 'localhost';
const list = facts.list ?? { metas: [''], flags: [], titles: [''] };
const steps = facts.steps ?? [];
const states = facts.stepStates ?? [];
const served = facts.served ?? { stages: [], issues: [] };
const cut = facts.servedCut ?? { stages: [] };
const badge = facts.badge ?? { digit: '' };
const chosen = facts.chosen ?? { path: '' };
const opened = facts.opened ?? { path: '' };
const problems = facts.problems ?? { search: '' };

// ── Act 1: the history ───────────────────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'Every run,',
  accent: 'on the record.',
  width: 860,
  device: (S) => onBrowser(S, 'runs-all', 1000, 330, 860, S.beat(3), { tilt: 3, url: `${web}/runs` }),
});

Film.scene('list', (S) => {
  // The newest run's line, piece by piece as the voice names it: start, new, duration, trigger, failed.
  const pieces = [[list.titles[0], 0.22], ...list.metas[0].split(' · ').map((piece, i) => [piece, [0.42, 0.6, 0.76][i]]), [list.flags[0] ?? '', 0.9]];
  return `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-056 AC1 · L2-042 AC3', 'Newest first,', 'one line a run.', 110, 200, 860)}
  <div style="${at(110, 600, 760)};display:flex;gap:16px;flex-wrap:wrap">
    ${pieces.map(([text, f], i) => pill(S, onBeat(S, part('list', 0, f)), text, i === pieces.length - 1 ? 'warn' : i === 0 ? 'volt' : 'plain')).join('')}
  </div>
  ${closeup('history', `${at(1010, 190, 660)}`, pop(S, S.beat(2), { tilt: 1 }))}
  ${closeup('nav', `${at(110, 850, 420)}`, pop(S, S.beat(1), { tilt: -1 }))}
  ${pill(S, S.beat(1.5), `${badge.digit} failing sources`, 'bad', 'position:absolute;left:570px;top:878px')}
  </div>`;
});

Film.scene('detail', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-057 AC1 · L2-056 AC4', 'The newest run,', 'opened beside it.', 110, 150, 1100)}
  ${closeup('card', `${at(260, 500, 1400)}`, pop(S, onBeat(S, part('detail', 0, 0.12)), { tilt: -1 }))}
  </div>`);

// ── Act 2: inside one run ────────────────────────────────────────────────────────────────────
Film.scene('pipeline', (S) => `
  <div class="fill field--volt">
  ${title(S, 'L2-057 AC2', 'Six stages,', 'in order.', 110, 200, 700)}
  <div style="${at(110, 560, 700)};display:flex;gap:14px;flex-wrap:wrap">
    ${steps.map((step, i) => pill(S, onBeat(S, part('pipeline', 0, 0.12)) + i * S.BEAT * 0.5, `${step.name} · ${step.word.replace(/:$/, '')}`, states[i] === 'warn' ? 'warn' : 'plain')).join('')}
    ${steps.length ? pill(S, onBeat(S, part('pipeline', 0, 0.85)), steps[steps.length - 1].summary, 'volt') : ''}
  </div>
  ${closeup('pipeline', `${at(880, 170, 900)}`, pop(S, S.beat(2), { tilt: 1 }))}
  </div>`);

Film.scene('issues', (S) => {
  const kinds = (served.issues ?? []).map((issue) => issue.kind);
  const when = [0.16, 0.33, 0.47, 0.6];
  return `
  <div class="fill field--white" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-057 AC4 · L2-020', 'What went wrong,', 'source by source.', 110, 170, 700)}
  <div style="${at(110, 560, 680)};display:flex;gap:14px;flex-wrap:wrap">
    ${kinds.map((kind, i) => pill(S, onBeat(S, part('issues', 0, when[i] ?? 0.7)), kind, kind === 'items_held' ? 'warn' : 'bad')).join('')}
  </div>
  ${closeup('issues', `${at(830, 210, 960)}`, pop(S, S.beat(2), { tilt: -1 }))}
  </div>`;
}, { after: 0.6 });

// ── Act 3: a run by its address ──────────────────────────────────────────────────────────────
Film.scene('address', (S) => {
  const a = onBeat(S, part('address', 0, 0.05));
  const b = onBeat(S, part('address', 0, 0.42));
  const c = onBeat(S, part('address', 0, 0.75));
  return `
  <div class="fill field--blue" ${push(S)}>
  ${title(S, 'L2-056 AC2, AC4, AC5', 'A run has', 'an address.', 110, 150, 700)}
  ${terminal(S, 'what the address bar said', [
    [`${dim('With problems')}  ${key(`/runs${problems.search}`)}`],
    [`  ${dim('runs listed:')} ${ok((problems.titles ?? []).length)}`],
    [`${dim('chosen       ')}  ${key(chosen.path)}`],
    [`  ${dim('shown:')} ${chosen.heading ?? ''} · ${bad(chosen.badge ?? '')}`],
    [`${dim('opened anew  ')}  ${key(opened.path)}`],
    [`  ${dim('shown:')} ${opened.current ?? ''} · ${bad(opened.badge ?? '')}`],
  ], a, `${at(110, 530, 740)};font-size:22px`, { every: (c - a) / 4 })}
  ${onBrowser(S, 'runs-problems', 900, 230, 900, a, { url: `/runs${problems.search}`, show: (t) => t < b })}
  ${onBrowser(S, 'runs-cut', 900, 230, 900, b, { url: chosen.path, show: (t) => t >= b && t < c })}
  ${onBrowser(S, 'runs-opened', 900, 230, 900, c, { url: opened.path, show: (t) => t >= c })}
  </div>`;
}, { before: 0.6 });

Film.scene('api', (S) => {
  const counts = (c) => Object.entries(c ?? {}).map(([k, v]) => `${k}:${v}`).join(' ');
  return `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-019 AC1, AC5', 'The same run,', 'as numbers.', 110, 170, 720)}
  ${closeup('pipeline-cut', `${at(110, 520, 700)}`, pop(S, onBeat(S, part('api', 0, 0.55)), { tilt: -1 }))}
  ${terminal(S, 'the admin runs endpoint', [
    prompt(`GET /admin/v1/runs/${cut.id ?? ''}`),
    ...json(cut, { only: ['outcome', 'failure_reason', 'duration_ms', 'added', 'duplicates', 'held', 'rejected', 'sources_ok', 'sources_failed'], max: 12 }),
    ...(cut.stages ?? []).map((stage) => [`${key(stage.stage.padEnd(11))} ${stage.status === 'done' ? ok(stage.status.padEnd(19)) : warn(stage.status.padEnd(19))}${dim(counts(stage.counts))}`]),
  ], onBeat(S, part('api', 0, 0.05)), `${at(860, 150, 940)};font-size:22px`, { every: S.BEAT * 0.4 })}
  </div>`;
});

Film.scene('widths', (S) => {
  const shots = [['xs', 390, 780], ['m', 768, 1024], ['l', 1024, 768], ['xl', 1440, 900]].map(([s, width, height]) => ({ src: `shots/runs-${s}.png`, width, height }));
  const from = onBeat(S, part('widths', 0, 0.9));
  return `
  <div class="fill field--paper" ${zoomOut(S, 960, 600)}>
  <h1 class="headline headline--sm" style="position:absolute;left:0;right:0;top:64px;text-align:center">${S.words(S.beat(1), 'On a phone,', { accent: 'the run alone.' })}</h1>
  ${S.grow(shots, (t) => 3 * ease.inOut(prog(t, from, S.length - S.beat(2) - from)), { height: 780, style: 'position:absolute;left:0;right:0;top:220px' })}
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
  ${title(S, 'What the tests prove', 'Every run,', 'read the same.', 780, 110, 1000)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.3)), 'The newest 14 collection runs, newest first; problems=true keeps only failed and completed-with-issues runs')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.55)), 'A run read by its id: every count a number; one a stop cut short is failed, interrupted, its unfinished stages not_run')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.8)), 'Choosing a run marks it current and names it in the URL; the URL alone opens that run')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('pipeline');
bug();

Film.start();
