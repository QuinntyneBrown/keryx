// Journey 13 · Staff checks the Overview. Eleven scenes on the 93 BPM grid of Beautiful Boom Bap (a bar is 2.58 s).
// The pictures are the running admin app on a recording stage, taken by shots.ts after real runs of
// the real worker over stand-in sites; every line a terminal prints is read from facts.js, which the
// recording wrote from the admin API serving the same screen. Every position is a pure function of
// the scene's time (docs/videos/README.md).
const { ease, prog, facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, prompt, ok, bad, warn, dim, key, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 13 · Staff checks the Overview';
const fresh = facts.fresh ?? {};
const served = facts.served ?? {};
const screen = facts.screen ?? {};
const clear = facts.clear?.screen ?? {};
const run = facts.running ?? {};
const short = (text, n) => (text.length > n ? `${text.slice(0, n - 1)}…` : text);
const pad = (text, n) => text.padEnd(n, ' ');

// ── Act 1: before and after the first runs ────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'The day’s runs,',
  accent: 'at a glance.',
  width: 860,
  device: (S) => onBrowser(S, 'overview', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('fresh', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-046 AC2', 'Before the first run,', 'nothing collected yet.', 110, 170, 860, 'headline--sm')}
  ${closeup('fresh-empty', `${at(110, 540, 860)}`, pop(S, onBeat(S, part('fresh', 0, 0.4)), { tilt: -1 }))}
  ${terminal(S, 'what the admin API served', [
    [`${key('has_sources')} ${ok(String(fresh.served?.has_sources))}  ${dim((fresh.sources ?? []).map(([kind, name]) => `${kind} “${name}”`).join(', '))}`],
    [`${key('has_runs')}    ${warn(String(fresh.served?.has_runs))}   ${key('last_run')} ${String(fresh.served?.last_run)}`],
  ], onBeat(S, part('fresh', 0, 0.7)), `${at(110, 860, 860)};font-size:22px`, { every: S.BEAT })}
  ${onBrowser(S, 'fresh', 1000, 260, 800, S.beat(2), { tilt: 2 })}
  </div>`);

Film.scene('running', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-043 AC3 · L2-045 AC4', 'The first run,', 'followed as it runs.', 110, 150, 860, 'headline--sm')}
  ${onBrowser(S, 'running-late', 1000, 230, 800, S.beat(1), { tilt: -2 })}
  ${closeup('running-mid-card', `${at(110, 470, 820)}`, pop(S, onBeat(S, part('running', 0, 0.2)), { tilt: -1 }))}
  ${closeup('running-late-card', `${at(110, 620, 820)}`, pop(S, onBeat(S, part('running', 0, 0.45)), { tilt: 1 }))}
  ${pill(S, onBeat(S, part('running', 0, 0.55)), `${run.late?.meta?.split(' · ')[1] ?? ''} · ${run.kept ? 'same page, not reloaded' : 'page reloaded'}`, 'volt', `${at(110, 780, 0)};width:auto`)}
  ${closeup('running-attention', `${at(1180, 770, 546)}`, pop(S, onBeat(S, part('running', 0, 0.85)), { tilt: -1 }))}
  </div>`);

Film.scene('clear', (S) => `
  <div class="fill field--volt">
  ${title(S, 'L2-043 AC2 · L2-045 AC4', 'Every source answered,', 'all clear.', 110, 170, 760)}
  ${onBrowser(S, 'all-clear', 900, 230, 900, S.beat(1), { tilt: -2 })}
  ${closeup('clear-stats', `${at(110, 560, 500)}`, pop(S, onBeat(S, part('clear', 0, 0.45)), { tilt: -1 }))}
  ${closeup('all-clear-card', `${at(330, 760, 546)}`, pop(S, onBeat(S, part('clear', 0, 0.8)), { tilt: 1 }))}
  </div>`);

// ── Act 2: a run with problems, read part by part ─────────────────────────────────────────────
Film.scene('card', (S) => `
  <div class="fill field--blue" ${push(S)}>
  ${title(S, 'L2-043 AC1, AC5', `${screen.headline ?? ''},`, 'said in words.', 110, 150, 1300, 'headline--sm')}
  ${closeup('card-top', `${at(110, 470, 1700)}`, pop(S, onBeat(S, part('card', 0, 0.3)), { tilt: -1 }))}
  <div style="${at(110, 800, 1700)};display:flex;gap:16px;flex-wrap:wrap">
    ${(screen.stats ?? []).map((label, i) => pill(S, onBeat(S, part('card', 0, 0.62 + i * 0.12)), `${label} ${screen.values?.[i] ?? ''}${i === 2 ? ` · ${screen.subs?.[0] ?? ''}` : ''}`, i === 1 ? 'warn' : 'volt')).join('')}
  </div>
  ${pill(S, onBeat(S, part('card', 0, 0.95)), `run ${served.last_run?.id ?? ''} · ${served.last_run?.outcome ?? ''} · sources ${served.last_run?.sources_ok ?? ''}/${served.last_run?.sources_total ?? ''}`, 'plain', `${at(110, 900, 0)};width:auto`)}
  </div>`, { before: 0.6 });

Film.scene('chart', (S) => {
  const bars = screen.bars ?? [];
  const statuses = screen.statuses ?? [];
  return `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-044 AC1, AC2', 'One bar a run,', 'oldest first.', 110, 170, 800)}
  ${terminal(S, 'each bar, as a screen reader hears it', bars.map((label, i) => [`${pad(label, 30)} ${statuses[i] === 'success' ? ok(statuses[i]) : warn(statuses[i] ?? '')}`]),
    onBeat(S, part('chart', 0, 0.2)), `${at(960, 150, 800)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${closeup('card-chart', `${at(110, 560, 1700)}`, pop(S, onBeat(S, part('chart', 0, 0.12)), { tilt: 0 }))}
  </div>`;
});

Film.scene('latest', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-045 AC1', 'Seven newest,', 'Review marked.', 110, 170, 780)}
  ${terminal(S, `the 7 newest of ${served.articlesTotal ?? ''}, as served`, (served.latest ?? []).map(({ title: name, status }) => [`${pad(short(name, 34), 35)}${status === 'needs_review' ? warn(status) : status === 'hidden' ? dim(status) : ok(status)}`]),
    onBeat(S, part('latest', 0, 0.25)), `${at(80, 560, 820)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${closeup('latest', `${at(960, 140, 840)}`, pop(S, S.beat(2), { tilt: 1 }))}
  </div>`);

Film.scene('attention', (S) => `
  <div class="fill field--white"><div class="grid-lines"></div>
  ${title(S, 'L2-045 AC2 · L2-042 AC3', 'Errors first,', 'then warnings.', 110, 170, 800)}
  ${terminal(S, `open issues: ${served.issuesTotal ?? ''}, at most 5 shown`, (served.issues ?? []).map(({ severity, kind, subject_name }) => [`${severity === 'error' ? bad(pad(severity, 8)) : warn(pad(severity, 8))}${pad(kind, 18)}${dim(short(subject_name ?? '', 28))}`]),
    onBeat(S, part('attention', 0, 0.3)), `${at(110, 560, 900)};font-size:22px`, { every: S.BEAT })}
  ${closeup('attention', `${at(1180, 150, 546)}`, pop(S, onBeat(S, part('attention', 0, 0.15)), { tilt: -1 }))}
  ${closeup('runs-badge', `${at(110, 850, 378)}`, pop(S, onBeat(S, part('attention', 0, 0.75)), { tilt: 1 }))}
  ${pill(S, onBeat(S, part('attention', 0, 0.8)), `badge ${facts.badge?.digit ?? ''}, read as “Runs, ${(facts.badge?.read ?? '').replace(/^\d+,\s*/, '')}”`, 'warn', `${at(110, 990, 0)};width:auto`)}
  </div>`);

Film.scene('widths', (S) => {
  const shots = [['-xs', 390, 780], ['-m', 768, 1024], ['-l', 1024, 768], ['', 1440, 900]].map(([s, width, height]) => ({ src: `shots/overview${s}.png`, width, height }));
  const grown = part('widths', 0, 0.9);
  return `
  <div class="fill field--panel" ${zoomOut(S, 960, 600)}>
  <h1 class="headline headline--sm" style="position:absolute;left:0;right:0;top:64px;text-align:center">${S.words(S.beat(1), 'Stats in a row,', { accent: 'lists stacked.' })}</h1>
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
  ${title(S, 'What the tests prove', 'The run followed,', 'errors first.', 780, 110, 1000)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.3)), 'With only the first run in progress, a run exists and there is no last run')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.55)), 'The card goes from 38 to 52 of 64 sources checked as the run is read, the status read once')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.8)), 'Open issues: errors first, then the longest streak; muted and closed ones left out')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('clear');
bug();

Film.start();
