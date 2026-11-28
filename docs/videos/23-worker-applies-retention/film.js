// Journey 23 · Worker applies retention. Eight scenes on the 93 BPM grid of Beautiful Boom Bap (a bar is 2.58 s).
// The pictures are the running admin app on a recording stage, taken by shots.ts: three stand-in
// sites collected, "Keep articles for" set to 1 month on Settings, the stage's clock moved to a few
// minutes before 03:00 Toronto time, and the worker's own retention run at 03:00. Every count, time
// and response a terminal prints is read from facts.js, which the recording wrote. Every position
// is a pure function of the scene's time (docs/videos/README.md).
const { facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, prompt, ok, warn, dim, key, volt, json, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 23 · Worker applies retention';
const clock = facts.clock ?? {};
const second = facts.secondRun ?? {};
const run = facts.retentionRun ?? {};
const before = facts.rowsBefore ?? {};
const after = facts.rowsAfter ?? {};
const runsBefore = facts.runsBefore ?? {};
const runsAfter = facts.runsAfter ?? {};
const toronto = (iso) => (iso ? new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', dateStyle: 'medium', timeStyle: 'short', hour12: false }).format(new Date(iso)) : '');
const pad = (text, n) => String(text).padEnd(n, ' ').replace(/ /g, '&nbsp;');
const row = (name, from, to, note = '') => [`${pad(name, 19)}${pad(`${from} → ${to}`, 10)}${from - to ? warn(`−${from - to}`) : ok('kept')}${note ? `  ${dim(note)}` : ''}`];

// ── Act 1: what is kept, and for how long ────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'Kept for a while,',
  accent: 'then let go.',
  width: 860,
  device: (S) => onBrowser(S, 'settings-saved', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('collected', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-079 · L2-048 AC1', 'Nine articles,', 'one run on record.', 110, 200, 720)}
  ${onBrowser(S, 'articles-old', 880, 250, 940, S.beat(1), { tilt: -2 })}
  ${closeup('tabs-old', `${at(110, 640, 700)}`, pop(S, onBeat(S, part('collected', 0, 0.35)), { tilt: -1 }))}
  ${pill(S, onBeat(S, part('collected', 0, 0.8)), `${(facts['history-old']?.metas ?? [''])[0]}`, 'plain', `${at(110, 790, 0)};width:auto`)}
  </div>`);

Film.scene('period', (S) => `
  <div class="fill field--blue" ${push(S)}>
  ${title(S, 'L2-070 · L2-079 AC5', 'One month,', 'set on Settings.', 110, 170, 700)}
  ${closeup('storage-before', `${at(110, 620, 700)}`, pop(S, onBeat(S, part('period', 0, 0.15)), { tilt: -1 }))}
  ${closeup('storage-saved', `${at(860, 240, 960)}`, pop(S, onBeat(S, part('period', 0, 0.6)), { tilt: 1 }))}
  </div>`, { after: 0.6 });

// ── Act 2: a month on ────────────────────────────────────────────────────────────────────────
Film.scene('later', (S) => `
  <div class="fill field--volt" ${push(S)}>
  ${title(S, 'L2-005 · L2-079 AC1', 'A month on,', 'new stories in.', 110, 150, 780, 'headline--sm')}
  ${terminal(S, 'the stage’s clock, Toronto time', [
    [`${dim('was   ')} ${toronto(clock.from)}`],
    [`${dim('now   ')} ${volt(toronto(clock.to))}`],
    [`${dim('worker')} restarted on the new time`],
    [''],
    [`${key(second.id ?? '')} ${dim('trigger')} ${second.trigger ?? ''}`],
    [`  ${ok(second.outcome ?? '')}  ${dim('added')} ${second.added ?? ''}  ${dim('at')} ${toronto(second.started_at)}`],
  ], onBeat(S, part('later', 0, 0.05)), `${at(110, 500, 780)};font-size:22px`, { every: S.BEAT })}
  ${onBrowser(S, 'articles-both', 960, 230, 860, onBeat(S, part('later', 0, 0.55)), { tilt: -2 })}
  ${closeup('tabs-both', `${at(1000, 850, 640)}`, pop(S, onBeat(S, part('later', 0, 0.88)), { tilt: -1 }))}
  </div>`, { before: 0.6 });

Film.scene('night', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-079 AC1–AC4', 'At three,', 'retention runs.', 110, 150, 760)}
  ${pill(S, onBeat(S, part('night', 0, 0.05)), `started ${toronto(run.started_at)} · nobody asked`, 'volt', `${at(110, 470, 0)};width:auto`)}
  ${terminal(S, 'the retention run, as the admin API serves it', [
    prompt(run.request ?? ''),
    ...json(run, { only: ['worker', 'trigger', 'started_at', 'finished_at', 'outcome', 'deleted'] }),
  ], onBeat(S, part('night', 0, 0.12)), `${at(960, 150, 860)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${terminal(S, 'rows in the database, before → after', [
    row('articles', before.Articles, after.Articles),
    row('events', before.Events, after.Events),
    row('runs (collection)', runsBefore.collection, runsAfter.collection),
    row('audit entries', before.AuditEntries, after.AuditEntries),
    row('organizations', before.Organizations, after.Organizations, 'a source names each'),
    [`${pad('counted', 29)}${volt(run.deleted ?? '')}`],
  ], onBeat(S, part('night', 0, 0.62)), `${at(110, 580, 780)};font-size:22px`, { every: S.BEAT * 0.6 })}
  </div>`);

Film.scene('after', (S) => `
  <div class="fill field--white" ${zoomOut(S, 520, 640)}><div class="grid-lines"></div>
  ${title(S, 'L2-079 AC1, AC3, AC5', 'November’s gone,', 'January’s kept.', 110, 110, 1500, 'headline--sm')}
  ${onBrowser(S, 'articles-after', 110, 380, 820, onBeat(S, part('after', 0, 0.02)), { tilt: -1.5 })}
  ${onBrowser(S, 'runs-after', 990, 380, 820, onBeat(S, part('after', 0, 0.55)), { tilt: 1.5 })}
  ${pill(S, onBeat(S, part('after', 0, 0.85)), `November’s run, asked for by its id: ${facts.oldRunStatus?.status ?? ''}`, 'warn', `${at(990, 975, 0)};width:auto`)}
  </div>`, { after: 0.7 });

Film.scene('proof', (S) => `
  <div class="fill field--ink" ${zoomIn(S)}><div class="grid-lines"></div>
  ${terminal(S, 'every check, on this machine', [
    prompt('dotnet test'),
    [`  ${ok('1031 passed')}`],
    prompt('npm test'),
    [`  ${ok('617 passed')}`],
  ], 0.1, `${at(80, 250, 620)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${title(S, 'What the tests prove', 'Past the cutoff,', 'deleted and counted.', 780, 110, 1080)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.25)), 'An article collected a tick before the cutoff is deleted; one at the cutoff is kept')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.5)), 'An event goes with its expired article; an organization stays while anything names it')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.75)), 'At 03:00 Toronto the worker runs on its own, and the next run waits a day')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('night');
bug();

Film.start();
