// Journey 10 · Product reads reference data and status. Eight scenes on the 93 BPM grid of
// Beautiful Boom Bap (a bar is 2.58 s). This journey has no screen of its own: its user is another
// product calling /v1 with its key, so the terminals print what the real API answered on a
// recording stage, read from facts.js, which shots.ts wrote. The admin screens are context: staff
// read the same names and the same next run. Every position is a pure function of the scene's time
// (docs/videos/README.md).
const { facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, prompt, ok, bad, warn, dim, key, json, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 10 · Product reads reference data and status';
const status = facts.status ?? { body: {} };
const before = facts.statusBefore ?? { body: {} };
const cats = facts.categories?.body?.data ?? [];
const regs = facts.regions?.body?.data ?? [];
const filter = facts.filter ?? { articles: [] };
const times = facts.times ?? {};
// The status card's left part, its headline (x 46–974, y 30–271 of a 2320 × 602 close-up).
const HEADLINE = 'aspect-ratio:928/241;object-fit:cover;object-view-box:inset(5% 58% 55% 2%)';
/** The status line of an answer: the request, then its status in its colour. */
const answer = (request, code) => `${key(request)}  ${code < 300 ? ok(code) : bad(code)}`;

// ── Act 1: what a product can know ───────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'What it holds,',
  accent: 'and how fresh.',
  width: 860,
  device: (S) => terminal(S, `Christian Fitness · ${facts.key ?? ''}`, [
    [answer(status.request ?? '', status.status)],
    ...json(status.body),
  ], S.beat(3), `${at(1000, 380, 820)};font-size:22px`, { every: S.BEAT * 0.5 }),
});

Film.scene('before', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-030 AC3', 'Before any run,', 'it says so.', 110, 170, 800)}
  <div style="${at(110, 560, 800)};display:flex;gap:16px;flex-wrap:wrap">
    ${pill(S, onBeat(S, part('before', 0, 0.05)), `Christian Fitness · ${facts.key ?? ''}`, 'plain')}
    ${pill(S, onBeat(S, part('before', 0, 0.85)), `next run ${times.nextRunBeforeInToronto ?? ''} in Toronto`, 'volt')}
  </div>
  ${terminal(S, 'a new system, read with the key', [
    [answer(before.request ?? '', before.status)],
    ...json(before.body),
    [''],
    [`${answer(facts.categories?.request ?? '', facts.before?.categories?.status)}  ${dim(`${facts.before?.categories?.count} listed, ${facts.before?.categories?.articles} articles`)}`],
    [`${answer(facts.regions?.request ?? '', facts.before?.regions?.status)}  ${dim(`${facts.before?.regions?.count} listed, ${facts.before?.regions?.articles} articles`)}`],
  ], onBeat(S, part('before', 0, 0.2)), `${at(960, 260, 860)};font-size:22px`, { every: S.BEAT * 0.5 })}
  </div>`);

Film.scene('lists', (S) => `
  <div class="fill field--blue">
  ${title(S, 'L2-030 AC1, AC2 · L2-018 AC1', 'Six categories,', 'fourteen regions.', 110, 140, 800, 'headline--sm')}
  ${terminal(S, facts.categories?.request ?? '', [
    [answer(facts.categories?.request ?? '', facts.categories?.status)],
    ...cats.map((c) => [`${key(c.slug.padEnd(18))}${c.name.padEnd(20)}${ok(c.article_count)}`]),
  ], onBeat(S, part('lists', 0, 0.05)), `${at(110, 520, 800)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${terminal(S, facts.regions?.request ?? '', [
    [answer(facts.regions?.request ?? '', facts.regions?.status)],
    ...regs.map((r) => [`${key(r.slug.padEnd(14))}${r.name.padEnd(21)}${dim(r.time_zone.padEnd(16))}${ok(r.article_count)}`]),
  ], onBeat(S, part('lists', 0, 0.5)), `${at(960, 150, 880)};font-size:22px`, { every: S.BEAT * 0.25 })}
  </div>`);

// ── Act 2: the lists in use ──────────────────────────────────────────────────────────────────
Film.scene('filter', (S) => `
  <div class="fill field--volt">
  ${title(S, 'L2-026 AC3 · L2-050 AC3', 'Same slugs,', 'same two.', 110, 170, 800)}
  ${terminal(S, 'a product filters with the slugs', [
    [key(filter.request ?? '')],
    [`${ok(filter.status)}  ${dim(`${filter.count} articles · next_cursor ${filter.next_cursor}`)}`],
    ...filter.articles.flatMap((a) => [[a.title], [`  ${dim(a.organization ?? '')}`]]),
  ], onBeat(S, part('filter', 0, 0.1)), `${at(110, 560, 820)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${onBrowser(S, 'articles-filtered', 990, 180, 820, onBeat(S, part('filter', 0, 0.58)), { tilt: 2 })}
  ${closeup('menus', `${at(1030, 800, 680)}`, pop(S, onBeat(S, part('filter', 0, 0.7)), { tilt: -1 }))}
  </div>`);

Film.scene('status', (S) => `
  <div class="fill field--ink" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-030 AC3 · L2-043 AC1', 'As fresh as the run,', 'naming no source.', 110, 150, 820, 'headline--sm')}
  ${terminal(S, 'after one collection', [
    [answer(status.request ?? '', status.status)],
    ...json(status.body),
    [`${dim('keys:')} ${(facts.counts?.statusFields ?? []).join(', ')}`],
  ], onBeat(S, part('status', 0, 0.05)), `${at(110, 500, 820)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${closeup('status-card', `${at(980, 170, 800)};${HEADLINE}`, pop(S, onBeat(S, part('status', 0, 0.62)), { tilt: 1 }))}
  ${closeup('next-run', `${at(1610, 470, 170)}`, pop(S, onBeat(S, part('status', 0, 0.85)), { tilt: -2 }))}
  ${terminal(S, 'what staff see, what a product is told', [
    [`${dim('Overview    ')} Next run ${warn(facts.overview?.nextRun ?? '')}`],
    [`${dim('next_run_at ')} ${status.body.next_run_at ?? ''}`],
    [`${dim('in Toronto  ')} ${warn(times.nextRunInToronto ?? '')}`],
  ], onBeat(S, part('status', 0, 0.8)), `${at(980, 470, 600)};font-size:22px`, { every: S.BEAT * 0.5 })}
  </div>`, { before: 0.6 });

Film.scene('nokey', (S) => {
  const scoped = facts.oneScope ?? { answers: [] };
  return `
  <div class="fill field--paper" ${zoomOut(S, 1390, 400)}><div class="grid-lines"></div>
  ${title(S, 'L2-030 · L2-031 AC1', 'Any key reads them;', 'no key, no answer.', 110, 150, 820, 'headline--sm')}
  ${terminal(S, `a key with one scope · ${scoped.key ?? ''}`, [
    [`${dim('scopes')} ${(scoped.scopes ?? []).join(', ')}`],
    ...scoped.answers.map((a) => [`${answer(a.request, a.status)}${a.code ? `  ${warn(a.code)}` : ''}`]),
  ], onBeat(S, part('nokey', 0, 0.05)), `${at(110, 520, 820)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${terminal(S, 'no key at all', [
    ...(facts.noKeyEach ?? []).map((a) => [`${answer(a.request, a.status)}  ${warn(a.code)}`]),
    [''],
    ...json(facts.noKey?.body ?? {}, { only: ['title', 'status', 'code'] }),
  ], onBeat(S, part('nokey', 0, 0.55)), `${at(980, 200, 820)};font-size:22px`, { every: S.BEAT * 0.5 })}
  </div>`;
}, { after: 0.7 });

// ── Act 3: proof and close ───────────────────────────────────────────────────────────────────
Film.scene('proof', (S) => `
  <div class="fill field--ink" ${zoomIn(S)}><div class="grid-lines"></div>
  ${terminal(S, 'every check, on this machine', [
    prompt('dotnet test'),
    [`  ${ok('1031 passed')}`],
    prompt('npm test'),
    [`  ${ok('617 passed')}`],
  ], 0.1, `${at(80, 250, 620)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${title(S, 'What the tests prove', 'Counted, in order,', 'naming nothing.', 780, 110, 1000)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.25)), 'Six categories and fourteen regions in order, Toronto first and Global last, each with its published count')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.5)), 'After a run with a failing source: completed_with_issues at the run’s start, naming no source')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.75)), 'No valid key: 401 invalid_api_key on categories, regions and status')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('filter');
bug();

Film.start();
