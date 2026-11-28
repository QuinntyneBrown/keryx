// Journey 12 · Staff publishes or hides an article. Ten scenes on the 93 BPM grid of Beautiful Boom
// Bap (a bar is 2.58 s). The pictures are the running admin app on a recording stage, taken by
// shots.ts: Publish, Hide from API and Undo are pressed on the Articles screen, and every line a
// terminal prints is read from facts.js, which the recording wrote: what the screen sent, what the
// admin API answered and what a product holding a key was served after each decision. Every
// position is a pure function of the scene's time (docs/videos/README.md).
const { ease, prog, facts } = Film;
const { at, part, onBeat, onBrowser, onPhone, closeup, pop, fact, terminal, title, pill, prompt, ok, bad, warn, dim, key, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 12 · Staff publishes or hides an article';
const LIST = 'GET /v1/articles?limit=100';
const held = facts.held ?? {};
const served = facts.served ?? {};
const yes = (b) => (b ? ok('yes') : warn('no'));
/** What a product holding a key was served: the list, and the article by its id. */
const product = (id, answer = {}) => [
  [`${key(LIST)}  ${ok(answer.list ?? '')}`],
  [`  ${answer.count ?? ''} articles ${dim('· this one listed:')} ${yes(answer.listed)}`],
  [`${key(`GET /v1/articles/${id}`)}  ${answer.byId === 200 ? ok(answer.byId) : warn(answer.byId ?? '')}`],
  ...(answer.code ? [[`  ${dim('code:')} ${warn(answer.code)}`]] : []),
];

// ── Act 1: publish what the score held ───────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'Staff overrule the score,',
  accent: 'with Undo.',
  width: 860,
  device: (S) => onBrowser(S, 'published', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('held', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-014 AC1 · L2-052 AC1', 'Held by the score,', 'not served.', 110, 150, 900)}
  ${closeup('tabs-before', `${at(110, 450, 680)}`, pop(S, onBeat(S, part('held', 0, 0.2)), { tilt: -1 }))}
  ${terminal(S, 'what a product is served', [
    [`${dim('relevance')} ${warn(held.relevance ?? '')} ${dim('· threshold')} ${held.threshold ?? ''} ${dim('·')} ${warn(held.status ?? '')}`],
    ...product(held.id, facts.servedBefore),
  ], onBeat(S, part('held', 0, 0.45)), `${at(110, 620, 880)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${closeup('panel-held', `${at(1340, 130, 400)}`, pop(S, S.beat(2), { tilt: 1 }))}
  </div>`);

Film.scene('publish', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-052 AC1 · L2-014 AC1', 'Published,', 'and served.', 110, 130, 760)}
  ${closeup('tabs-published', `${at(110, 470, 640)}`, pop(S, onBeat(S, part('publish', 0, 0.28)), { tilt: -1 }))}
  ${closeup('toast-published', `${at(110, 620, 680)}`, pop(S, onBeat(S, part('publish', 0, 0.45)), { tilt: 1 }))}
  ${onBrowser(S, 'published', 960, 140, 840, S.beat(1), { tilt: -2 })}
  ${terminal(S, 'the request, and a product after it', [
    [`${key(facts.published?.request ?? '')}  ${ok(facts.published?.http ?? '')}`],
    [`  ${dim('decided_by:')} ${facts.published?.body?.decided_by ?? ''} ${dim('· was:')} ${facts.published?.body?.previous_status ?? ''}`],
    ...product(held.id, facts.servedPublished),
  ], onBeat(S, part('publish', 0, 0.6)), `${at(960, 730, 840)};font-size:22px`, { every: S.BEAT * 0.5 })}
  </div>`);

// ── Act 2: hide, and undo ────────────────────────────────────────────────────────────────────
Film.scene('hide', (S) => `
  <div class="fill field--volt">
  ${title(S, 'L2-052 AC3 · L2-014 AC2', 'Hidden,', 'and not served.', 110, 150, 760)}
  ${closeup('toast-hidden', `${at(110, 470, 600)}`, pop(S, onBeat(S, part('hide', 0, 0.35)), { tilt: -1 }))}
  ${terminal(S, 'a product, after Hide', product(served.id, facts.servedHidden), onBeat(S, part('hide', 0, 0.6)), `${at(110, 730, 800)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${onBrowser(S, 'hidden', 960, 180, 840, S.beat(1), { tilt: 2 })}
  ${closeup('tabs-hidden', `${at(1040, 790, 680)}`, pop(S, onBeat(S, part('hide', 0, 0.5)), { tilt: 1 }))}
  </div>`);

Film.scene('undo', (S) => `
  <div class="fill field--white" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-052 AC2 · L2-014 AC4', 'Undo:', 'as it was.', 110, 150, 800)}
  ${closeup('tabs-undone', `${at(110, 450, 640)}`, pop(S, onBeat(S, part('undo', 0, 0.55)), { tilt: -1 }))}
  ${terminal(S, 'Undo, from the notification', [
    [`${key(facts.undone?.request ?? '')}  ${ok(facts.undone?.http ?? '')}`],
    [`  ${dim('sent:')} ${JSON.stringify(facts.undone?.sent ?? {})}`],
    [`  ${dim('status:')} ${ok(facts.undone?.body?.status ?? '')} ${dim('· decided_by:')} ${facts.undone?.body?.decided_by ?? ''}`],
    ...product(served.id, facts.servedUndone).slice(0, 3),
  ], onBeat(S, part('undo', 0, 0.2)), `${at(110, 590, 880)};font-size:22px`, { every: S.BEAT * 0.6 })}
  ${onBrowser(S, 'undone', 1060, 200, 740, S.beat(1), { tilt: -2 })}
  </div>`, { after: 0.6 });

// ── Act 3: once, and for good ────────────────────────────────────────────────────────────────
Film.scene('once', (S) => {
  const again = facts.undoneAgain ?? {};
  const other = facts.otherSession ?? {};
  return `
  <div class="fill field--paper" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-014 AC4 · L2-052 AC2', 'One Undo,', 'in one session.', 110, 140, 820)}
  ${terminal(S, 'Undo, once', [
    [`${dim('the notification, left alone:')} ${ok(`${facts.noticeStayedSeconds ?? ''} s`)}${dim(', then gone')}`],
    [dim('Undo again, same session')],
    [`  ${key(again.request ?? '')}  ${bad(again.http ?? '')}`],
    [`    ${dim('code:')} ${warn(again.code ?? '')} ${dim('· still')} ${again.after ?? ''}`],
    [dim(`Undo from a second session (${other.sessions ?? ''} signed in)`)],
    [`  ${key(other.request ?? '')}  ${bad(other.http ?? '')}`],
    [`    ${dim('code:')} ${warn(other.code ?? '')} ${dim('· still')} ${other.after?.status ?? ''}`],
  ], onBeat(S, part('once', 0, 0.25)), `${at(110, 470, 830)};font-size:22px`, { every: S.BEAT })}
  ${onBrowser(S, 'published-settled', 980, 170, 620, onBeat(S, part('once', 0, 0.3)), { tilt: -2 })}
  ${onPhone(S, 'other-session-xs', 1460, 330, 290, onBeat(S, part('once', 0, 0.8)), 2)}
  </div>`;
}, { before: 0.6 });

Film.scene('outlasts', (S) => {
  const after = facts.afterRun ?? {};
  const corrected = (after.summary ?? '').split('. ').at(-1);
  return `
  <div class="fill field--blue">
  ${title(S, 'L2-014 AC3', 'The next run', 'leaves it published.', 110, 150, 820)}
  ${terminal(S, 'that story, after the next run', [
    [`${dim('next run: updated')} ${ok(facts.nextRun?.updated ?? '')} ${dim('· unchanged')} ${facts.nextRun?.unchanged ?? ''}`],
    [`${dim('relevance')} ${warn(after.relevance ?? '')} ${dim('· threshold')} ${after.threshold ?? ''}`],
    [`${dim('status:')} ${ok(after.status ?? '')} ${dim('· decided_by:')} ${after.decided_by ?? ''}`],
    [`${dim('summary: …')}${corrected}`],
    ...product(held.id, after.served).slice(0, 2),
  ], onBeat(S, part('outlasts', 0, 0.2)), `${at(110, 540, 880)};font-size:22px`, { every: S.BEAT * 0.6 })}
  ${closeup('panel-after-run', `${at(1240, 130, 400)}`, pop(S, onBeat(S, part('outlasts', 0, 0.6)), { tilt: 1 }))}
  </div>`;
});

Film.scene('widths', (S) => {
  const shots = [['-xs', 390, 780], ['-m', 768, 1024], ['-l', 1024, 768], ['', 1440, 900]].map(([s, width, height]) => ({ src: `shots/panel${s}.png`, width, height }));
  const grown = part('widths', 0, 0.85);
  return `
  <div class="fill field--panel" ${zoomOut(S, 960, 600)}>
  <h1 class="headline headline--sm" style="position:absolute;left:200px;right:200px;top:40px;text-align:center">${S.words(S.beat(1), 'Full screen below 1024,', { accent: 'beside the list above.' })}</h1>
  ${S.grow(shots, (t) => 3 * ease.inOut(prog(t, S.beat(3), Math.max(1, grown - S.beat(3)))), { height: 780, style: 'position:absolute;left:0;right:0;top:220px' })}
  ${closeup('row-xl', `${at(410, 820, 1100)}`, pop(S, onBeat(S, part('widths', 0, 0.7)), { tilt: -1 }))}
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
  ${title(S, 'What the tests prove', 'Staff decide,', 'the run respects it.', 780, 110, 1000)}
  <div style="${at(780, 470, 1000)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.3)), 'Published by staff: served on the next request. Hidden: absent from lists, its id 404')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.55)), 'Undo works once, in the deciding session; otherwise 409 revert_unavailable')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.8)), 'When the source changes a decided article, its facts update and its status stays')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('hide');
bug();

Film.start();
