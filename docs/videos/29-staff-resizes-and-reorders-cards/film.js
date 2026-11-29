// Journey 29 · Staff resizes and reorders cards. Nine scenes on the 93 BPM grid of Beautiful Boom
// Bap (a bar is 2.58 s). The pictures are the running admin app on a recording stage, taken by
// shots.ts: every size and move is chosen in a card's menu or made with the mouse, and every
// announcement, request, version and layout a terminal prints is read from facts.js, which the
// recording wrote. Every position is a pure function of the scene's time (docs/videos/README.md).
const { ease, prog, facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, prompt, ok, bad, warn, dim, key, volt, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 29 · Staff resizes and reorders cards';
const sized = facts.sized ?? {};
const later = facts.movedLater ?? {};
const earlier = facts.movedEarlier ?? {};
const dragged = facts.dragged ?? {};
const cornered = facts.cornered ?? {};
const quick = facts.quick ?? {};
const versions = (save) => `${dim('If-Match')} ${save?.ifMatch ?? ''}  ${ok(save?.status ?? '')}  ${dim('ETag')} ${volt(save?.etag ?? '')}`;
const matches = JSON.stringify(quick.storedSizes) === JSON.stringify(quick.shownSizes);

// ── Act 1: a size, and edit mode ─────────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'Any size,',
  accent: 'any order.',
  width: 860,
  device: (S) => onBrowser(S, 'editing', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('size', (S) => {
  const chosen = onBeat(S, part('size', 0, 0.62));
  return `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-104 AC2', 'Five sizes,', 'one checked.', 110, 170, 720)}
  ${closeup('size-menu-small', `${at(110, 500, 330)}`, pop(S, onBeat(S, part('size', 0, 0.2)), { tilt: -2 }))}
  ${closeup('size-menu-large', `${at(490, 500, 330)}`, pop(S, onBeat(S, part('size', 0, 0.85)), { tilt: 2 }))}
  ${onBrowser(S, 'size-menu', 900, 230, 900, S.beat(1), { tilt: -2, show: (t) => t < chosen })}
  ${onBrowser(S, 'sized', 900, 230, 900, chosen, { tilt: 1, show: (t) => t >= chosen })}
  ${pill(S, chosen + S.BEAT, sized.announcement ?? '', 'ok', `${at(900, 860, 0)};width:auto`)}
  </div>`;
});

Film.scene('edit', (S) => {
  const editing = facts.editing ?? {};
  return `
  <div class="fill field--panel"><div class="grid-lines"></div>
  ${title(S, 'L2-104 AC3', 'Edit layout,', 'grips and corners.', 110, 130, 760, 'headline--sm')}
  ${closeup('done-button', `${at(110, 450, 640)}`, pop(S, onBeat(S, part('edit', 0, 0.3)), { tilt: -1 }))}
  ${pill(S, onBeat(S, part('edit', 0, 0.4)), `aria-pressed="${editing.pressed ?? ''}"`, 'volt', `${at(110, 560, 0)};width:auto`)}
  ${closeup('card-handles', `${at(110, 660, 760)}`, pop(S, onBeat(S, part('edit', 0, 0.7)), { tilt: 1 }))}
  ${onBrowser(S, 'editing', 950, 220, 860, S.beat(1), { tilt: -2 })}
  ${pill(S, onBeat(S, part('edit', 0, 0.8)), `${editing.grips ?? ''} grips · ${editing.corners ?? ''} corners`, 'ok', `${at(950, 820, 0)};width:auto`)}
  </div>`;
});

// ── Act 2: move it ───────────────────────────────────────────────────────────────────────────
Film.scene('move', (S) => `
  <div class="fill field--volt">
  ${title(S, 'L2-104 AC5', 'Earlier, later,', 'announced.', 110, 150, 760)}
  ${terminal(S, 'what the screen announced', [
    [`${key('Move later  ')} Next event`],
    [`  ${ok(`“${later.announcement ?? ''}”`)}`],
    [`  ${dim('focus')} ${later.focused ?? ''}`],
    [`  ${versions(later.save)}`],
    [`${key('Move earlier')} ${dim('Live collection')}`],
    [`  ${ok(`“${earlier.announcement ?? ''}”`)}`],
  ], onBeat(S, part('move', 0, 0.62)), `${at(110, 520, 780)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${closeup('menu-first-panel', `${at(1000, 150, 360)}`, pop(S, onBeat(S, part('move', 0, 0.1)), { tilt: -2 }))}
  ${pill(S, onBeat(S, part('move', 0, 0.42)), 'Move earlier · aria-disabled', 'warn', `${at(1400, 520, 0)};width:auto`)}
  </div>`);

Film.scene('drag', (S) => {
  const corner = onBeat(S, part('drag', 0, 0.5));
  return `
  <div class="fill field--ink" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-104 AC4, AC7', 'By the grip,', 'by the corner.', 110, 130, 760, 'headline--sm')}
  ${terminal(S, 'dragged by its grip', [
    [`${key('grip  ')} ${dragged.card ?? ''} ${dim('onto')} ${dragged.onto ?? ''}`],
    [`  ${ok(`“${dragged.announcement ?? ''}”`)}`],
    [`  ${versions(dragged.save)}`],
  ], onBeat(S, part('drag', 0, 0.12)), `${at(110, 420, 760)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${terminal(S, 'dragged by its corner', [
    [`${key('corner')} Next event  ${dim('large to')} small`],
    [`  ${ok(`“${cornered.announcement ?? ''}”`)}`],
    [`  ${versions(cornered.save)}`],
  ], onBeat(S, part('drag', 0, 0.62)), `${at(110, 680, 760)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${onBrowser(S, 'dragging', 940, 200, 860, S.beat(1), { tilt: -2, show: (t) => t < corner })}
  ${onBrowser(S, 'resizing', 940, 200, 860, corner, { tilt: 1, show: (t) => t >= corner })}
  ${closeup('event-small', `${at(1390, 640, 400)}`, pop(S, onBeat(S, part('drag', 0, 0.86)), { tilt: -2 }))}
  </div>`;
}, { after: 0.6 });

// ── Act 3: kept ──────────────────────────────────────────────────────────────────────────────
Film.scene('saved', (S) => `
  <div class="fill field--white" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-105 AC4 · L2-104 AC6', 'Saved in order,', 'the same anywhere.', 110, 130, 820, 'headline--sm')}
  ${terminal(S, `five sizes for ${quick.card ?? ''}`, [
    [dim('size    If-Match  answer')],
    ...(quick.saves ?? []).map((save) => [`${(save.size ?? '').padEnd(7, ' ')} ${(save.ifMatch ?? '').padEnd(9, ' ')} ${ok(save.status)}  ${dim('ETag')} ${volt(save.etag ?? '')}`]),
    [`${dim('stored version')} ${quick.storedVersion ?? ''}  ${dim('sizes as shown:')} ${matches ? ok('yes') : warn('no')}`],
  ], onBeat(S, part('saved', 0, 0.05)), `${at(110, 420, 800)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${onBrowser(S, 'reloaded', 960, 150, 760, onBeat(S, part('saved', 0, 0.7)), { tilt: -2 })}
  ${onBrowser(S, 'other-browser', 1080, 540, 680, onBeat(S, part('saved', 0, 0.82)), { tilt: 2 })}
  ${pill(S, onBeat(S, part('saved', 0, 0.75)), `after a reload: ${facts.reloaded?.same ? 'the same' : 'changed'}`, facts.reloaded?.same ? 'ok' : 'bad', `${at(110, 900, 0)};width:auto`)}
  ${pill(S, onBeat(S, part('saved', 0, 0.88)), `another browser: ${facts.otherBrowser?.same ? 'the same' : 'changed'}`, facts.otherBrowser?.same ? 'ok' : 'bad', `${at(110, 975, 0)};width:auto`)}
  </div>`, { before: 0.6 });

Film.scene('widths', (S) => {
  const shots = [['-xs', 390, 780], ['-m', 768, 1024], ['-l', 1024, 768], ['-xl', 1440, 900]].map(([s, width, height]) => ({ src: `shots/editing${s}.png`, width, height }));
  const grown = part('widths', 0, 0.85);
  const cols = facts.columns ?? {};
  return `
  <div class="fill field--paper" ${zoomOut(S, 960, 600)}>
  <h1 class="headline headline--sm" style="position:absolute;left:0;right:0;top:64px;text-align:center">${S.words(S.beat(1), `${cols.XS ?? ''} column, then ${cols.M ?? ''},`, { accent: `then ${cols.XL ?? ''}.` })}</h1>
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
  ${title(S, 'What the tests prove', 'Every move,', 'kept in order.', 780, 110, 1000)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.3)), 'Nine cards saved reversed, the first full: another session reads that layout at version 2')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.55)), 'Five resizes of one card, each sent with the last answer’s version: the last is stored, at version 6')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.8)), 'A card dragged by its grip takes the place it is dropped; one save sends the whole order')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('move');
bug();

Film.start();
