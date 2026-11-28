// Journey 15 · Staff starts a collection now. Ten scenes on the 93 BPM grid of Beautiful Boom Bap
// (a bar is 2.58 s). The pictures are the running admin app on a recording stage, taken by
// shots.ts: "Run now" is the app's own request, the run is the real worker's over the stand-in
// sites, and the screen follows it with its own 3-second reads. Every line a terminal prints is
// read from facts.js, which the recording wrote. Every position is a pure function of the scene's
// time (docs/videos/README.md).
const { ease, prog, facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, json, prompt, ok, bad, warn, dim, key, volt, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 15 · Staff starts a collection now';
const clock = (iso) => (iso ? iso.slice(11, 19) : '');
const slow = facts.slowHits ?? [];

// ── Act 1: press ─────────────────────────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'Run it now,',
  accent: 'watch it run.',
  width: 860,
  device: (S) => onBrowser(S, 'runs-running-late', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('press', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-047 AC1 · L2-006 AC1', 'Run now,', 'one request.', 110, 150, 740)}
  ${terminal(S, 'what the API answered', [
    [`${key(facts.post?.request ?? '')}  ${ok(facts.post?.status ?? '')}`],
    ...json(facts.post?.body ?? {}),
  ], onBeat(S, part('press', 0, 0.2)), `${at(110, 520, 740)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${onBrowser(S, 'overview-started', 900, 170, 900, S.beat(1), { tilt: -1 })}
  ${closeup('button-collecting', `${at(1480, 150, 250)}`, pop(S, onBeat(S, part('press', 0, 0.62)), { tilt: 2 }))}
  ${closeup('toast-started', `${at(1180, 790, 620)}`, pop(S, onBeat(S, part('press', 0, 0.85)), { tilt: -1 }))}
  </div>`);

// ── Act 2: follow ────────────────────────────────────────────────────────────────────────────
Film.scene('follow', (S) => {
  const seven = onBeat(S, part('follow', 0, 0.62));
  const eight = onBeat(S, part('follow', 0, 0.9));
  const states = [['runs-running-early', 0, seven], ['runs-running-mid', seven, eight], ['runs-running-late', eight, Infinity]];
  return `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-058 AC1, AC2', 'Read again,', 'every 3 seconds.', 110, 170, 720)}
  ${states.map(([src, from, until]) => onBrowser(S, src, 860, 210, 960, S.beat(1), { tilt: 1, show: (t) => t >= from && t < until })).join('')}
  ${terminal(S, 'what the screen drew', [
    [`${dim('fetch ')} ${facts.early?.line ?? ''}`],
    [`${dim('fetch ')} ${facts.mid?.line ?? ''}`],
    [`${dim('fetch ')} ${volt(facts.late?.line ?? '')}`],
    [`${dim('reads while running')} ${ok(facts.reads?.count ?? '')}`],
    [`${dim('usual gap')} ${ok(`${facts.reads?.medianGapMs ?? ''} ms`)}`],
  ], onBeat(S, part('follow', 0, 0.55)), `${at(110, 560, 680)};font-size:22px`, { every: S.BEAT })}
  </div>`;
});

Film.scene('wait', (S) => `
  <div class="fill field--volt">
  ${title(S, 'L2-022 AC3', 'One site silent,', 'three tries.', 110, 150, 760)}
  ${terminal(S, 'what shepherdstable.example received', [
    ...slow.map((hit) => [`${dim(clock(hit.at))}  ${key(`GET ${hit.path}`)}  ${hit.status ? ok(hit.status) : warn('no answer')}`]),
    [`${dim('time-out from Settings:')} ${ok(`${facts.timeoutSeconds ?? ''} s`)}`],
  ], onBeat(S, part('wait', 0, 0.3)), `${at(110, 520, 800)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${closeup('pipeline-late', `${at(1000, 220, 800)}`, pop(S, S.beat(2), { tilt: 1 }))}
  </div>`, { after: 0.6 });

// ── Act 3: once, and done ────────────────────────────────────────────────────────────────────
Film.scene('again', (S) => `
  <div class="fill field--paper" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-006 AC2 · L2-047 AC2', 'Already running,', 'no error.', 110, 150, 760)}
  ${terminal(S, 'the second window’s Run now', [
    [`${key(facts.conflict?.request ?? '')}  ${bad(facts.conflict?.status ?? '')}`],
    ...json(facts.conflict?.body ?? {}, { only: ['title', 'status', 'code', 'run_id'] }),
    [`${dim('notifications shown:')} ${ok(facts.secondWindow?.toasts ?? '')}`],
  ], onBeat(S, part('again', 0, 0.4)), `${at(110, 520, 760)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${onBrowser(S, 'second-window', 920, 200, 880, S.beat(2), { tilt: 1 })}
  ${pill(S, onBeat(S, part('again', 0, 0.8)), facts.secondWindow?.search ?? '', 'plain', `${at(920, 820, 0)};width:auto`)}
  </div>`, { before: 0.6 });

Film.scene('done', (S) => `
  <div class="fill field--blue">
  ${title(S, 'L2-058 AC3 · L2-076 AC3', 'It ends,', 'and says so.', 110, 160, 720)}
  ${onBrowser(S, 'runs-finished', 860, 170, 940, S.beat(1), { tilt: -1 })}
  ${pill(S, onBeat(S, part('done', 0, 0.2)), facts.ended?.meta ?? '', 'plain', `${at(110, 450, 0)};width:auto`)}
  ${closeup('toast-finished', `${at(110, 540, 560)}`, pop(S, onBeat(S, part('done', 0, 0.45)), { tilt: -1 }))}
  ${closeup('issue-timeout', `${at(110, 850, 1080)}`, pop(S, onBeat(S, part('done', 0, 0.85)), { tilt: 1 }))}
  </div>`);

Film.scene('overview', (S) => {
  const last = facts.list?.items?.[0] ?? {};
  return `
  <div class="fill field--white"><div class="grid-lines"></div>
  ${title(S, 'L2-043 AC6 · L2-006 AC1', 'Last run,', 'started by hand.', 110, 150, 760)}
  ${terminal(S, 'the runs list, as the API serves it', [
    ...json(last, { only: ['id', 'trigger', 'outcome', 'duration_ms'] }),
  ], onBeat(S, part('overview', 0, 0.6)), `${at(1000, 150, 760)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${closeup('card-last', `${at(110, 560, 1300)}`, pop(S, onBeat(S, part('overview', 0, 0.15)), { tilt: -1 }))}
  </div>`;
});

Film.scene('widths', (S) => {
  const shots = [['xs', 390, 780], ['m', 768, 1024], ['l', 1024, 768], ['xl', 1440, 900]].map(([s, width, height]) => ({ src: `shots/runs-running-${s}.png`, width, height }));
  const grown = Math.max(part('widths', 0, 0.9), S.length - 2 * S.BEAT);
  return `
  <div class="fill field--paper" ${zoomOut(S, 960, 600)}>
  <h1 class="headline headline--sm" style="position:absolute;left:0;right:0;top:64px;text-align:center">${S.words(S.beat(1), 'Followed live,', { accent: 'at every width.' })}</h1>
  ${S.grow(shots, (t) => 3 * ease.inOut(prog(t, S.beat(3), Math.max(1, grown - S.beat(3)))), { height: 780, style: 'position:absolute;left:0;right:0;top:220px' })}
  </div>`;
}, { after: 0.7 });

Film.scene('proof', (S) => `
  <div class="fill field--ink" ${zoomIn(S)}><div class="grid-lines"></div>
  ${terminal(S, 'every check, on this machine', [
    prompt('dotnet test'),
    [`  ${ok('1007 passed')}`],
    prompt('npm test'),
    [`  ${ok('616 passed')}`],
  ], 0.1, `${at(80, 250, 620)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${title(S, 'What the tests prove', 'One at a time,', 'followed live.', 780, 110, 1000)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.25)), 'A start while one runs: 409 run_in_progress with its id, and no run made')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.5)), 'Two starts at the same moment make exactly one run')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.75)), 'A running run is read no sooner than every 3 seconds; the reads stop when it ends')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('follow');
bug();

Film.start();
