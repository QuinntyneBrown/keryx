// Journey 1 · Scaffolding. Ten scenes on the 93 BPM grid of Beautiful Boom Bap (a bar is 2.58 s).
// No screen is the subject: the film shows what the parts printed and answered on a recording
// stage, read from facts.js (which shots.ts wrote), and the admin app's first screens, taken by
// shots.ts from its production build in front of the real API. The CI steps are named as
// .github/workflows/ci.yml names them; no CI run is shown. Every position is a pure function of
// the scene's time (docs/videos/README.md).
const { enter, facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, flow, prompt, ok, bad, dim, key, volt, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 1 · Scaffolding';
const setup = facts.setup ?? [];
const migrations = facts.migrations ?? {};
const again = facts.seedAgain ?? { before: {}, after: {} };
const [live, ready] = facts.health ?? [{}, {}];
const said = facts.ready ?? { api: {}, worker: {} };
const articles = facts.articlesNoKey ?? { body: {} };
const me = facts.meSignedOut ?? { body: {} };
const READY = said.api.line ?? '';
const [readyHead, readyTail] = [READY.slice(0, READY.indexOf(':') + 1), READY.slice(READY.indexOf(':') + 2)];
// The seeded source's row, cut to its name, query, health and region (a 2316 × 172 detail).
const ROW = 'aspect-ratio:1600/172;object-fit:cover;object-view-box:inset(0 30.9% 0 0)';
// Overview's empty state, cut to its icon, words and buttons (a 2320 × 668 detail).
const EMPTY = 'aspect-ratio:1044/561;object-fit:cover;object-view-box:inset(10% 27.5% 6% 27.5%)';

// ── Act 1: the parts, and the database they share ───────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'Built, migrated,',
  accent: 'and alive.',
  width: 860,
  device: (S) => onBrowser(S, 'overview', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('parts', (S) => {
  const when = (f) => onBeat(S, part('parts', 0, f));
  const db = { x: 110 + 2 * (372 + 70), w: 372 };
  return `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'AGENTS.md · L2-095', 'Five parts,', 'one database.', 110, 130, 1200)}
  ${flow(S, [
    { label: 'Admin app', small: 'frontend/projects/admin', app: true, when: when(0.3) },
    { label: 'API', small: 'backend/src/Keryx.Api', when: when(0.42) },
    { label: 'Database', small: 'PostgreSQL', when: when(0.12) },
    { label: 'Worker', small: 'backend/src/Keryx.Worker', when: when(0.58) },
  ], { x: 110, y: 440, w: 1700, h: 170 })}
  <div class="link" style="left:${db.x + db.w / 2 - 3}px;top:618px;width:6px;height:94px"><i style="transform-origin:50% 100%" ${S.ref((el, t) => {
    el.style.transform = `scaleY(${enter(t, when(0.8) - 0.4, 0.4)})`;
  })}></i></div>
  <div class="node" style="left:${db.x}px;top:720px;width:${db.w}px;height:170px" ${S.rise(when(0.8), { y: 30 })}><div>CLI<small>backend/src/Keryx.Cli</small></div></div>
  <p class="lede" style="${at(110, 760, 820)};font-size:30px" ${S.rise(when(0.85))}>The only part that changes the schema: <b>migrate</b>, then <b>seed</b>.</p>
  </div>`;
});

Film.scene('migrate', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-095 AC3, AC4', 'Migrated,', 'then seeded.', 110, 200, 700)}
  ${terminal(S, "what Keryx.Cli printed on a new database", [
    prompt('Keryx.Cli migrate'),
    [`  ${ok(setup[0] ?? '')}`],
    [`  ${dim(`(${facts.setupFailBlocks ?? 0} EF Core fail: blocks left out: the`)}`],
    [`  ${dim(' history table did not exist yet)')}`],
    prompt('Keryx.Cli seed'),
    [`  ${ok(setup[1] ?? '')}`],
    [''],
    [`${key('__EFMigrationsHistory')}  ${volt(migrations.applied ?? '')} ${dim('rows')}`],
    [`  ${dim('first')} ${migrations.first ?? ''}`],
    [`  ${dim('last ')} ${migrations.last ?? ''}`],
  ], onBeat(S, part('migrate', 0, 0.1)), `${at(860, 190, 950)};font-size:22px`, { every: S.BEAT * 0.5 })}
  </div>`);

Film.scene('again', (S) => {
  const rows = ['regions', 'categories', 'settings', 'sources'];
  return `
  <div class="fill field--volt" ${push(S)}>
  ${title(S, 'L2-095 AC3, AC4', 'Run it again,', 'nothing changes.', 110, 200, 760)}
  ${terminal(S, 'the same database, a second time', [
    prompt('Keryx.Cli seed'),
    [`  ${ok(again.printed?.[0] ?? '')}`],
    prompt('Keryx.Cli migrate'),
    [`  ${ok(facts.migrateAgain?.[0] ?? '')}`],
    [''],
    [`${dim('rows       before  after')}`],
    ...rows.map((name) => [`${key(name.padEnd(10))} ${String(again.before[name] ?? '').padStart(6)}  ${ok(String(again.after[name] ?? '').padStart(5))}`]),
    [`${key('migrations')} ${String(migrations.applied ?? '').padStart(6)}  ${ok(String(facts.migrationsAfter ?? '').padStart(5))}`],
  ], onBeat(S, part('again', 0, 0.05)), `${at(850, 170, 960)};font-size:22px`, { every: S.BEAT * 0.4 })}
  </div>`;
}, { after: 0.6 });

// ── Act 2: running, and locked ───────────────────────────────────────────────────────────────
Film.scene('health', (S) => `
  <div class="fill field--blue" ${push(S)}>
  ${title(S, 'L2-095 AC1, AC2, AC5', 'Alive,', 'and ready.', 110, 150, 760)}
  ${terminal(S, 'no credential', [
    [`${key(`GET ${live.route ?? ''}`)}   ${ok(live.status ?? '')} ${dim(live.type ?? '')}`],
    [`  ${live.body ?? ''}`],
    [`${key(`GET ${ready.route ?? ''}`)}  ${ok(ready.status ?? '')} ${dim(ready.type ?? '')}`],
    [`  ${ready.body ?? ''}`],
  ], onBeat(S, part('health', 0, 0.1)), `${at(110, 560, 720)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${terminal(S, 'what each process logged as it started', [
    [`${volt('api')}`],
    [`  ${dim(said.api.category ?? '')}`],
    [`  ${readyHead}`],
    [`  ${readyTail}`],
    [''],
    [`${volt('worker')}`],
    [`  ${dim(said.worker.category ?? '')}`],
    [`  ${readyHead}`],
    [`  ${readyTail}`],
  ], onBeat(S, part('health', 0, 0.55)), `${at(900, 230, 910)};font-size:22px`, { every: S.BEAT * 0.4 })}
  </div>`, { before: 0.6 });

Film.scene('locked', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-033 AC1 · L2-039 AC1', 'Locked', 'by default.', 110, 150, 760)}
  ${terminal(S, 'as a product, and as a browser, sends them', [
    [`${key('GET /v1/articles')}  ${dim('no key')}`],
    [`  ${bad(articles.status ?? '')} ${dim(articles.type ?? '')}`],
    ...Film.kit.json(articles.body, { only: ['title', 'status', 'code'] }).map(([html]) => [`  ${html}`]),
    [''],
    [`${key('GET /admin/v1/me')}  ${dim('signed out')}`],
    [`  ${bad(me.status ?? '')} ${dim(me.body?.title ?? '')}`],
  ], onBeat(S, part('locked', 0, 0.2)), `${at(110, 470, 820)};font-size:22px`, { every: S.BEAT * 0.4 })}
  ${closeup('sign-in-card', `${at(1010, 330, 800)}`, pop(S, onBeat(S, part('locked', 0, 0.85)), { tilt: 1.5 }))}
  </div>`);

Film.scene('alive', (S) => `
  <div class="fill field--white" ${zoomOut(S, 1350, 850)}>
  ${title(S, 'L2-039 AC5 · L2-046 AC2', 'Signed in,', 'still empty.', 110, 140, 800)}
  ${onBrowser(S, 'overview', 110, 430, 780, onBeat(S, part('alive', 0, 0.1)), { tilt: -1 })}
  ${closeup('overview-empty', `${at(170, 620, 680)};${EMPTY}`, pop(S, onBeat(S, part('alive', 0, 0.3)), { tilt: 1 }))}
  ${onBrowser(S, 'sources', 960, 150, 850, onBeat(S, part('alive', 0, 0.6)), { tilt: 1 })}
  ${closeup('sources-row', `${at(910, 790, 900)};${ROW}`, pop(S, onBeat(S, part('alive', 0, 0.8)), { tilt: -1 }))}
  </div>`, { after: 0.7 });

// ── Act 3: checked on every push ─────────────────────────────────────────────────────────────
Film.scene('ci', (S) => {
  const row = (name, command) => [`${key(name.padEnd(27))}${dim(command)}`];
  return `
  <div class="fill field--panel" ${zoomIn(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-096 AC3', 'Every push,', 'under five minutes.', 110, 200, 760)}
  <div style="${at(110, 690, 760)};display:flex;gap:16px;flex-wrap:wrap">
    ${['push: main', 'pull_request: main', 'timeout-minutes: 5'].map((text, i) => pill(S, onBeat(S, part('ci', 0, 0.1)) + i * S.BEAT * 0.5, text, i < 2 ? 'volt' : 'plain')).join('')}
  </div>
  ${terminal(S, '.github/workflows/ci.yml · Frontend', [
    row('Install', 'npm ci'),
    row('Lint', 'npm run lint'),
    row('Format check', 'npm run format:check'),
    row('Build', 'npm run build'),
    row('Critical behaviour specs', 'npm run e2e:critical'),
  ], onBeat(S, part('ci', 0, 0.25)), `${at(910, 150, 900)};font-size:22px`, { every: S.BEAT * 0.4 })}
  ${terminal(S, '.github/workflows/ci.yml · Backend', [
    row('Restore', 'dotnet restore'),
    row('Format check', 'dotnet format --verify-no-changes'),
    row('Build (warnings as errors)', 'dotnet build -c Release'),
    row('Acceptance tests', 'dotnet test tests/Keryx.Api.Tests'),
  ], onBeat(S, part('ci', 0, 0.7)), `${at(910, 520, 900)};font-size:22px`, { every: S.BEAT * 0.4 })}
  </div>`;
}, { before: 0.7 });

Film.scene('proof', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${terminal(S, 'every check, on this machine', [
    prompt('dotnet test'),
    [`  ${ok('1031 passed')}`],
    prompt('npm test'),
    [`  ${ok('617 passed')}`],
  ], 0.1, `${at(80, 250, 620)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${title(S, 'What the tests prove', 'Twice is once,', 'ready means ready.', 780, 110, 1000)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.2)), 'migrate, run twice: applied once, exit 0 both times')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.45)), 'seed, run again and again: each seeded row exactly once')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.75)), 'ready is 503 unless the schema matches; the API never migrates')}
  </div>
  </div>`);

closing('close', { kicker: KICKER });

wipeInto('parts');
bug();

Film.start();
