// Journey 31 · Staff watches live cards. Nine scenes on the 93 BPM grid of Beautiful Boom Bap (a bar
// is 2.58 s). The pictures are the running admin app on a recording stage, taken by shots.ts while a
// real collection run, started with "Run now", stored what the stand-in sites published; every line
// a terminal prints is read from facts.js, which the recording wrote. Every position is a pure
// function of the scene's time (docs/videos/README.md).
const { ease, prog, facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, prompt, ok, warn, dim, key, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 31 · Staff watches live cards';
const cut = (text, n) => (String(text).length > n ? `${String(text).slice(0, n - 1)}…` : String(text));
const run = facts.ended?.run ?? {};

// ── Act 1: a run, and the live feed ──────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'A run,',
  accent: 'watched live.',
  width: 860,
  device: (S) => onBrowser(S, 'during', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('start', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-107 AC3 · L2-043', 'Run now,', 'dashboard open.', 110, 170, 760)}
  ${onBrowser(S, 'overview-run-now', 880, 250, 940, S.beat(1), { tilt: -2 })}
  ${closeup('run-now', `${at(110, 560, 230)}`, pop(S, onBeat(S, part('start', 0, 0.45)), { tilt: -2 }))}
  <div style="${at(110, 740, 720)};display:flex;gap:16px;flex-wrap:wrap">
    ${pill(S, onBeat(S, part('start', 0, 0.7)), facts.runNow?.toast?.title ?? '', 'volt')}
    ${pill(S, onBeat(S, part('start', 0, 0.85)), facts.runNow?.toast?.text ?? '', 'plain')}
  </div>
  </div>`);

Film.scene('live', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-107 AC1 · L2-102 AC2', 'Stored,', 'then shown.', 110, 150, 700)}
  ${terminal(S, 'Live collection, newest first', [
    [dim(facts.first?.caption ?? '')],
    ...(facts.second?.items ?? []).slice(0, 3).flatMap((item) => [
      [`${key(item.time)}  ${cut(item.title, 40)}`],
      [`         ${dim(item.meta)}`],
    ]),
  ], onBeat(S, part('live', 0, 0.3)), `${at(110, 520, 700)};font-size:20px`, { every: S.BEAT * 0.5 })}
  ${closeup('live-1', `${at(880, 120, 430)}`, pop(S, onBeat(S, part('live', 0, 0.05)), { tilt: -1 }))}
  ${closeup('live-2', `${at(1350, 170, 430)}`, pop(S, onBeat(S, part('live', 0, 0.8)), { tilt: 1 }))}
  </div>`);

// ── Act 2: the run followed, and paused ──────────────────────────────────────────────────────
Film.scene('progress', (S) => `
  <div class="fill field--volt">
  ${title(S, 'L2-107 AC3', 'The same run,', 'followed.', 110, 200, 720)}
  ${pill(S, onBeat(S, part('progress', 0, 0.2)), `picked up ${facts.runSeenAfterSeconds ?? ''} s after Run now`, 'plain', `${at(110, 640, 0)};width:auto`)}
  ${closeup('run-1', `${at(900, 160, 880)}`, pop(S, onBeat(S, part('progress', 0, 0.3)), { tilt: -1 }))}
  ${closeup('run-2', `${at(900, 590, 880)}`, pop(S, onBeat(S, part('progress', 0, 0.8)), { tilt: 1 }))}
  </div>`);

Film.scene('paused', (S) => `
  <div class="fill field--blue" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-107 AC5', 'Paused', 'means quiet.', 110, 150, 740)}
  ${terminal(S, 'the live card, while paused', [
    [`${dim('paused for')}  ${facts.paused?.seconds ?? ''} s`],
    [`${dim('reads     ')}  ${ok(facts.paused?.readsWhilePaused ?? '')}`],
    [`${dim('shown     ')}  ${facts.paused?.shown ?? ''} items`],
    [`${dim('stored    ')}  ${warn(`${facts.paused?.storedByThen ?? ''} items`)}`],
    [`${dim('resumed   ')}  read after ${facts.resumed?.readAfterMs ?? ''} ms`],
    [`${dim('shown     ')}  ${ok(`${(facts.resumed?.items ?? []).length} items`)}`],
  ], onBeat(S, part('paused', 0, 0.3)), `${at(110, 540, 700)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${closeup('live-paused', `${at(880, 120, 420)}`, pop(S, onBeat(S, part('paused', 0, 0.05)), { tilt: -1 }))}
  ${closeup('live-resumed', `${at(1340, 170, 420)}`, pop(S, onBeat(S, part('paused', 0, 0.78)), { tilt: 1 }))}
  </div>`, { after: 0.6 });

// ── Act 3: the run ends ──────────────────────────────────────────────────────────────────────
Film.scene('ended', (S) => {
  const readAgain = Object.entries(facts.readAtEnd ?? {}).filter(([, read]) => read).map(([name]) => name);
  return `
  <div class="fill field--panel" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-107 AC3, AC4', 'Read again', 'when it ends.', 110, 130, 720, 'headline--sm')}
  ${terminal(S, `${run.id ?? ''} · ${run.outcome ?? ''}`, [
    [dim('read again at the run’s end')],
    ...readAgain.map((name) => [`  ${name}  ${ok('read')}`]),
    [dim('New articles · 24 hours, a metric')],
    [`  at the end ${warn(facts.ended?.metricStill ?? '')}  ${dim(`${(facts.metric?.secondsBetweenReads ?? [])[0] ?? ''} s on`)} ${ok(facts.metric?.value ?? '')}`],
  ], onBeat(S, part('ended', 0, 0.25)), `${at(110, 500, 720)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${closeup('run-after', `${at(900, 110, 800)}`, pop(S, onBeat(S, part('ended', 0, 0.02)), { tilt: -1 }))}
  ${closeup('event-after', `${at(900, 480, 520)}`, pop(S, onBeat(S, part('ended', 0, 0.3)), { tilt: 1 }))}
  ${closeup('metric-after', `${at(1460, 500, 330)}`, pop(S, onBeat(S, part('ended', 0, 0.85)), { tilt: -1 }))}
  </div>`;
}, { before: 0.6 });

Film.scene('widths', (S) => {
  const shots = [['xs', 390, 780], ['m', 768, 1024], ['l', 1024, 768], ['xl', 1440, 900]].map(([s, width, height]) => ({ src: `shots/live-${s}.png`, width, height }));
  const grown = part('widths', 0, 0.8);
  return `
  <div class="fill field--white" ${zoomOut(S, 960, 600)}>
  <h1 class="headline headline--sm" style="position:absolute;left:0;right:0;top:64px;text-align:center">${S.words(S.beat(1), 'On a phone,', { accent: 'one column.' })}</h1>
  ${S.grow(shots, (t) => 3 * ease.inOut(prog(t, S.beat(3), Math.max(1, grown - S.beat(3)))), { height: 780, style: 'position:absolute;left:0;right:0;top:220px' })}
  </div>`;
}, { after: 0.7 });

Film.scene('proof', (S) => `
  <div class="fill field--ink" ${zoomIn(S)}><div class="grid-lines"></div>
  ${terminal(S, 'every check, on this machine', [
    prompt('dotnet test'),
    [`  ${ok('1415 passed')}`],
    prompt('npm test'),
    [`  ${ok('824 passed')}`],
  ], 0.1, `${at(80, 250, 620)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${title(S, 'What the tests prove', 'Fifty at most,', 'each on its timer.', 780, 110, 1080)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.25)), 'A live feed keeps its 50 newest items and releases the rest')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.5)), 'Paused, a live card makes no request; Resume reads it once')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.75)), 'A metric is read again 60 s after its answer; the other types once when a run ends')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('progress');
bug();

Film.start();
