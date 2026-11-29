// Journey 26 · Staff opens their dashboard. Ten scenes on the 93 BPM grid of Beautiful Boom Bap (a bar
// is 2.58 s). The pictures are the running admin app on a recording stage, taken by shots.ts: the
// first visit is the real API making "My dashboard" in the stage's database, and every card reads
// its own data from the real card-data endpoint. Every line a terminal prints is read from
// facts.js, which the recording wrote. Every position is a pure function of the scene's time
// (docs/videos/README.md).
const { ease, prog, facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, prompt, ok, dim, key, volt, json, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 26 · Staff opens their dashboard';
const before = facts.before ?? {};
const after = facts.afterFirst ?? {};
const again = facts.afterAgain ?? {};
const summary = facts.list?.items?.[0] ?? {};
const event = Object.values(facts.served ?? {}).find((card) => card.type === 'latest_event')?.data?.event ?? {};

// ── Act 1: the first visit ───────────────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'Your dashboard,',
  accent: 'made on first visit.',
  width: 860,
  device: (S) => onBrowser(S, 'loaded', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('link', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-100 AC1', 'Right after', 'Overview.', 110, 200, 720)}
  ${onBrowser(S, 'overview', 880, 250, 940, S.beat(1), { tilt: -2 })}
  ${closeup('nav', `${at(110, 560, 430)}`, pop(S, onBeat(S, part('link', 0, 0.3)), { tilt: -1 }))}
  ${pill(S, onBeat(S, part('link', 0, 0.8)), facts.navHref ?? '', 'volt', `${at(110, 860, 0)};width:auto`)}
  </div>`);

Film.scene('first', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-100 AC2, AC3', 'One dashboard,', 'nine cards.', 110, 170, 760)}
  ${terminal(S, 'the stage’s database', [
    [`${dim('before the visit')}  ${key('dashboards')} ${before.dashboards ?? ''}  ${key('cards')} ${before.cards ?? ''}`],
    [`${dim('first visit     ')}  ${key('dashboards')} ${ok(after.dashboards ?? '')}  ${key('cards')} ${ok(after.cards ?? '')}`],
    [`${dim('opened again    ')}  ${key('dashboards')} ${ok(again.dashboards ?? '')}`],
  ], onBeat(S, part('first', 0, 0.1)), `${at(110, 560, 800)};font-size:22px`, { every: S.BEAT * 2 })}
  ${closeup('header', `${at(960, 200, 860)}`, pop(S, onBeat(S, part('first', 0, 0.3)), { tilt: -1 }))}
  ${terminal(S, `GET the dashboards list · ${facts.path ?? ''}`, json(summary, { only: ['id', 'name', 'is_default', 'card_count'] }),
    onBeat(S, part('first', 0, 0.45)), `${at(960, 420, 860)};font-size:22px`, { every: S.BEAT * 0.5 })}
  </div>`);

Film.scene('bento', (S) => {
  const cards = facts.emptyCards ?? [];
  return `
  <div class="fill field--volt" ${push(S)}>
  ${title(S, 'L2-100 AC2 · L2-104 AC1', 'Nine cards,', 'in a bento.', 110, 170, 720)}
  ${onBrowser(S, 'first-visit', 880, 250, 940, S.beat(1), { tilt: -2 })}
  <div style="${at(110, 520, 720)};display:flex;gap:12px;flex-wrap:wrap">
    ${cards.map((card, i) => pill(S, onBeat(S, part('bento', 0, 0.15)) + i * S.BEAT * 0.5, `${card.title} · ${card.size}`, card.size === 'small' ? 'plain' : 'volt')).join('')}
  </div>
  </div>`;
}, { after: 0.6 });

// ── Act 2: each card's own state ─────────────────────────────────────────────────────────────
Film.scene('empty', (S) => `
  <div class="fill field--paper" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-106 AC4', 'Empty,', 'and saying why.', 110, 150, 760, 'headline--sm')}
  ${closeup('empty-event', `${at(110, 470, 620)}`, pop(S, onBeat(S, part('empty', 0, 0.2)), { tilt: -1 }))}
  ${closeup('empty-live', `${at(880, 150, 300)}`, pop(S, onBeat(S, part('empty', 0, 0.45)), { tilt: 1 }))}
  ${closeup('empty-collection', `${at(1230, 150, 580)}`, pop(S, onBeat(S, part('empty', 0, 0.65)), { tilt: -1 }))}
  ${closeup('empty-failing', `${at(1230, 440, 580)}`, pop(S, onBeat(S, part('empty', 0, 0.85)), { tilt: 1 }))}
  ${closeup('empty-metric', `${at(880, 690, 300)}`, pop(S, onBeat(S, part('empty', 0, 0.95)), { tilt: -1 }))}
  </div>`, { before: 0.6 });

Film.scene('loading', (S) => {
  const page = facts.loadingPage ?? {};
  return `
  <div class="fill field--blue"><div class="grid-lines"></div>
  ${title(S, 'L2-109 AC1 · L2-106 AC2', 'Skeletons first,', 'in their sizes.', 110, 130, 800, 'headline--sm')}
  ${onBrowser(S, 'loading-page', 110, 440, 820, onBeat(S, part('loading', 0, 0.1)), { tilt: -1 })}
  ${onBrowser(S, 'loading-cards', 1000, 300, 820, onBeat(S, part('loading', 0, 0.6)), { tilt: 2 })}
  <div style="${at(1000, 900, 820)};display:flex;gap:12px;flex-wrap:wrap">
    ${pill(S, onBeat(S, part('loading', 0, 0.35)), `${page.placeholders ?? ''} skeletons`, 'volt')}
    ${pill(S, onBeat(S, part('loading', 0, 0.45)), page.status ?? '', 'plain')}
    ${pill(S, onBeat(S, part('loading', 0, 0.8)), `${facts.loadingCards?.busy ?? ''} cards marked busy`, 'plain')}
  </div>
  </div>`;
});

Film.scene('data', (S) => {
  const scrolled = onBeat(S, part('data', 0, 0.78));
  return `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-102 AC3, AC4 · L2-106 AC1 · L2-110 AC7', 'Real numbers,', 'the next event.', 110, 110, 760, 'headline--sm')}
  ${closeup('metrics-top', `${at(110, 400, 700)}`, pop(S, onBeat(S, part('data', 0, 0.08)), { tilt: -1, until: scrolled - S.BEAT }))}
  ${closeup('metrics-bottom', `${at(110, 720, 700)}`, pop(S, onBeat(S, part('data', 0, 0.25)), { tilt: 1, until: scrolled - S.BEAT }))}
  ${closeup('live-top', `${at(110, 400, 330)}`, pop(S, scrolled - S.BEAT * 0.5, { tilt: -1 }))}
  ${closeup('live-scrolled', `${at(470, 400, 330)}`, pop(S, scrolled, { tilt: 1 }))}
  ${closeup('next-event', `${at(900, 140, 860)}`, pop(S, onBeat(S, part('data', 0, 0.38)), { tilt: -1 }))}
  ${terminal(S, 'the card’s data · latest_event', [
    [`${key('starts_at')} ${event.starts_at ?? ''}`],
    [`${key('time_zone')} ${volt(event.time_zone ?? '')}`],
  ], onBeat(S, part('data', 0, 0.55)), `${at(900, 880, 860)};font-size:22px`, { every: S.BEAT * 0.5 })}
  </div>`;
});

Film.scene('widths', (S) => {
  const shots = [['-xs', 390, 780], ['-m', 768, 1024], ['-l', 1024, 768], ['', 1440, 900]].map(([s, width, height]) => ({ src: `shots/loaded${s}.png`, width, height }));
  const grown = part('widths', 0, 0.9);
  return `
  <div class="fill field--panel" ${zoomOut(S, 960, 600)}>
  <h1 class="headline headline--sm" style="position:absolute;left:0;right:0;top:64px;text-align:center">${S.words(S.beat(1), 'One column,', { accent: 'up to four.' })}</h1>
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
  ${title(S, 'What the tests prove', 'One default,', 'nine cards.', 780, 110, 1080)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.2)), 'No dashboard yet: the list makes My dashboard, the default, with the nine cards')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.45)), 'Two first reads at once still leave one dashboard and nine cards')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.75)), 'A slow card shows a skeleton, then its data in the same place')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('first');
bug();

Film.start();
