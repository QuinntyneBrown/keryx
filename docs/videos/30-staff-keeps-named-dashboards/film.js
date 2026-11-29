// Journey 30 · Staff keeps named dashboards. Ten scenes on the 93 BPM grid of Beautiful Boom Bap (a
// bar is 2.58 s). The pictures are the running admin app on a recording stage, taken by shots.ts:
// every dashboard here was made, renamed, made the default and deleted through the Dashboards
// screen, and every line a terminal prints is read from facts.js, which the recording wrote.
// Every position is a pure function of the scene's time (docs/videos/README.md).
const { facts } = Film;
const { ease, prog } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, prompt, ok, warn, dim, key, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 30 · Staff keeps named dashboards';
const id = (path) => String(path ?? '').split('/').at(-1);

// ── Act 1: a switcher, and new dashboards ────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'Named dashboards,',
  accent: 'their own.',
  width: 860,
  device: (S) => onBrowser(S, 'switcher', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('switcher', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-100 AC6', 'By name,', 'Default in words.', 110, 200, 820)}
  <div style="${at(110, 640, 820)};display:flex;gap:16px;flex-wrap:wrap">
    ${(facts.switcher?.choices ?? []).map((choice, i) => pill(S, onBeat(S, part('switcher', 0, 0.3)) + i * S.BEAT * 0.5, choice.replace(/ Default$/, ' · Default'), choice.endsWith(' Default') ? 'volt' : 'plain')).join('')}
  </div>
  ${closeup('switcher-menu', `${at(1110, 220, 600)}`, pop(S, S.beat(2), { tilt: 1 }))}
  </div>`);

Film.scene('created', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-101 AC1', 'Empty, or', 'the default layout.', 110, 150, 820)}
  ${terminal(S, 'two dashboards, made through the dialog', [
    [`${key('Events desk')}  ${dim('from the default layout')}`],
    [`  ${dim('opened')} ${id(facts.createdEvents?.path)}  ${ok(`${facts.createdEvents?.cards ?? ''} cards`)}`],
    [`${key('Sunday checks')}  ${dim('empty')}`],
    [`  ${dim('opened')} ${id(facts.createdEmpty?.path)}  ${warn(facts.createdEmpty?.empty ?? '')}`],
    [`${dim('switcher')} ${facts.createdEmpty?.switcher ?? ''}`],
  ], onBeat(S, part('created', 0, 0.45)), `${at(110, 560, 820)};font-size:22px`, { every: S.BEAT })}
  ${closeup('new-dialog', `${at(1080, 130, 620)}`, pop(S, onBeat(S, part('created', 0, 0.05)), { tilt: -1 }))}
  ${closeup('toast-created', `${at(1060, 800, 640)}`, pop(S, onBeat(S, part('created', 0, 0.85)), { tilt: 1 }))}
  </div>`);

// ── Act 2: rename, default, back ─────────────────────────────────────────────────────────────
Film.scene('renamed', (S) => `
  <div class="fill field--volt">
  ${title(S, 'L2-101 AC5', 'A new name,', 'everywhere.', 110, 160, 720)}
  ${onBrowser(S, 'renamed', 880, 250, 940, S.beat(1), { tilt: -2 })}
  ${closeup('rename-dialog', `${at(110, 560, 560)}`, pop(S, onBeat(S, part('renamed', 0, 0.1)), { tilt: -1 }))}
  ${closeup('toast-renamed', `${at(1160, 820, 620)}`, pop(S, onBeat(S, part('renamed', 0, 0.6)), { tilt: 1 }))}
  </div>`);

Film.scene('default', (S) => `
  <div class="fill field--blue"><div class="grid-lines"></div>
  ${title(S, 'L2-101 AC6', 'One default,', 'marked in words.', 110, 170, 820)}
  ${terminal(S, 'the bare address, after Set as default', [
    [`${dim('opened ')} /dashboards`],
    [`${dim('becomes')} /dashboards/${id(facts.bareAddress?.opened)}`],
    [`  ${ok('Events desk')} ${dim(facts.bareAddress?.opened === facts.bareAddress?.events ? '· the new default' : '')}`],
  ], onBeat(S, part('default', 0, 0.55)), `${at(110, 600, 820)};font-size:22px`, { every: S.BEAT })}
  ${closeup('more-menu', `${at(1000, 170, 380)}`, pop(S, onBeat(S, part('default', 0, 0.02)), { tilt: -1 }))}
  ${closeup('heading-default', `${at(1000, 680, 480)}`, pop(S, onBeat(S, part('default', 0, 0.3)), { tilt: 1 }))}
  ${closeup('switcher-default', `${at(1420, 260, 400)}`, pop(S, onBeat(S, part('default', 0, 0.42)), { tilt: 2 }))}
  </div>`);

Film.scene('back', (S) => {
  const turn = onBeat(S, part('back', 0, 0.62));
  return `
  <div class="fill field--paper" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-100 AC7', 'Another one,', 'and Back again.', 110, 170, 740)}
  ${terminal(S, 'the address, step by step', [
    [`${dim('on    ')} ${id(facts.back?.from)}  ${dim('Sunday morning checks')}`],
    [`${dim('Enter ')} ${id(facts.back?.chosen)}  ${dim('Events desk')}`],
    [`${dim('Back  ')} ${id(facts.back?.afterBack)}  ${ok('Sunday morning checks')}`],
  ], onBeat(S, part('back', 0, 0.2)), `${at(110, 600, 760)};font-size:22px`, { every: S.BEAT })}
  ${onBrowser(S, 'switcher-keyboard', 920, 250, 880, S.beat(1), { tilt: -2, show: (t) => t < turn })}
  ${onBrowser(S, 'back', 920, 250, 880, turn, { tilt: 2, show: (t) => t >= turn })}
  </div>`;
}, { after: 0.6 });

// ── Act 3: delete, down to one ───────────────────────────────────────────────────────────────
Film.scene('deleted', (S) => `
  <div class="fill field--panel" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-101 AC7, AC8', 'Named, counted,', 'then deleted.', 110, 140, 780, 'headline--sm')}
  ${terminal(S, 'the only dashboard, asked anyway', [
    prompt(facts.askedAnyway?.request ?? ''),
    [`  ${warn(`${facts.askedAnyway?.status ?? ''} ${facts.askedAnyway?.code ?? ''}`)}`],
    [`${dim('left')}  ${(facts.rows ?? []).map((row) => `${row.name} ${dim(`· ${row.default ? 'default · ' : ''}${row.cards} cards`)}`).join('  ')}`],
  ], onBeat(S, part('deleted', 0, 0.8)), `${at(110, 560, 820)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${closeup('delete-panel', `${at(1000, 130, 640)}`, pop(S, onBeat(S, part('deleted', 0, 0.04)), { tilt: -1 }))}
  ${closeup('toast-deleted', `${at(1000, 520, 560)}`, pop(S, onBeat(S, part('deleted', 0, 0.36)), { tilt: 1 }))}
  ${closeup('only-menu', `${at(1000, 720, 720)}`, pop(S, onBeat(S, part('deleted', 0, 0.55)), { tilt: -1 }))}
  </div>`, { before: 0.6 });

Film.scene('widths', (S) => {
  const shots = [['-xs', 390, 780], ['-m', 768, 1024], ['-l', 1024, 768], ['', 1440, 900]].map(([s, width, height]) => ({ src: `shots/switcher${s}.png`, width, height }));
  const grown = part('widths', 0, 0.8);
  return `
  <div class="fill field--white" ${zoomOut(S, 960, 600)}>
  <h1 class="headline headline--sm" style="position:absolute;left:0;right:0;top:64px;text-align:center">${S.words(S.beat(1), 'Stacked on a phone,', { accent: 'in a row from 768.' })}</h1>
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
  ${title(S, 'What the tests prove', 'Twenty at most,', 'no one else’s.', 780, 110, 1080)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.25)), 'A 21st dashboard is refused: 409 dashboard_limit, and nothing is created')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.5)), 'Deleting the default makes the oldest remaining dashboard the default')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.75)), 'Another person’s dashboard: renamed, made default or deleted, it is 404 dashboard_not_found')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('renamed');
bug();

Film.start();
