// Journey 28 · Staff adds, configures and removes cards. Nine scenes on the 93 BPM grid of
// Beautiful Boom Bap (a bar is 2.58 s). The pictures are the running admin app on a recording
// stage, taken by shots.ts: every card is added, configured and removed through the screen, and
// every request, version, card id and audit row a terminal prints is read from facts.js, which
// the recording wrote. Every position is a pure function of the scene's time (docs/videos/README.md).
const { ease, prog, facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, prompt, ok, bad, warn, dim, key, volt, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 28 · Staff adds, configures and removes cards';
/** A recorded request path, short: what follows the dashboard's own address. */
const short = (path) => String(path ?? '').replace(/^\/admin\/v1\/dashboards\/[^/]+\/?/, '') || 'dashboard';
const added = facts.added ?? {};
const configured = facts.configured ?? {};
const removed = facts.removed ?? {};
const undone = facts.undone ?? {};
const conflict = facts.conflict ?? {};
const other = (facts.otherTab ?? [])[0] ?? {};
const dashboardId = (facts.dashboard?.path ?? '').split('/').pop();
const audit = (facts.audit ?? []).filter(([, target]) => target === dashboardId);

// ── Act 1: add one ───────────────────────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'Add it, change it,',
  accent: 'take it off.',
  width: 860,
  device: (S) => onBrowser(S, 'added', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('types', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-103 AC1 · L2-102 AC1', 'Eight types,', 'then its settings.', 110, 200, 720)}
  <div style="${at(110, 600, 720)};display:flex;gap:14px;flex-wrap:wrap">
    ${(facts.addTypes?.names ?? []).map((name, i) => pill(S, onBeat(S, part('types', 0, 0.12)) + i * S.BEAT * 0.4, name, name === 'Latest articles' ? 'volt' : 'plain')).join('')}
  </div>
  ${closeup('add-types-panel', `${at(880, 150, 620)}`, pop(S, S.beat(2), { tilt: -1 }))}
  ${closeup('add-chosen-panel', `${at(1190, 330, 600)}`, pop(S, onBeat(S, part('types', 0, 0.6)), { tilt: 2 }))}
  </div>`);

Film.scene('added', (S) => {
  const save = added.save ?? {};
  return `
  <div class="fill field--volt" ${push(S)}>
  ${title(S, 'L2-103 AC2 · L2-105 AC1', 'Added last,', 'its heading focused.', 110, 170, 760, 'headline--sm')}
  ${terminal(S, 'what the app sent', [
    [`${key(`${save.method} ${short(save.path)}`)}  ${dim('If-Match')} ${save.ifMatch ?? ''}`],
    [`  ${ok(save.status ?? '')}  ${dim('ETag')} ${volt(save.etag ?? '')}`],
    [`${dim('cards  ')} ${added.count ?? ''}, ${dim('the last')} ${added.last ?? ''}`],
    [`${dim('focus  ')} h2 · ${added.focused ?? ''}`],
  ], onBeat(S, part('added', 0, 0.1)), `${at(110, 560, 760)};font-size:22px`, { every: S.BEAT })}
  ${onBrowser(S, 'added', 930, 170, 860, S.beat(1), { tilt: -2 })}
  ${closeup('added-card', `${at(1000, 650, 780)}`, pop(S, onBeat(S, part('added', 0, 0.62)), { tilt: -1 }))}
  </div>`;
}, { after: 0.6 });

// ── Act 2: change it, take it off ────────────────────────────────────────────────────────────
Film.scene('configure', (S) => {
  const save = configured.save ?? {};
  const read = configured.readsAfter ?? [];
  return `
  <div class="fill field--ink" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-103 AC4 · L2-102 AC5', 'New settings,', 'one card read again.', 110, 150, 760)}
  ${terminal(S, 'after Save card', [
    [`${key(`${save.method} ${short(save.path)}`)}`],
    [`  ${dim('If-Match')} ${save.ifMatch ?? ''}  ${ok(save.status ?? '')}  ${dim('ETag')} ${volt(save.etag ?? '')}`],
    [`${dim('card data read again:')} ${ok(`${read.length} of ${configured.cards ?? ''} cards`)}`],
    ...read.map((id) => [`  ${id}`]),
  ], onBeat(S, part('configure', 0, 0.7)), `${at(110, 560, 760)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${closeup('configure-chosen-panel', `${at(960, 150, 600)}`, pop(S, onBeat(S, part('configure', 0, 0.05)), { tilt: -1, until: onBeat(S, part('configure', 0, 0.38)) }))}
  ${closeup('events7-card', `${at(940, 200, 400)}`, pop(S, onBeat(S, part('configure', 0, 0.38)), { tilt: -2 }))}
  ${closeup('events90-card', `${at(1390, 200, 400)}`, pop(S, onBeat(S, part('configure', 0, 0.58)), { tilt: 1 }))}
  ${pill(S, onBeat(S, part('configure', 0, 0.42)), 'no events in 7 days', 'warn', `${at(940, 880, 0)};width:auto`)}
  ${pill(S, onBeat(S, part('configure', 0, 0.6)), `${(configured.items ?? []).length} in 90 days`, 'ok', `${at(1390, 880, 0)};width:auto`)}
  </div>`;
}, { before: 0.6 });

Film.scene('removed', (S) => {
  const back = onBeat(S, part('removed', 0, 0.8));
  return `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-103 AC5 · L2-105 AC1', 'Gone at once,', 'back with Undo.', 110, 150, 760, 'headline--sm')}
  ${closeup('toast-removed', `${at(110, 500, 660)}`, pop(S, onBeat(S, part('removed', 0, 0.1)), { tilt: -1 }))}
  ${closeup('status-saving', `${at(110, 760, 480)}`, pop(S, onBeat(S, part('removed', 0, 0.35)), { tilt: 0, until: onBeat(S, part('removed', 0, 0.52)) }))}
  ${closeup('status-saved', `${at(110, 760, 470)}`, pop(S, onBeat(S, part('removed', 0, 0.52)), { tilt: 0 }))}
  ${onBrowser(S, 'removed-saving', 900, 220, 900, S.beat(1), { tilt: -2, show: (t) => t < back })}
  ${onBrowser(S, 'undone', 900, 220, 900, back, { tilt: 1, show: (t) => t >= back })}
  ${pill(S, back + S.BEAT, `back at place ${undone.place ?? ''} of ${undone.count ?? ''}`, 'ok', `${at(900, 830, 0)};width:auto`)}
  </div>`;
});

// ── Act 3: nothing lost ──────────────────────────────────────────────────────────────────────
Film.scene('conflict', (S) => {
  const save = conflict.save ?? {};
  return `
  <div class="fill field--blue"><div class="grid-lines"></div>
  ${title(S, 'L2-105 AC2, AC5', 'Another tab first,', 'nothing overwritten.', 110, 130, 800, 'headline--sm')}
  ${terminal(S, 'two tabs, one dashboard', [
    [`${dim('other tab')} ${key(`${other.method} ${short(other.path)}`)}  ${dim('If-Match')} ${other.ifMatch ?? ''}`],
    [`  ${ok(other.status ?? '')}  ${dim('ETag')} ${volt(other.etag ?? '')}`],
    [`${dim('this tab ')} ${key(`${save.method} ${short(save.path)}`)}  ${dim('If-Match')} ${save.ifMatch ?? ''}`],
    [`  ${warn(save.status ?? '')}  ${warn(save.code ?? '')}`],
  ], onBeat(S, part('conflict', 0, 0.05)), `${at(110, 430, 800)};font-size:22px`, { every: S.BEAT })}
  ${closeup('conflict-alert-m', `${at(960, 130, 860)}`, pop(S, onBeat(S, part('conflict', 0, 0.55)), { tilt: -1 }))}
  ${terminal(S, `audit · ${dashboardId}`, [
    [dim('UTC       action')],
    ...audit.map(([action, , time]) => [`${time}  ${action === 'layout_saved' ? `${action} ${dim('(other tab)')}` : action}`]),
  ], onBeat(S, part('conflict', 0, 0.82)), `${at(960, 380, 860)};font-size:22px`, { every: S.BEAT * 0.33 })}
  </div>`;
});

Film.scene('widths', (S) => {
  const shots = [['-xs', 390, 780], ['-m', 768, 1024], ['-l', 1024, 768], ['', 1440, 900]].map(([s, width, height]) => ({ src: `shots/add-chosen${s}.png`, width, height }));
  const grown = part('widths', 0, 0.8);
  return `
  <div class="fill field--paper" ${zoomOut(S, 960, 600)}>
  <h1 class="headline headline--sm" style="position:absolute;left:0;right:0;top:64px;text-align:center">${S.words(S.beat(1), 'A sheet on a phone,', { accent: 'a dialog from 640.' })}</h1>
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
  ${title(S, 'What the tests prove', 'Versioned,', 'never overwritten.', 780, 110, 1000)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.25)), 'A card added at version 1 is last, the version is 2, and one card_added entry is audited')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.5)), 'A stale version is 412 dashboard_conflict, none is 428 if_match_required; nothing changes')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.75)), 'Configure shows the new settings and reads only that card’s data again')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('conflict');
bug();

Film.start();
