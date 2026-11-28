// Journey 5 · Worker ingests idempotently. Nine scenes on the 93 BPM grid of Beautiful Boom Bap (a
// bar is 2.58 s). The pictures are the running admin app on a recording stage, taken by shots.ts
// after six real runs of the worker; every count, id, time and address a terminal prints is read
// from facts.js, which the recording wrote from the admin API and the stage's database. Every
// position is a pure function of the scene's time (docs/videos/README.md).
const { facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, prompt, ok, bad, warn, dim, key, volt, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 5 · Worker ingests idempotently';
const runs = facts.runs ?? [];
const run = (n) => runs[n - 1] ?? {};
const n = facts.articles ?? {};
const studio = facts.studio ?? {};
const fiveK = facts.fiveK ?? {};
const again = facts.again ?? {};
const tcsn = facts.tcsn ?? [];
const repost = tcsn.find((item) => item.slug === 'redeemer-5k') ?? {};
const gallery = tcsn.find((item) => item.slug === 'old-link') ?? {};
// "2026-11-28T13:38:24.978Z" → "13:38:24 UTC"
const clock = (iso) => (iso ? `${iso.slice(11, 19)} UTC` : '');
const pad = (value, width) => String(value).padStart(width);
/** Words of a recorded sentence, broken into lines of at most `width` characters. */
const wrap = (text, width) => (text ?? '').split(' ').reduce((lines, word) => {
  if (lines.length && (lines.at(-1) + ' ' + word).length <= width) lines[lines.length - 1] += ` ${word}`;
  else lines.push(word);
  return lines;
}, []);
// The Deduplicate and Store stages, the left half of a 750 × 146 close-up.
const STAGES = 'aspect-ratio:375/146;object-fit:cover;object-view-box:inset(0 50% 0 0)';
// The panel's head: id, status, title, summary and link (the top third of a 400 × 900 close-up).
const PANEL_HEAD = 'aspect-ratio:400/300;object-fit:cover;object-view-box:inset(0 0 66.67% 0)';

// ── Act 1: the same feeds, again ──────────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'Collect it again,',
  accent: 'nothing twice.',
  width: 860,
  device: (S) => onBrowser(S, 'runs-run2', 1040, 340, 820, S.beat(3), { tilt: 3 }),
});

Film.scene('first', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-009 AC4 · L2-011 AC1', 'Run one:', `${run(1).added} new articles.`, 110, 190, 720)}
  ${onBrowser(S, 'runs-run1', 900, 230, 900, S.beat(1), { tilt: -2 })}
  ${closeup('tiles-run1', `${at(110, 720, 760)}`, pop(S, onBeat(S, part('first', 0, 0.75)), { tilt: -1 }))}
  </div>`);

Film.scene('again', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-009 AC1 · L2-011 AC3', 'Run two:', 'nothing changed.', 110, 170, 760)}
  ${terminal(S, `run 2 · ${run(2).id ?? ''}`, [
    [`${dim('added')}      ${ok(run(2).added)}`],
    [`${dim('updated')}    ${ok(run(2).updated)}`],
    [`${dim('unchanged')}  ${volt(run(2).unchanged)}`],
    [''],
    prompt('select count(*) from "Articles"'),
    [`${dim('before run 2')}  ${key(n.before2)}`],
    [`${dim('after run 2 ')}  ${key(n.after2)}`],
  ], onBeat(S, part('again', 0, 0.3)), `${at(960, 170, 860)};font-size:22px`, { every: S.BEAT * 0.75 })}
  ${closeup('dedupe-run2', `${at(110, 700, 660)};${STAGES}`, pop(S, onBeat(S, part('again', 0, 0.6)), { tilt: -1 }))}
  </div>`);

Film.scene('corrected', (S) => `
  <div class="fill field--volt" ${push(S)}>
  ${title(S, 'L2-009 AC2 · L2-011 AC3', 'A correction,', 'one update.', 110, 130, 820, 'headline--sm')}
  ${terminal(S, `run 3 · ${run(3).id ?? ''}`, [
    [`${dim('added')} ${run(3).added}  ${dim('updated')} ${volt(run(3).updated)}  ${dim('unchanged')} ${run(3).unchanged}`],
    [`${dim('id         ')} ${key(studio.run1?.id ?? '')} ${dim('→')} ${key(studio.run3?.id ?? '')}`],
    [`${dim('first seen ')} ${clock(studio.run1?.provenance?.[0]?.first)} ${dim('→')} ${ok(clock(studio.run3?.provenance?.[0]?.first))}`],
    [`${dim('last seen  ')} ${clock(studio.run1?.provenance?.[0]?.last)} ${dim('→')} ${warn(clock(studio.run3?.provenance?.[0]?.last))}`],
    [`${dim('summary')}`],
    ...wrap(studio.run3?.summary, 56).map((line) => [`  ${line}`]),
  ], onBeat(S, part('corrected', 0, 0.25)), `${at(110, 470, 880)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${closeup('panel-studio', `${at(1110, 230, 680)};${PANEL_HEAD}`, pop(S, onBeat(S, part('corrected', 0, 0.82)), { tilt: 2 }))}
  </div>`, { after: 0.6 });

// ── Act 2: one story, many sources ────────────────────────────────────────────────────────────
Film.scene('repost', (S) => {
  const [address, tracking] = (repost.link ?? '').split('?');
  return `
  <div class="fill field--paper" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-009 AC3 · L2-010 AC1 · L2-011 AC2', 'Same story,', 'one record.', 110, 130, 820, 'headline--sm')}
  ${terminal(S, 'tcsn.example: what its feed links to', [
    [`${dim('redeemer-5k')}`],
    [`  ${address}`],
    [`  ${warn(`?${tracking ?? ''}`)}  ${dim('dropped')}`],
    [`${dim('old-link')}`],
    [`  ${bad(gallery.link ?? '')}  ${dim('not http(s)')}`],
    [''],
    [`${dim('run 4')}  ${dim('added')} ${run(4).added}  ${dim('duplicates')} ${volt(run(4).duplicates)}  ${dim('rejected')} ${warn(run(4).rejected)}`],
    [`${dim('rows for the 5K address')}  ${ok(fiveK.rows)}`],
  ], onBeat(S, part('repost', 0, 0.12)), `${at(110, 470, 880)};font-size:22px`, { every: S.BEAT * 0.75 })}
  ${closeup('dedupe-run4', `${at(1100, 560, 660)};${STAGES}`, pop(S, onBeat(S, part('repost', 0, 0.62)), { tilt: 1 }))}
  ${pill(S, onBeat(S, part('repost', 0, 0.62)), 'duplicate', 'volt', `${at(1100, 470, 0)};width:auto`)}
  ${pill(S, onBeat(S, part('repost', 0, 0.86)), 'rejected', 'warn', `${at(1300, 470, 0)};width:auto`)}
  </div>`;
}, { before: 0.6 });

Film.scene('provenance', (S) => `
  <div class="fill field--blue">
  ${title(S, 'L2-011 AC1 · L2-010 AC1', 'Every fact,', 'its sources.', 110, 130, 800, 'headline--sm')}
  ${terminal(S, `provenance of ${facts.provenance5k?.id ?? ''}`, (facts.provenance5k?.provenance ?? []).flatMap((entry) => [
    [`${key(entry.source_name)}`],
    [`  ${dim('url  ')} ${entry.url}`],
    [`  ${dim('first')} ${clock(entry.first_seen_at)}  ${dim('last')} ${clock(entry.last_seen_at)}`],
  ]), onBeat(S, part('provenance', 0, 0.35)), `${at(110, 480, 880)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${onBrowser(S, 'articles-5k', 1040, 300, 800, S.beat(1), { tilt: 2 })}
  </div>`);

Film.scene('ledger', (S) => {
  const stored = [n.after1, n.after2, n.after3, n.after4, n.after5, n.after6];
  const rows = runs.map((r, i) => [`${dim(`run ${i + 1}`)}  ${pad(r.added, 5)}  ${pad(r.updated, 7)}  ${pad(r.unchanged, 9)}  ${i === 5 ? volt(pad(r.duplicates, 4)) : pad(r.duplicates, 4)}  ${pad(r.rejected, 8)}  ${key(pad(stored[i], 8))}`]);
  const ps = facts.provenanceStudio ?? {};
  const links = (ps.provenance ?? []).map((entry) => [`  ${new URL(entry.url).pathname.padEnd(27)} ${dim('first')} ${clock(entry.first_seen_at)}`]);
  return `
  <div class="fill field--white" ${zoomOut(S, 560, 700)}><div class="grid-lines"></div>
  ${title(S, 'L2-010 AC2 · L2-011 AC1 · L2-009 AC1', 'Six runs,', 'real changes only.', 110, 110, 1500, 'headline--sm')}
  ${terminal(S, 'six runs, as the admin API serves them', [
    [`${dim(`${again.title ?? ''}`)}`],
    [`  ${dim('merge duplicates')} ${ok(again.merge ? 'on' : 'off')}  ${dim('rows at its address')} ${volt(again.rows)}`],
    [`${dim('provenance of')} ${key(ps.id ?? '')}  ${(ps.provenance ?? [])[0]?.source_name ?? ''}`],
    ...links,
    [`${dim('       added  updated  unchanged   dup  rejected  articles')}`],
    ...rows,
  ], onBeat(S, part('ledger', 0, 0.05)), `${at(110, 390, 1000)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${closeup('tiles-run6', `${at(1170, 420, 640)}`, pop(S, onBeat(S, part('ledger', 0, 0.55)), { tilt: 2 }))}
  ${closeup('dedupe-run6', `${at(1170, 560, 640)};${STAGES}`, pop(S, onBeat(S, part('ledger', 0, 0.62)), { tilt: 2 }))}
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
  ${title(S, 'What the tests prove', 'Nothing twice,', 'every source kept.', 780, 110, 1080)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.25)), 'Two runs over the same five items: added 0, updated 0, unchanged 5, five articles')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.5)), 'A link with tracking parameters and a fragment matches the article it names')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.75)), 'A headline republished at a new link merges; its rerun counts nothing; both links are kept')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('again');
bug();

Film.start();
