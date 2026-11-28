// Journey 20 · Staff mutes an issue. Ten scenes on the 93 BPM grid of Beautiful Boom Bap (a bar is 2.58 s).
// The pictures are the running admin app on a recording stage, taken by shots.ts: the issues are
// the worker's own, from real runs against stand-in sites, and the mute, its Undo and the unmute
// were pressed on the Runs screen. Every line a terminal prints is read from facts.js, which the
// recording wrote. Every position is a pure function of the scene's time (docs/videos/README.md).
const { facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, prompt, ok, bad, warn, dim, key, json, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 20 · Staff mutes an issue';
const LAKESHORE = 'Lakeshore Wellness Collective';
const lake = (issues) => (issues ?? []).find((issue) => issue.source === LAKESHORE) ?? {};
// Needs attention with three cards leaves a quarter of the picture empty below them.
const THREE_CARDS = 'aspect-ratio:728/760;object-fit:cover;object-view-box:inset(0 0 26.2% 0)';
// The Runs link's badge: the digit the navigation shows (L2-042 AC3).
const BADGE = (name) => facts[name]?.count ?? '';
const KIND = { source_not_found: 'source_not_found', source_blocked: 'source_blocked', items_held: 'items_held' };

// ── Act 1: mute, and undo ────────────────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'A known issue,',
  accent: 'muted.',
  width: 860,
  device: (S) => onBrowser(S, 'muted', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('issues', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-020', 'Four issues,', 'one already known.', 110, 200, 760)}
  <div style="${at(110, 600, 760)};display:flex;gap:14px;flex-wrap:wrap">
    ${(facts.firstIssues ?? []).map((issue, i) => pill(S, onBeat(S, part('issues', 0, 0.2)) + i * S.BEAT * 0.5, KIND[issue.kind] ?? issue.kind, issue.source === LAKESHORE ? 'volt' : 'plain')).join('')}
  </div>
  <p class="lede" style="${at(110, 760, 760)};font-size:28px" ${S.rise(onBeat(S, part('issues', 0, 0.5)))}>${(facts.issuesBefore?.details ?? [])[1] ?? ''}</p>
  ${closeup('issues-before', `${at(920, 250, 900)}`, pop(S, S.beat(2), { tilt: 1 }))}
  </div>`);

Film.scene('mute', (S) => {
  const after = lake(facts.afterMute?.issues);
  return `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-060 AC1 · L2-020 AC2', 'Mute,', 'and it goes quiet.', 110, 150, 820)}
  ${closeup('row-muted', `${at(110, 520, 980)}`, pop(S, onBeat(S, part('mute', 0, 0.08)), { tilt: -1 }))}
  ${closeup('toast-muted', `${at(1110, 170, 690)}`, pop(S, onBeat(S, part('mute', 0, 0.35)), { tilt: 1 }))}
  ${terminal(S, 'the issue, as the API serves it', [
    [`${dim('state')}        ${ok(after.state ?? '')}`],
    [`${dim('muted')}        ${ok(String(after.muted ?? ''))}`],
    [`${dim('open issues')}  ${facts.openBefore?.total ?? ''} ${dim('→')} ${warn(facts.afterMute?.open?.total ?? '')}`],
  ], onBeat(S, part('mute', 0, 0.7)), `${at(110, 740, 980)};font-size:22px`, { every: S.BEAT * 0.5 })}
  </div>`;
});

Film.scene('undo', (S) => {
  const undone = lake(facts.afterUndo?.issues);
  const again = lake(facts.mutedAgain?.issues);
  return `
  <div class="fill field--white">
  ${title(S, 'L2-060 AC2 · L2-020 AC3', 'Undo,', 'then mute it again.', 110, 170, 820)}
  ${closeup('row-undone', `${at(110, 540, 980)}`, pop(S, onBeat(S, part('undo', 0, 0.05)), { tilt: -1 }))}
  ${terminal(S, 'after Undo, after Mute again', [
    [`${key('Undo')}  ${dim('state')} ${ok(undone.state ?? '')}  ${dim('open issues')} ${facts.afterUndo?.open?.total ?? ''}`],
    [`${key('Mute')}  ${dim('state')} ${ok(again.state ?? '')}  ${dim('open issues')} ${facts.mutedAgain?.open?.total ?? ''}`],
  ], onBeat(S, part('undo', 0, 0.3)), `${at(1150, 545, 660)};font-size:22px`, { every: S.BEAT * 2 })}
  </div>`;
});

Film.scene('attention', (S) => `
  <div class="fill field--volt">
  ${title(S, 'L2-060 AC1 · L2-042 AC3', 'Needs attention:', `${facts.attentionMuted?.note ?? ''}.`, 110, 150, 640)}
  ${terminal(S, 'before the mute, after it', [
    [`${dim('Needs attention')}  ${facts.attentionBefore?.note ?? ''} ${dim('→')} ${warn(facts.attentionMuted?.note ?? '')}`],
    [`${dim('Runs badge')}       ${BADGE('badgeBefore')} ${dim('→')} ${ok(BADGE('badgeMuted'))}`],
  ], onBeat(S, part('attention', 0, 0.15)), `${at(110, 800, 640)};font-size:22px`, { every: S.BEAT * 4 })}
  ${closeup('badge-before', `${at(875, 880, 300)}`, pop(S, onBeat(S, part('attention', 0, 0.55)), { tilt: -1 }))}
  ${closeup('badge-muted', `${at(1395, 880, 300)}`, pop(S, onBeat(S, part('attention', 0, 0.62)), { tilt: 1 }))}
  ${closeup('attention-before', `${at(790, 170, 470)}`, pop(S, S.beat(2), { tilt: -1 }))}
  ${closeup('attention-muted', `${at(1310, 170, 470)};${THREE_CARDS}`, pop(S, onBeat(S, part('attention', 0, 0.55)), { tilt: 1 }))}
  </div>`);

// ── Act 2: runs go on ────────────────────────────────────────────────────────────────────────
Film.scene('quiet', (S) => {
  const third = lake(facts.thirdIssues);
  return `
  <div class="fill field--paper" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-077 AC3 · L2-020 AC1', 'It keeps counting,', 'and sends nothing.', 110, 150, 760)}
  ${closeup('row-third', `${at(110, 760, 760)}`, pop(S, onBeat(S, part('quiet', 0, 0.15)), { tilt: -1 }))}
  ${terminal(S, 'the alert address received', [
    [`${dim('to')} ${facts.mail?.[0]?.to ?? ''}`],
    ...(facts.mail ?? []).flatMap((mail) => { const cut = mail.subject.indexOf(' has failed'); return [[`${warn(mail.subject.slice(0, cut))}`], [`  ${warn(mail.subject.slice(cut + 1))}`]]; }),
    [''],
    [`${key(LAKESHORE)}`],
    [`  ${dim('state')} ${third.state ?? ''}  ${dim('runs in a row')} ${third.consecutive_runs ?? ''}  ${ok('no e-mail')}`],
  ], onBeat(S, part('quiet', 0, 0.45)), `${at(940, 200, 880)};font-size:22px`, { every: S.BEAT * 0.6 })}
  </div>`;
}, { before: 0.6 });

Film.scene('unmute', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-020 AC3 · L2-077 AC1', 'No timer.', 'Unmute when ready.', 110, 150, 820)}
  ${closeup('row-unmuted', `${at(110, 480, 1000)}`, pop(S, onBeat(S, part('unmute', 0, 0.4)), { tilt: -1 }))}
  ${closeup('attention-unmuted', `${at(1340, 150, 440)}`, pop(S, onBeat(S, part('unmute', 0, 0.55)), { tilt: 1 }))}
  ${terminal(S, 'unmuted, then the next run', [
    [`${dim('open issues')}  ${facts.openThird?.total ?? ''} ${dim('→')} ${warn(facts.afterUnmute?.open?.total ?? '')}    ${dim('Runs badge')}  ${BADGE('badgeMuted')} ${dim('→')} ${ok(BADGE('badgeUnmuted'))}`],
    [`${dim('e-mail')}  ${warn((facts.mailAfter ?? [])[0]?.subject ?? '')}`],
  ], onBeat(S, part('unmute', 0, 0.65)), `${at(110, 760, 1180)};font-size:22px`, { every: S.BEAT })}
  </div>`);

Film.scene('over', (S) => `
  <div class="fill field--blue" ${zoomOut(S, 600, 640)}>
  ${title(S, 'L2-020 AC4 · L2-042 AC3', 'Over is over:', 'nothing to mute.', 110, 150, 820)}
  ${closeup('row-closed', `${at(110, 560, 960)}`, pop(S, onBeat(S, part('over', 0, 0.1)), { tilt: -1 }))}
  ${pill(S, onBeat(S, part('over', 0, 0.3)), `state: ${facts.brendanOnThird?.state ?? ''}`, 'plain', `${at(110, 770, 0)};width:auto`)}
  ${closeup('badge-recovered', `${at(110, 860, 330)}`, pop(S, onBeat(S, part('over', 0, 0.4)), { tilt: -1 }))}
  ${pill(S, onBeat(S, part('over', 0, 0.45)), `Runs badge: ${facts.badgeRecovered?.before?.count ?? ''} → ${facts.badgeRecovered?.after?.count ?? ''}`, 'volt', `${at(480, 885, 0)};width:auto`)}
  ${terminal(S, 'the API, asked anyway', [
    prompt(facts.closedMute?.request ?? ''),
    [`${bad(String(facts.closedMute?.status ?? ''))}`],
    ...json(facts.closedMute?.body ?? {}, { only: ['title', 'status', 'code'] }),
  ], onBeat(S, part('over', 0, 0.62)), `${at(1110, 230, 720)};font-size:22px`, { every: S.BEAT * 0.4 })}
  </div>`, { after: 0.7 });

Film.scene('proof', (S) => `
  <div class="fill field--ink" ${zoomIn(S)}><div class="grid-lines"></div>
  ${terminal(S, 'every check, on this machine', [
    prompt('dotnet test'),
    [`  ${ok('1031 passed')}`],
    prompt('npm test'),
    [`  ${ok('617 passed')}`],
  ], 0.1, `${at(80, 250, 620)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${title(S, 'What the tests prove', 'Muted, listed,', 'silent.', 780, 110, 1080)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.2)), 'Muted, an issue is not counted open, and its run still lists it muted')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.45)), 'A muted issue whose source keeps failing sends no e-mail')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.7)), 'An issue that is over: 409 issue_closed, and it stays closed')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('attention');
bug();

Film.start();
