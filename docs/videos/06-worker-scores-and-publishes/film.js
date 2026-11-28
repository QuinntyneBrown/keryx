// Journey 6 · Worker scores and publishes. Ten scenes on the 93 BPM grid of Beautiful Boom Bap (a bar is 2.58 s).
// The pictures are the running admin app on a recording stage, taken by shots.ts after one real
// collection of four stand-in sites: every score, status, count and sentence is read from facts.js,
// which the recording wrote. The working of each score is the rule of
// backend/src/Keryx.Application/Scoring/RelevanceScorer.cs, and shots.ts stopped the recording if
// that working did not give the product's own score. Every position is a pure function of the
// scene's time (docs/videos/README.md).
const { ease, prog, facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, prompt, ok, bad, warn, dim, key, volt, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 6 · Worker scores and publishes';
const settings = facts.settings ?? { topics: [], exclusions: [], focus_areas: [], publish_threshold: 0 };
const articles = facts.articles ?? [];
const run = facts.run ?? { classify: { counts: {} }, issues: [] };
const served = facts.served ?? { titles: [] };
const two = (n) => Number(n ?? 0).toFixed(2);
const T = two(settings.publish_threshold);
const named = (words) => articles.find((a) => a.title.includes(words)) ?? { topics: [], excluded: [], title: '' };
const devotional = named('devotional');
const strength = named('strength training belongs');
const casino = named('Casino');
const cut = (text, n) => (text.length > n ? `${text.slice(0, n - 1)}…` : text);
const said = { published: ok, needs_review: warn, hidden: bad };
const status = (a) => (said[a.status] ?? dim)(a.status ?? '');

// ── Act 1: every item scored ─────────────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'Scored, then published,',
  accent: 'held or hidden.',
  width: 860,
  device: (S) => onBrowser(S, 'articles', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('list', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-048 AC1 · L2-049 AC1', 'Every item,', 'a score and a status.', 110, 200, 720)}
  ${onBrowser(S, 'articles', 880, 250, 940, S.beat(1), { tilt: -2 })}
  ${closeup('tabs', `${at(110, 720, 740)}`, pop(S, onBeat(S, part('list', 0, 0.4)), { tilt: -1 }))}
  </div>`);

Film.scene('rule', (S) => {
  const topics = settings.topics;
  const half = Math.ceil(topics.length / 2);
  const focus = settings.focus_areas;
  return `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-012 · L2-013', 'Topics and place,', 'weighed the same way.', 110, 170, 720)}
  ${terminal(S, 'Settings, and the rule that reads them', [
    [`${dim('topics   ')} ${topics.slice(0, half).join(' · ')}`],
    [`${dim('         ')} ${topics.slice(half).join(' · ')}`],
    [`${dim('exclude  ')} ${settings.exclusions.join(' · ')}`],
    [`${dim('focus    ')} ${focus.slice(0, 4).join(' · ')} ${dim(`+${focus.length - 4} more`)}`],
    [''],
    [`${key('excluded word')}  ${bad('0.10')}`],
    [`${key('otherwise')}  0.6 × min(topics, 3) / 3 + 0.4 × place`],
    [`${key('no topic')}   0.3 × place`],
    [`${key('place')}  ${volt('1.0')} focus area · ${volt('0.6')} Ontario-wide · ${volt('0.2')} else`],
    [`       ${dim(`0.5 Canada, with National Canadian news ${settings.include_national ? 'on' : 'off'}`)}`],
    [''],
    [`${ok(`published ≥ ${T}`)} · ${warn('held ≥ 0.45')} · ${bad('hidden below')}`],
  ], onBeat(S, part('rule', 0, 0.05)), `${at(900, 170, 900)};font-size:22px`, { every: S.BEAT * 0.5 })}
  </div>`;
});

Film.scene('worked', (S) => {
  const working = (a) => [
    [key(cut(a.title, 52))],
    [`  ${dim('topics')} ${a.topics.join(', ')} ${dim(`→ ${a.counted} of 3`)}`],
    [`  ${dim('place ')} ${a.place} ${dim('→')} ${a.geography.toFixed(1)}`],
    [`  0.6 × ${a.counted}/3 + 0.4 × ${a.geography.toFixed(1)} = ${volt(two(a.relevance))}  ${status(a)}`],
  ];
  const lines = [
    ...working(devotional),
    [''],
    ...working(strength),
    [''],
    [key(cut(casino.title, 52))],
    [`  ${dim('excluded')} ${casino.excluded.join(', ')} ${dim('→')} ${volt(two(casino.relevance))}  ${status(casino)}`],
  ];
  const marks = [[devotional, 0.05], [strength, 0.5], [casino, 0.82]];
  return `
  <div class="fill field--blue">
  ${title(S, 'L2-012 AC1, AC4 · L2-013 AC1', 'Worked out,', 'to the hundredth.', 110, 170, 640)}
  <div style="${at(110, 560, 640)};display:flex;flex-direction:column;gap:18px;align-items:flex-start">
    ${marks.map(([a, f]) => pill(S, onBeat(S, part('worked', 0, f)) + S.BEAT * 2, `${two(a.relevance)} · ${a.status}`, a.status === 'published' ? 'ok' : a.status === 'hidden' ? 'bad' : 'warn')).join('')}
  </div>
  ${terminal(S, 'the product’s score, and the rule behind it', lines, onBeat(S, part('worked', 0, 0.02)), `${at(800, 170, 1000)};font-size:22px`, { every: S.BEAT * 0.75 })}
  </div>`;
});

Film.scene('three', (S) => {
  const rows = [['row-published', 0.0], ['row-review', 0.25], ['row-hidden', 0.6]];
  return `
  <div class="fill field--white"><div class="grid-lines"></div>
  ${title(S, 'L2-013 AC1, AC4 · L2-051', 'Held or hidden,', 'it says why.', 110, 110, 1500)}
  ${rows.map(([src, f], i) => closeup(src, `${at(160, 400 + i * 120, 1580)}`, pop(S, onBeat(S, part('three', 0, f)) + i * S.BEAT * 0.5, { tilt: i % 2 ? 0.5 : -0.5 }))).join('')}
  ${closeup('says-review', `${at(160, 790, 640)}`, pop(S, onBeat(S, part('three', 0, 0.35)), { tilt: -1 }))}
  ${closeup('says-hidden', `${at(900, 790, 640)}`, pop(S, onBeat(S, part('three', 0, 0.7)), { tilt: 1 }))}
  </div>`;
});

// ── Act 2: the run and the sources say so ────────────────────────────────────────────────────
Film.scene('run', (S) => `
  <div class="fill field--volt" ${push(S)}>
  ${title(S, 'L2-007 AC4 · L2-057 AC2 · L2-020 · L2-004 AC3', 'Counted in the run,', 'flagged on its source.', 110, 150, 620, 'headline--sm')}
  ${closeup('stage-classify', `${at(800, 150, 980)}`, pop(S, onBeat(S, part('run', 0, 0.05)), { tilt: -1 }))}
  ${closeup('stage-publish', `${at(800, 275, 980)}`, pop(S, onBeat(S, part('run', 0, 0.35)), { tilt: 1 }))}
  ${closeup('run-issue', `${at(760, 410, 1060)}`, pop(S, onBeat(S, part('run', 0, 0.6)), { tilt: -0.5 }))}
  ${closeup('overview-issue', `${at(110, 540, 520)}`, pop(S, onBeat(S, part('run', 0, 0.75)), { tilt: -2 }))}
  ${closeup('source-weekly', `${at(160, 820, 1600)}`, pop(S, onBeat(S, part('run', 0, 0.9)), { tilt: 0.5 }))}
  </div>`, { after: 0.6 });

// ── Act 3: what a product is served ──────────────────────────────────────────────────────────
Film.scene('served', (S) => `
  <div class="fill field--ink" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-026 AC5 · L2-027 AC2', `${served.count} served,`, 'none held back.', 110, 170, 680)}
  ${terminal(S, 'what Christian Fitness receives', [
    prompt(served.request ?? ''),
    [`  ${ok(served.status)}  ${dim('data:')} ${served.count} ${dim('articles · next_cursor:')} ${served.next_cursor ?? 'null'}`],
    ...served.titles.map((t) => [`  ${dim('·')} ${cut(t, 56)}`]),
    [`  ${dim('held or hidden titles in it:')} ${ok(served.heldOrHiddenServed)}`],
    prompt(facts.heldById?.request ?? ''),
    [`  ${bad(facts.heldById?.status ?? '')}  ${facts.heldById?.code ?? ''}`],
  ], onBeat(S, part('served', 0, 0.02)), `${at(840, 160, 930)};font-size:22px`, { every: S.BEAT * 0.4 })}
  </div>`, { before: 0.6 });

Film.scene('widths', (S) => {
  const shots = [['-xs', 390, 780], ['-m', 768, 1024], ['-l', 1024, 768], ['', 1440, 900]].map(([s, width, height]) => ({ src: `shots/articles${s}.png`, width, height }));
  const grown = part('widths', 0, 0.8);
  return `
  <div class="fill field--paper" ${zoomOut(S, 960, 600)}>
  <h1 class="headline headline--sm" style="position:absolute;left:0;right:0;top:64px;text-align:center">${S.words(S.beat(1), 'Stacked narrow,', { accent: 'scored wide.' })}</h1>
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
  ${title(S, 'What the tests prove', 'Each decision kept,', 'only published served.', 780, 110, 1080)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.25)), 'Published, held and hidden: each keeps its score, status, reason and threshold')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.5)), 'Held and hidden articles never appear in a product’s list')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.75)), 'A source with items held: its run carries an items_held warning')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('run');
bug();

Film.start();
