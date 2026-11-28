// Journey 11 · Staff reviews articles. Ten scenes on the 93 BPM grid of Beautiful Boom Bap (a bar is
// 2.58 s). The pictures are the running admin app on a recording stage, taken by shots.ts: the
// articles are what the worker collected from the stage's stand-in sites, and every line a terminal
// prints (requests, address bar queries, totals, provenance) is read from facts.js, which the
// recording wrote. Every position is a pure function of the scene's time (docs/videos/README.md).
const { ease, prog, facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, prompt, ok, warn, dim, key, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 11 · Staff reviews articles';
// Crops of the toolbar and tab close-ups (CSS sizes are half the PNG's): the tabs are the left 38%
// of the tab strip, the two selects the right 33% of the toolbar, the empty state's words its middle.
const TABS = 'aspect-ratio:442/64;object-fit:cover;object-view-box:inset(0 62% 0 0)';
const SELECTS = 'aspect-ratio:383/60;object-fit:cover;object-view-box:inset(0 0 0 67%)';
const EMPTY = 'aspect-ratio:714/252;object-fit:cover;object-view-box:inset(0 19% 0 19%)';
const list = facts.list ?? {};
const panel = facts.panel ?? {};
const detail = facts.detailResponse ?? {};
/** A recorded ISO time as the clock reads it in UTC: "13:29:28 UTC". */
const utc = (iso) => (iso ? `${iso.slice(11, 19)} UTC` : '');
/** The list request a step sent (the counts request is the other). */
const listed = (step) => (facts[step]?.requests ?? []).find((r) => !r.includes('/counts')) ?? '';
/** A recorded request line, "GET /admin/…", with its method coloured. */
const get = (request = '') => `${key(request.split(' ')[0])} ${request.split(' ').slice(1).join(' ')}`;

// ── Act 1: the list ──────────────────────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'Find it, filter it,',
  accent: 'see where it came from.',
  width: 900,
  device: (S) => onBrowser(S, 'detail', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('tabs', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-048 AC1 · L2-049 AC1, AC2', 'Every article,', 'counted by the server.', 110, 140, 880, 'headline--sm')}
  ${closeup('tabs', `${at(110, 430, 700)};${TABS}`, pop(S, onBeat(S, part('tabs', 0, 0.5)), { tilt: -1 }))}
  ${terminal(S, 'what Articles asked for', [
    ...(list.requests ?? []).map((r) => [get(r)]),
    [`  ${ok(list.range ?? '')}`],
    [get((facts.page2?.requests ?? [])[0])],
    [`  ${ok(facts.page2?.range ?? '')}`],
  ], onBeat(S, part('tabs', 0, 0.12)), `${at(110, 640, 880)};font-size:22px`, { every: S.BEAT * 0.75 })}
  ${onBrowser(S, 'list', 1030, 190, 780, S.beat(1), { tilt: -1 })}
  </div>`);

Film.scene('search', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-050 AC1, AC2, AC4', 'Search on a pause,', 'nothing on one letter.', 110, 140, 880, 'headline--sm')}
  ${terminal(S, 'what the search sent', [
    [`${dim('typed')} "${facts.oneCharacter?.typed ?? ''}"  ${dim('requests sent:')} ${ok((facts.oneCharacter?.requests ?? []).length)}`],
    [`${dim('typed')} "5K"`],
    [`  ${get(listed('search'))}`],
    [`  ${ok(facts.search?.range ?? '')}`],
    [`${dim('typed')} "pickleball"`],
    [`  ${get(listed('none'))}`],
    [`  ${warn(facts.noResults?.title ?? '')}`],
  ], onBeat(S, part('search', 0, 0.1)), `${at(110, 420, 880)};font-size:22px`, { every: S.BEAT * 0.75 })}
  ${onBrowser(S, 'search', 1040, 170, 780, onBeat(S, part('search', 0, 0.35)), { tilt: 2 })}
  ${closeup('empty', `${at(1020, 700, 800)};${EMPTY}`, pop(S, onBeat(S, part('search', 0, 0.62)), { tilt: -1 }))}
  </div>`);

Film.scene('filters', (S) => `
  <div class="fill field--volt" ${push(S)}>
  ${title(S, 'L2-050 AC3, AC6', 'Every choice,', 'kept in the address.', 110, 140, 880, 'headline--sm')}
  ${terminal(S, 'the address bar, step by step', [
    [`${dim('Region')}    /articles${facts.region?.query ?? ''}`],
    [`  ${ok(facts.region?.range ?? '')}`],
    [`${dim('Category')}  /articles${facts.category?.query ?? ''}`],
    [`  ${ok(facts.category?.range ?? '')}`],
    [`${dim('Published tab')}`],
    [`  ${facts.together?.query ?? ''}`],
    [`${dim('Back')}      /articles${facts.back?.query ?? ''}`],
    [`  ${ok(facts.back?.range ?? '')}`],
  ], onBeat(S, part('filters', 0, 0.15)), `${at(110, 420, 880)};font-size:22px`, { every: S.BEAT * 0.75 })}
  ${onBrowser(S, 'filter-tab', 1040, 180, 780, S.beat(1), { tilt: -2 })}
  ${closeup('toolbar-filters', `${at(1060, 760, 690)};${SELECTS}`, pop(S, onBeat(S, part('filters', 0, 0.45)), { tilt: 1 }))}
  </div>`, { after: 0.6 });

// ── Act 2: one article ───────────────────────────────────────────────────────────────────────
Film.scene('panel', (S) => {
  const seen = detail.body?.provenance ?? [];
  return `
  <div class="fill field--paper" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-051 AC1, AC6 · L2-010 AC1 · L2-011 AC1', 'One record,', 'two sources.', 110, 130, 860, 'headline--sm')}
  ${terminal(S, 'the panel’s own request', [
    [`${dim('address')} /articles${panel.query ?? ''}`],
    [`${get(detail.request)}  ${ok(detail.status ?? '')}`],
    ...seen.flatMap((entry) => [
      [`${key(entry.source_name)}`],
      [`  ${dim('url')}  ${entry.url}`],
      [`  ${dim('first seen')} ${utc(entry.first_seen_at)}  ${dim('last')} ${utc(entry.last_seen_at)}`],
    ]),
  ], onBeat(S, part('panel', 0, 0.68)), `${at(110, 400, 880)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${closeup('panel-top', `${at(1060, 140, 640)}`, pop(S, S.beat(2), { tilt: 1 }))}
  ${closeup('panel-facts', `${at(1100, 500, 620)}`, pop(S, onBeat(S, part('panel', 0, 0.3)), { tilt: -1 }))}
  </div>`;
}, { before: 0.6 });

Film.scene('held', (S) => {
  const link = panel.link ?? {};
  const stored = facts.stored ?? {};
  return `
  <div class="fill field--blue">
  ${title(S, 'L2-051 AC4, AC5 · L2-053 AC5, AC6', 'Held says why,', 'links stay on the web.', 110, 130, 860, 'headline--sm')}
  ${terminal(S, 'links, as stored and as drawn', [
    [`${dim('stored links')}  ${ok((stored.schemes ?? []).join(', '))}`],
    [`${dim('the feed item with a javascript: link')}`],
    [`  ${dim('stored:')} ${ok(stored.galleryItems ?? 0)}`],
    [`${dim('<a href=')}${link.href ?? ''}`],
    [`  ${dim('target=')}${link.target ?? ''} ${dim('rel=')}${link.rel ?? ''}`],
  ], onBeat(S, part('held', 0, 0.62)), `${at(110, 560, 880)};font-size:22px`, { every: S.BEAT * 0.6 })}
  ${closeup('alert-held', `${at(1040, 150, 680)}`, pop(S, S.beat(2), { tilt: -1 }))}
  ${closeup('foot-held', `${at(1040, 340, 680)}`, pop(S, onBeat(S, part('held', 0, 0.2)), { tilt: 1 }))}
  ${closeup('alert-hidden', `${at(1040, 560, 680)}`, pop(S, onBeat(S, part('held', 0, 0.38)), { tilt: 1 }))}
  ${closeup('foot-hidden', `${at(1040, 750, 680)}`, pop(S, onBeat(S, part('held', 0, 0.48)), { tilt: -1 }))}
  </div>`;
});

Film.scene('widths', (S) => {
  const shots = [['xs', 390, 780], ['m', 768, 1024], ['l', 1024, 768], ['xl', 1440, 900]].map(([s, width, height]) => ({ src: `shots/open-${s}.png`, width, height }));
  const grown = part('widths', 0, 0.62);
  const l = facts.openL ?? {};
  return `
  <div class="fill field--paper" ${zoomOut(S, 960, 600)}>
  <h1 class="headline headline--sm" style="position:absolute;left:0;right:0;top:64px;text-align:center">${S.words(S.beat(1), 'Covers a phone,', { accent: 'beside from 1024.' })}</h1>
  ${S.grow(shots, (t) => 3 * ease.inOut(prog(t, S.beat(3), Math.max(1, grown - S.beat(3)))), { height: 560, style: 'position:absolute;left:0;right:0;top:180px' })}
  ${terminal(S, `${l.width ?? ''} px, the panel open`, [
    [`${dim('columns')}  ${ok((l.columns ?? []).join(', '))}`],
    [`${dim('under the title')}  ${l.context ?? ''}`],
    [`${dim('table past its wrapper')}  ${warn(`${l.tableOverflow ?? ''} px`)}`],
  ], onBeat(S, part('widths', 0, 0.42)), `${at(170, 770, 880)};font-size:22px`, { every: S.BEAT * 0.75 })}
  ${closeup('row-split', `${at(1120, 770, 420)}`, pop(S, onBeat(S, part('widths', 0, 0.55)), { tilt: 1 }))}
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
  ${title(S, 'What the tests prove', 'Real totals,', 'text as text.', 780, 110, 1080)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.25)), 'The tab counts are the whole totals, whatever the search')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.5)), 'Region and category combine with the tab and the search, back on page 1')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.75)), 'Markup in a title stays text; a non-web address is no link')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('filters');
bug();

Film.start();
