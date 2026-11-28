// Journey 16 · Staff retries failed sources. Ten scenes on the 93 BPM grid of Beautiful Boom Bap (a bar is 2.58 s).
// The pictures are the running admin app on a recording stage, taken by shots.ts: a collection the
// worker really ran against the stand-in sites, and a retry pressed on the Runs screen. Every line a
// terminal prints is read from facts.js, which the recording wrote. Every position is a pure
// function of the scene's time (docs/videos/README.md).
const { ease, prog, facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, prompt, ok, bad, warn, dim, key, json, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 16 · Staff retries failed sources';
// The fetch stage's close-up, its left 55 % (the name and the counts; the time sits far right).
const FETCH = 'aspect-ratio:412/83;object-fit:cover;object-view-box:inset(0 45% 0 0)';
const status = (code) => (code >= 400 ? bad(code) : ok(code));
const before = facts.servedBefore ?? {};
const after = facts.servedAfter ?? {};
const runs = facts.runCount ?? {};
const nothing = facts.nothing ?? {};

// ── Act 1: three sources fail ────────────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'Fetch again',
  accent: 'only what failed.',
  width: 860,
  device: (S) => onBrowser(S, 'failed', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('failed', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-008 AC1, AC2 · L2-021 AC1', 'Six answered,', 'three did not.', 110, 150, 800)}
  ${terminal(S, 'what the three sites answered, first pass', (facts.firstHits ?? []).map((h) => [`${key(`GET ${h.host}${h.path}`)}  ${status(h.status)}`]),
    onBeat(S, part('failed', 0, 0.3)), `${at(110, 500, 800)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${closeup('card-before', `${at(980, 150, 840)}`, pop(S, S.beat(3), { tilt: 1 }))}
  ${closeup('issues-before', `${at(980, 470, 840)}`, pop(S, onBeat(S, part('failed', 0, 0.4)), { tilt: -1 }))}
  </div>`);

Film.scene('press', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-059 AC1 · L2-008 AC3', 'Two came back:', 'one press.', 110, 150, 860)}
  ${closeup('retry-button', `${at(110, 480, 370)}`, pop(S, onBeat(S, part('press', 0, 0.3)), { tilt: -2 }))}
  ${terminal(S, 'the request the screen sent', [
    [`${key(facts.retryRequest?.method ?? '')} ${facts.retryRequest?.path ?? ''}`],
    [`  ${ok(facts.retryRequest?.status ?? '')}`],
    ...json(facts.retryRequest?.body ?? {}),
  ], onBeat(S, part('press', 0, 0.55)), `${at(110, 640, 800)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${onBrowser(S, 'retrying', 960, 140, 880, S.beat(2), { tilt: 2 })}
  ${closeup('toast-started', `${at(1080, 770, 700)}`, pop(S, onBeat(S, part('press', 0, 0.85)), { tilt: -1 }))}
  </div>`);

// ── Act 2: what the retry did ────────────────────────────────────────────────────────────────
Film.scene('asked', (S) => `
  <div class="fill field--volt">
  ${title(S, 'L2-008 AC3 · L2-021 AC2', 'Only what failed', 'was asked.', 110, 150, 760)}
  ${terminal(S, 'requests the sites received, retry', [
    ...(facts.retryHits ?? []).map((h) => [`${key(`GET ${h.host}${h.path}`)}  ${status(h.status)}`]),
    [''],
    [`${dim('six healthy sources ')} ${ok(`${facts.healthyAsked ?? ''} requests`)}`],
    [`${dim('lakeshorewellness.example ')} ${warn(`${facts.lakeshoreAsked ?? ''} requests`)}`],
    [`  ${dim('robots.txt from the first pass, kept 24 h')}`],
  ], onBeat(S, part('asked', 0, 0.1)), `${at(960, 170, 880)};font-size:22px`, { every: S.BEAT })}
  ${closeup('fetch-before', `${at(110, 590, 740)};${FETCH}`, pop(S, S.beat(3), { tilt: -1 }))}
  ${closeup('fetch-after', `${at(110, 800, 740)};${FETCH}`, pop(S, onBeat(S, part('asked', 0, 0.75)), { tilt: 1 }))}
  </div>`);

Film.scene('recovered', (S) => `
  <div class="fill field--blue">
  ${title(S, 'L2-059 AC2 · L2-008 AC4 · L2-042 AC3', 'Two of three,', 'recovered.', 110, 150, 740)}
  ${onBrowser(S, 'retried', 900, 150, 920, S.beat(1), { tilt: -2 })}
  ${closeup('toast-ended', `${at(110, 560, 700)}`, pop(S, onBeat(S, part('recovered', 0, 0.2)), { tilt: -1 }))}
  ${closeup('card-after', `${at(1040, 740, 780)}`, pop(S, onBeat(S, part('recovered', 0, 0.55)), { tilt: 1 }))}
  ${closeup('nav-before', `${at(110, 890, 420)}`, pop(S, S.beat(2), { tilt: -1, until: onBeat(S, part('recovered', 0, 0.82)) }))}
  ${closeup('nav-after', `${at(110, 890, 420)}`, pop(S, onBeat(S, part('recovered', 0, 0.82)), { tilt: 1 }))}
  </div>`);

Film.scene('same', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-008 AC3, AC4', 'Same run,', 'issues closed.', 110, 150, 800)}
  ${terminal(S, 'the run, as the API serves it', [
    [`${dim('id             ')} ${after.id ?? ''}`],
    [`${dim('trigger        ')} ${after.trigger ?? ''}`],
    [`${dim('outcome        ')} ${warn(after.outcome ?? '')}`],
    [`${dim('added          ')} ${before.added ?? ''} → ${ok(after.added ?? '')}`],
    [`${dim('sources_failed ')} ${before.sources_failed ?? ''} → ${ok(after.sources_failed ?? '')}`],
    [`${dim('collection runs')} ${runs.before ?? ''} → ${ok(runs.after ?? '')}`],
  ], onBeat(S, part('same', 0, 0.05)), `${at(110, 500, 800)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${closeup('issues-before', `${at(990, 130, 820)}`, pop(S, S.beat(2), { tilt: -1, until: onBeat(S, part('same', 0, 0.55)) }))}
  ${closeup('issues-after', `${at(960, 300, 880)}`, pop(S, onBeat(S, part('same', 0, 0.55)), { tilt: 1 }))}
  </div>`);

// ── Act 3: nothing to retry, and every width ─────────────────────────────────────────────────
Film.scene('nothing', (S) => `
  <div class="fill field--white" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-059 AC4 · L2-008', 'Nothing failed,', 'nothing to retry.', 110, 150, 900)}
  ${closeup('card-clean', `${at(110, 560, 800)}`, pop(S, onBeat(S, part('nothing', 0, 0.1)), { tilt: -1 }))}
  ${closeup('publish-clean', `${at(110, 820, 740)};${FETCH}`, pop(S, onBeat(S, part('nothing', 0, 0.35)), { tilt: 1 }))}
  ${terminal(S, 'asked anyway, from the admin API', [
    [`${key(nothing.method ?? '')} ${nothing.path ?? ''}`],
    [`  ${bad(nothing.status ?? '')}`],
    ...json(nothing.body ?? {}, { only: ['status', 'code', 'title'] }),
    [`${dim('requests to the sites:')} ${ok(facts.nothingAsked ?? '')}`],
  ], onBeat(S, part('nothing', 0, 0.55)), `${at(980, 200, 840)};font-size:22px`, { every: S.BEAT * 0.5 })}
  </div>`, { before: 0.6 });

Film.scene('widths', (S) => {
  const shots = [['xs', 390, 780], ['m', 768, 1024], ['l', 1024, 768], ['xl', 1440, 900]].map(([s, width, height]) => ({ src: `shots/runs-${s}.png`, width, height }));
  const grown = part('widths', 0, 0.8);
  return `
  <div class="fill field--panel" ${zoomOut(S, 960, 600)}>
  <h1 class="headline headline--sm" style="position:absolute;left:0;right:0;top:64px;text-align:center">${S.words(S.beat(1), 'Alone on a phone,', { accent: 'beside the list from 1024.' })}</h1>
  ${S.grow(shots, (t) => 3 * ease.inOut(prog(t, S.beat(3), Math.max(1, grown - S.beat(3)))), { height: 780, style: 'position:absolute;left:0;right:0;top:220px' })}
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
  ${title(S, 'What the tests prove', 'Only what failed,', 'into the same run.', 780, 110, 1080)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.25)), 'Only the failed sources are fetched again; their items join the same run, and no run is made')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.5)), 'One of two recovers: 1 failed, its issue closed, still completed with issues')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.75)), 'No failed source: 409 nothing_to_retry, and the screen offers no retry')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('asked');
bug();

Film.start();
