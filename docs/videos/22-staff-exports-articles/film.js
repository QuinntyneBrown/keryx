// Journey 22 · Staff exports articles. Ten scenes on the 93 BPM grid of Beautiful Boom Bap (a bar is 2.58 s).
// The pictures are the running admin app on a recording stage, taken by shots.ts: the filters are
// chosen on the screen, "Export CSV" is pressed there, and the CSV lines the terminals print are the
// files the browser saved, read back into facts.js. Every position is a pure function of the
// scene's time (docs/videos/README.md).
const { ease, prog, facts, esc } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, prompt, ok, bad, warn, dim, key, volt, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 22 · Staff exports articles';
const one = facts.filteredCsv ?? { header: [], lines: [], rows: 0 };
const all = facts.allCsv ?? { statuses: {}, rows: 0 };
const formula = facts.formulaCsv ?? {};
const cut = (text, n) => (text.length > n ? `${text.slice(0, n - 1)}…` : text);
/** The cells of one recorded CSV line, read as RFC 4180 (every value quoted, quotes doubled). */
const cells = (line) => [...line.matchAll(/"((?:[^"]|"")*)"/g)].map((m) => m[1].replace(/""/g, '"'));
/** The title cell of the formula row exactly as the file wrote it, quotes and all. */
const rawTitle = /^"(?:[^"]|"")*","((?:[^"]|"")*)"/.exec(formula.line ?? '')?.[1] ?? '';

// ── Act 1: the filtered list, exported ─────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'The list you see,',
  accent: 'as a file.',
  width: 860,
  device: (S) => onBrowser(S, 'export-started', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('filter', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-054 AC1 · L2-050', 'Narrow it', 'on the screen.', 110, 190, 740)}
  ${onBrowser(S, 'filtered', 880, 230, 940, S.beat(1), { tilt: -2 })}
  ${closeup('tabs', `${at(110, 540, 700)};aspect-ratio:464/60;object-fit:cover;object-position:0 50%`, pop(S, onBeat(S, part('filter', 0, 0.3)), { tilt: -1 }))}
  ${closeup('toolbar', `${at(110, 680, 700)};aspect-ratio:430/60;object-fit:cover;object-position:100% 50%`, pop(S, onBeat(S, part('filter', 0, 0.55)), { tilt: 1 }))}
  ${pill(S, onBeat(S, part('filter', 0, 0.85)), facts.filtered?.range ?? '', 'volt', `${at(110, 820, 0)};width:auto`)}
  </div>`);

Film.scene('started', (S) => `
  <div class="fill field--blue">
  ${title(S, 'L2-054 AC1', 'Export started,', 'named for today.', 110, 180, 760)}
  ${onBrowser(S, 'export-started', 880, 250, 940, S.beat(1), { tilt: 2 })}
  ${closeup('toast-started', `${at(110, 560, 700)}`, pop(S, onBeat(S, part('started', 0, 0.25)), { tilt: -1 }))}
  ${pill(S, onBeat(S, part('started', 0, 0.6)), facts.filteredCsv?.suggested ?? '', 'plain', `${at(110, 800, 0)};width:auto`)}
  </div>`);

Film.scene('file', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-054 AC2', 'Ten columns,', 'the same five.', 110, 170, 760)}
  ${terminal(S, 'what the browser received', [
    [`${key((one.request?.[0] ?? '').split('?')[0])}`],
    [`  ${dim('?' + ((one.request?.[0] ?? '').split('?')[1] ?? ''))}`],
    [`  ${ok(one.status ?? '')} ${dim(one.contentType ?? '')}`],
    [`  ${dim('saved')} ${volt(one.suggested ?? '')} ${dim(`${one.bytes ?? 0} bytes`)}`],
    [''],
  ], onBeat(S, part('file', 0, 0.02)), `${at(110, 470, 760)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${terminal(S, facts.filteredCsv?.suggested ?? '', [
    [`${key(one.header.slice(0, 5).join(','))},`],
    [`${key(one.header.slice(5).join(','))}`],
    ...one.lines.slice(1).map((line) => {
      const [id, name, , , region, , status] = cells(line);
      return [`${dim(id)} ${esc(cut(name, 26))} ${dim(`${status},${region}`)}`];
    }),
    [''],
    [`${dim('rows')} ${ok(one.rows)}  ${dim('list')} ${ok(facts.filtered?.toronto ?? '')}  ${one.sameAsList ? ok('same') : bad('differ')}`],
  ], onBeat(S, part('file', 0, 0.2)), `${at(930, 170, 880)};font-size:22px`, { every: S.BEAT * 0.75 })}
  </div>`);

// ── Act 2: every row, and the text no one should trust ─────────────────────────────────────
Film.scene('all', (S) => `
  <div class="fill field--volt">
  ${title(S, 'L2-054 AC1, AC2', 'No filter,', 'every row.', 110, 180, 720)}
  ${terminal(S, 'export again', [
    [`${key(all.request?.[0] ?? '')}`],
    [`  ${ok(all.status ?? '')} ${dim('rows')} ${ok(all.rows)} ${dim('list')} ${ok(facts.list?.total ?? '')}`],
    ...Object.entries(all.statuses).map(([status, n]) => [`  ${dim(status.padEnd(13))} ${n}`]),
  ], onBeat(S, part('all', 0, 0.2)), `${at(110, 540, 720)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${onBrowser(S, 'export-all', 900, 230, 920, S.beat(1), { tilt: -2 })}
  ${closeup('toast-all', `${at(1090, 690, 640)}`, pop(S, onBeat(S, part('all', 0, 0.5)), { tilt: 1 }))}
  </div>`);

Film.scene('formula', (S) => `
  <div class="fill field--paper" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-054 AC4 · aggregated text is untrusted', 'A formula,', 'never run.', 110, 150, 900)}
  <p class="kicker" style="${at(110, 450, 900)}" ${S.rise(onBeat(S, part('formula', 0, 0.3)))}>On the screen: text</p>
  ${closeup('row-formula', `${at(110, 500, 900)};aspect-ratio:520/83;object-fit:cover;object-position:0 50%`, pop(S, onBeat(S, part('formula', 0, 0.35)), { tilt: -1 }))}
  ${terminal(S, 'in the file: the title cell', [
    [`${dim('written')} "${rawTitle.startsWith("'") ? `${warn("'")}${esc(rawTitle.slice(1))}` : esc(rawTitle)}"`],
    [`${dim('read   ')} ${esc(formula.title ?? '')}`],
    [`${dim('cells  ')} ${ok(formula.cells ?? '')} ${dim('commas and quotes split nothing')}`],
  ], onBeat(S, part('formula', 0, 0.62)), `${at(110, 690, 1000)};font-size:22px`, { every: S.BEAT })}
  </div>`, { before: 0.6 });

Film.scene('bound', (S) => `
  <div class="fill field--panel"><div class="grid-lines"></div>
  ${title(S, 'L2-054 AC3 · from the test, not filmed', 'Fifty thousand,', 'then narrow it.', 110, 170, 800)}
  ${terminal(S, 'ExportBoundTests, in memory', [
    [`${dim('50,001 articles match')}`],
    [`${key('GET /admin/v1/articles/export')}`],
    [`  ${bad('400')} ${warn('export_too_large')}`],
    [`${dim('narrowed to 50,000')}`],
    [`  ${ok('200')} ${dim('header + 50,000 rows')}`],
  ], onBeat(S, part('bound', 0, 0.1)), `${at(1000, 300, 820)};font-size:22px`, { every: S.BEAT * 0.75 })}
  ${terminal(S, 'what the screen then says', [
    [`${warn('Too many articles to export')}`],
    [`Exports stop at 50,000 rows. Narrow the`],
    [`search or filters, then export again.`],
  ], onBeat(S, part('bound', 0, 0.6)), `${at(110, 640, 820)};font-size:22px`, { every: S.BEAT * 0.5 })}
  </div>`);

Film.scene('widths', (S) => {
  const shots = [['-xs', 390, 780], ['-m', 768, 1024], ['-l', 1024, 768], ['-xl', 1440, 900]].map(([s, width, height]) => ({ src: `shots/filtered${s}.png`, width, height }));
  const grown = part('widths', 0, 0.8);
  return `
  <div class="fill field--white" ${zoomOut(S, 960, 600)}>
  <h1 class="headline headline--sm" style="position:absolute;left:0;right:0;top:64px;text-align:center">${S.words(S.beat(1), 'Export CSV,', { accent: 'at every width.' })}</h1>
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
  ${title(S, 'What the tests prove', 'Same rows,', 'guarded cells.', 780, 110, 1080)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.25)), 'Each status, region, category or search: the file holds the titles the list shows')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.5)), 'A value starting with = or + gets a quote; every value is quoted, ten cells a row')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.75)), '50,001 matching: 400 export_too_large; exactly 50,000: every row')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('file');
bug();

Film.start();
