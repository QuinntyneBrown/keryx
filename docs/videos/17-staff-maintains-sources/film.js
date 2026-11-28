// Journey 17 · Staff maintains sources. Ten scenes on the 93 BPM grid of Beautiful Boom Bap (a bar is 2.58 s).
// The pictures are the running admin app on a recording stage, taken by shots.ts: the list, its
// kind chips, a row's menu, Test fetch now, Edit source and Remove source with Undo, each done
// through the screen against the real API, worker and database. Every line a terminal prints is
// read from facts.js, which the recording wrote. Every position is a pure function of the
// scene's time (docs/videos/README.md).
const { ease, prog, facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, prompt, ok, bad, warn, dim, key, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 17 · Staff maintains sources';
// The dialogs' panels in a 1440 × 900 shot.
const EDIT = 'aspect-ratio:430/474;object-fit:cover;object-view-box:inset(18.6% 32.2% 18.6% 32.2%)';
const REMOVE = 'aspect-ratio:349/225;object-fit:cover;object-view-box:inset(35.1% 35.5% 35.1% 35.5%)';
const kinds = facts.kinds ?? {};
const test = facts.testFetch ?? {};
const removal = facts.remove ?? {};
const ROW = 'aspect-ratio:632/79;object-fit:cover;object-view-box:inset(0 45% 0 0)';
const EMPTY = 'aspect-ratio:580/281;object-fit:cover;object-view-box:inset(0 25% 0 25%)';

// ── Act 1: the list ──────────────────────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'Health, edit,',
  accent: 'remove, undo.',
  width: 860,
  device: (S) => onBrowser(S, 'sources-all', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('list', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-062 AC1–AC3 · L2-004 AC1–AC3', 'Failing first,', 'in words.', 110, 150, 760)}
  ${pill(S, S.beat(3), facts.header ?? '', 'plain', `${at(110, 440, 0)};width:auto`)}
  ${onBrowser(S, 'sources-all', 1100, 170, 680, S.beat(1), { tilt: 2 })}
  ${closeup('rows-top', `${at(110, 520, 1400)}`, pop(S, onBeat(S, part('list', 0, 0.12)), { tilt: -1 }))}
  ${closeup('footer', `${at(110, 945, 1400)}`, pop(S, onBeat(S, part('list', 0, 0.85)), { tilt: 1 }))}
  </div>`);

Film.scene('kinds', (S) => `
  <div class="fill field--blue">
  ${title(S, 'L2-062 AC4, AC5', 'One kind', 'at a time.', 110, 150, 760)}
  ${closeup('chips-rss', `${at(110, 430, 840)}`, pop(S, onBeat(S, part('kinds', 0, 0.1)), { tilt: -1 }))}
  ${terminal(S, 'the chip, the address, the list', [
    [`${key(kinds.RSS?.url ?? '')}`],
    [`  ${kinds.RSS?.range ?? ''}`],
    [`${key(kinds['News query']?.url ?? '')}`],
    [`  ${kinds['News query']?.range ?? ''}`],
    [`${key(kinds.Eventbrite?.url ?? '')}`],
    [`  ${warn(kinds.Eventbrite?.title ?? '')}`],
  ], onBeat(S, part('kinds', 0, 0.3)), `${at(110, 560, 860)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${onBrowser(S, 'kind-rss', 1040, 180, 760, S.beat(2), { tilt: 2 })}
  ${closeup('empty-eventbrite', `${at(1000, 640, 820)};${EMPTY}`, pop(S, onBeat(S, part('kinds', 0, 0.7)), { tilt: -1 }))}
  </div>`);

// ── Act 2: one source at a time ──────────────────────────────────────────────────────────────
Film.scene('test', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-063 AC1, AC3', 'Test it now,', 'health waits.', 110, 150, 760)}
  ${closeup('menu', `${at(110, 470, 430)}`, pop(S, onBeat(S, part('test', 0, 0.05)), { tilt: -2 }))}
  ${closeup('toast-test-healthy', `${at(1000, 180, 734)}`, pop(S, onBeat(S, part('test', 0, 0.42)), { tilt: 1 }))}
  ${closeup('toast-test-failing', `${at(1000, 390, 734)}`, pop(S, onBeat(S, part('test', 0, 0.72)), { tilt: -1 }))}
  ${terminal(S, 'what the sites received, and the row after', [
    ...(facts.testRequests ?? []).map((request) => [`${dim('GET')} ${request.replace(/ (\d+)$/, '')}  ${/ 200$/.test(request) ? ok(request.slice(-3)) : bad(request.slice(-3))}`]),
    [`${dim('health after the test:')} ${warn(test.healthAfter ?? '')}`],
  ], onBeat(S, part('test', 0, 0.6)), `${at(1000, 700, 800)};font-size:22px`, { every: S.BEAT * 0.5 })}
  </div>`);

Film.scene('edit', (S) => `
  <div class="fill field--volt">
  ${title(S, 'L2-065 AC1, AC2 · L2-003 AC1', 'Edit it,', 'tested on save.', 110, 170, 760)}
  ${closeup('edit-open', `${at(1140, 170, 540)};${EDIT}`, pop(S, S.beat(2), { tilt: 2 }))}
  ${closeup('toast-saved', `${at(110, 560, 653)}`, pop(S, onBeat(S, part('edit', 0, 0.5)), { tilt: -1 }))}
  ${closeup('row-edited', `${at(110, 790, 940)};${ROW}`, pop(S, onBeat(S, part('edit', 0, 0.75)), { tilt: 1 }))}
  </div>`);

Film.scene('back', (S) => `
  <div class="fill field--white"><div class="grid-lines"></div>
  ${title(S, 'L2-004 AC4', 'Back online,', 'then healthy.', 110, 150, 760)}
  ${closeup('toast-test-back', `${at(110, 470, 734)}`, pop(S, onBeat(S, part('back', 0, 0.35)), { tilt: -1 }))}
  ${pill(S, onBeat(S, part('back', 0, 0.55)), `after the test: ${facts.back?.healthAfterTest ?? ''}`, 'warn', `${at(110, 680, 0)};width:auto`)}
  ${closeup('row-back', `${at(110, 780, 940)};${ROW}`, pop(S, onBeat(S, part('back', 0, 0.8)), { tilt: 1 }))}
  ${onBrowser(S, 'sources-after-run', 1100, 230, 700, S.beat(2), { tilt: 2 })}
  </div>`, { after: 0.6 });

// ── Act 3: remove, and undo ──────────────────────────────────────────────────────────────────
Film.scene('remove', (S) => `
  <div class="fill field--panel" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-065 AC3, AC4 · L2-003 AC3', 'Removed,', 'articles kept.', 110, 140, 780, 'headline--sm')}
  ${closeup('remove-open', `${at(110, 400, 780)};${REMOVE}`, pop(S, onBeat(S, part('remove', 0, 0.05)), { tilt: -1 }))}
  ${closeup('toast-removed', `${at(1020, 150, 653)}`, pop(S, onBeat(S, part('remove', 0, 0.5)), { tilt: 1 }))}
  ${terminal(S, `"Sources" row ${removal.id ?? ''}`, [
    [`${key('removed')}  ${dim('RemovedAt')} ${warn(removal.gone?.removedAt ? 'set' : 'null')}`],
    [`  ${dim('listed')} ${removal.gone?.rows ?? ''}  ${dim('articles linked')} ${ok(removal.gone?.articles ?? '')}`],
    [`${key('undo')}     ${dim('RemovedAt')} ${ok(removal.restored?.removedAt ?? '')}`],
    [`  ${dim('listed')} ${removal.restored?.rows ?? ''}  ${dim('articles linked')} ${ok(removal.restored?.articles ?? '')}`],
  ], onBeat(S, part('remove', 0, 0.58)), `${at(1020, 430, 800)};font-size:22px`, { every: S.BEAT })}
  ${closeup('row-restored', `${at(1020, 740, 800)};${ROW}`, pop(S, onBeat(S, part('remove', 0, 0.85)), { tilt: -1 }))}
  </div>`, { before: 0.6 });

Film.scene('widths', (S) => {
  const shots = [['xs', 390, 780], ['m', 768, 1024], ['l', 1024, 768], ['xl', 1440, 900]].map(([s, width, height]) => ({ src: `shots/sources-${s}.png`, width, height }));
  const grown = part('widths', 0, 0.8);
  return `
  <div class="fill field--paper" ${zoomOut(S, 960, 600)}>
  <h1 class="headline headline--sm" style="position:absolute;left:0;right:0;top:64px;text-align:center">${S.words(S.beat(1), 'Stacked on a phone,', { accent: 'a table wide.' })}</h1>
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
  ${title(S, 'What the tests prove', 'Failing first,', 'nothing lost.', 780, 110, 1080)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.25)), 'Failing first, then needs a look, then healthy, each group by name')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.5)), 'A removed source is neither listed nor fetched; its article is served unchanged')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.75)), 'Undo returns the same source, and the next run fetches it again')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('test');
bug();

Film.start();
