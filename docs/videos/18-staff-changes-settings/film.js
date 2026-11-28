// Journey 18 · Staff changes settings. Ten scenes on the 93 BPM grid of Beautiful Boom Bap (a bar
// is 2.58 s). The pictures are the running admin app on a recording stage, taken by shots.ts:
// Settings read and saved by the screen through the real API, Runs reading the schedule, and a
// stand-in feed collected under the new settings. Every line a terminal prints is read from
// facts.js, which the recording wrote. Every position is a pure function of the scene's time
// (docs/videos/README.md).
const { ease, prog, facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, prompt, ok, bad, warn, dim, key, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 18 · Staff changes settings';
const before = facts.before ?? {};
const after = facts.after ?? {};
const added = (after.exclusions ?? []).filter((x) => !(before.exclusions ?? []).includes(x));
const show = (v, side) => (v === null ? 'none' : Array.isArray(v) ? (side === 'after' ? `+ ${added.join(', ')}` : `${v.length} words`) : String(v));
// A Runs header (1214 CSS px wide), cut to its left 55%: the heading and the schedule line.
const HEADER = 'aspect-ratio:668/119;object-fit:cover;object-view-box:inset(0 45% 0 0)';
// The save bar (1200 CSS px), cut to its left 55%: the confirmation.
const BAR = 'aspect-ratio:660/69;object-fit:cover;object-view-box:inset(0 45% 0 0)';

// ── Act 1: change them ───────────────────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'Change the settings,',
  accent: 'the app follows.',
  width: 860,
  device: (S) => onBrowser(S, 'settings-open', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('open', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-070 AC1 · L2-056 AC1', 'Five sections,', 'saved values.', 110, 200, 760)}
  <div style="${at(110, 620, 760)};display:flex;gap:16px;flex-wrap:wrap">
    ${(facts.open?.sections ?? []).slice(0, 5).map((name, i) => pill(S, onBeat(S, part('open', 0, 0.2)) + i * S.BEAT * 0.5, name, i === 0 ? 'volt' : 'plain')).join('')}
  </div>
  ${closeup('schedule-6', `${at(980, 170, 830)}`, pop(S, onBeat(S, part('open', 0, 0.1)), { tilt: 1 }))}
  ${closeup('runs-header-before', `${at(980, 540, 830)};${HEADER}`, pop(S, onBeat(S, part('open', 0, 0.6)), { tilt: -1 }))}
  </div>`);

Film.scene('words', (S) => {
  const relevance = onBeat(S, part('words', 0, 0.8));
  return `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-070 AC2, AC3 · L2-072 AC3–AC5', 'Every three hours,', 'one more word.', 110, 150, 780, 'headline--sm')}
  ${closeup('schedule-3', `${at(110, 560, 780)}`, pop(S, onBeat(S, part('words', 0, 0.02)), { tilt: -1, until: relevance }))}
  ${closeup('relevance', `${at(110, 540, 780)}`, pop(S, relevance, { tilt: -1 }))}
  ${closeup('keyword-duplicate', `${at(1000, 130, 600)}`, pop(S, onBeat(S, part('words', 0, 0.22)), { tilt: 1 }))}
  ${closeup('exclusions-new', `${at(1000, 740, 840)};aspect-ratio:600/54;object-fit:cover;object-view-box:inset(13% 0 0 0)`, pop(S, onBeat(S, part('words', 0, 0.55)), { tilt: -1 }))}
  </div>`;
});

Film.scene('invalid', (S) => {
  const refused = facts.serverRefuses ?? {};
  return `
  <div class="fill field--panel"><div class="grid-lines"></div>
  ${title(S, 'L2-071 AC3 · L2-070 AC5', 'Out of range,', 'nothing is sent.', 110, 150, 820, 'headline--sm')}
  ${closeup('invalid-summary', `${at(110, 470, 856)}`, pop(S, onBeat(S, part('invalid', 0, 0.3)), { tilt: -1 }))}
  ${closeup('invalid-timeout', `${at(110, 640, 600)}`, pop(S, onBeat(S, part('invalid', 0, 0.45)), { tilt: 1 }))}
  ${closeup('invalid-email', `${at(110, 800, 600)}`, pop(S, onBeat(S, part('invalid', 0, 0.75)), { tilt: -1 }))}
  ${terminal(S, 'the form, then the API', [
    [`${dim('requests the form sent:')} ${ok(facts.invalid?.requestsSent ?? '')}`],
    [''],
    [`${key('PUT')} ${dim('settings, timeout 200, threshold 0.62')}`],
    [`${bad(`${refused.status ?? ''} ${refused.code ?? ''}`)}`],
    ...Object.entries(refused.errors ?? {}).flatMap(([field, messages]) => [[`  ${key(field)}`], [`    ${warn(messages[0])}`]]),
  ], onBeat(S, part('invalid', 0, 0.2)), `${at(1000, 470, 840)};font-size:22px`, { every: S.BEAT * 0.5 })}
  </div>`;
});

Film.scene('saved', (S) => `
  <div class="fill field--volt">
  ${title(S, 'L2-071 AC4, AC9 · L2-005 AC3', 'Saved once,', 'read by Runs.', 110, 150, 760)}
  ${terminal(S, 'the settings, before → after', [
    ...(facts.changed ?? []).map((k) => [`${key(k.padEnd(18))}${dim(show(before[k], 'before'))} → ${ok(show(after[k], 'after'))}`]),
    [`${key('version'.padEnd(18))}${facts.versionChanged ? ok('new') : warn('same')}`],
  ], onBeat(S, part('saved', 0, 0.05)), `${at(940, 130, 840)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${closeup('saved-bar', `${at(110, 460, 1100)};${BAR}`, pop(S, onBeat(S, part('saved', 0, 0.12)), { tilt: -1 }))}
  ${closeup('runs-header-after', `${at(110, 620, 1000)};${HEADER}`, pop(S, onBeat(S, part('saved', 0, 0.55)), { tilt: 1 }))}
  ${pill(S, onBeat(S, part('saved', 0, 0.62)), `from View runs, ${facts.sameVisit ? 'same visit, no reload' : 'page reloaded'}`, facts.sameVisit ? 'ok' : 'warn', `${at(110, 840, 0)};width:auto`)}
  ${pill(S, onBeat(S, part('saved', 0, 0.7)), `${facts.scheduleReads ?? ''} schedule request after the save`, 'plain', `${at(110, 910, 0)};width:auto`)}
  </div>`);

// ── Act 2: what they change, and what keeps them safe ────────────────────────────────────────
Film.scene('effect', (S) => `
  <div class="fill field--paper" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-012 AC5', 'A new word,', 'a new score.', 110, 150, 900)}
  ${closeup('articles-table', `${at(110, 470, 1150)}`, pop(S, onBeat(S, part('effect', 0, 0.2)), { tilt: -1 }))}
  ${closeup('bootcamp-facts', `${at(1330, 380, 480)}`, pop(S, onBeat(S, part('effect', 0, 0.45)), { tilt: 2 }))}
  ${pill(S, onBeat(S, part('effect', 0, 0.3)), `run ${facts.run?.outcome ?? ''} · ${facts.run?.added ?? ''} added`, 'ok', `${at(110, 870, 0)};width:auto`)}
  ${pill(S, onBeat(S, part('effect', 0, 0.5)), 'excluded: bootcamp', 'volt', `${at(560, 870, 0)};width:auto`)}
  </div>`, { before: 0.6 });

Film.scene('guard', (S) => `
  <div class="fill field--blue">
  ${title(S, 'L2-071 AC6, AC7', 'Nothing lost,', 'nothing overwritten.', 110, 150, 760, 'headline--sm')}
  ${closeup('leave-dialog', `${at(110, 590, 580)}`, pop(S, onBeat(S, part('guard', 0, 0.1)), { tilt: -2 }))}
  ${closeup('conflict-alert', `${at(900, 170, 880)}`, pop(S, onBeat(S, part('guard', 0, 0.5)), { tilt: 1 }))}
  ${terminal(S, 'two saves from one reading', [
    [`${dim('elsewhere ')} ${key('PUT')} ${dim('alert_failure_streak 5')}  ${ok(facts.elsewhere?.status ?? '')}`],
    [`${dim('the screen')} ${key('PUT')} ${dim('retention_months 12')}  ${bad(`${facts.conflict?.status ?? ''} ${facts.conflict?.code ?? ''}`)}`],
    [`${dim('stored now:')} retention ${ok(facts.afterConflict?.retention_months ?? '')}, streak ${ok(facts.afterConflict?.alert_failure_streak ?? '')}`],
    [`${dim('on screen: ')} retention ${warn(facts.conflict?.retentionStillOnScreen ?? '')}`],
  ], onBeat(S, part('guard', 0, 0.55)), `${at(900, 520, 880)};font-size:22px`, { every: S.BEAT * 0.5 })}
  </div>`);

Film.scene('widths', (S) => {
  const shots = [['-xs', 390, 780], ['-m', 768, 1024], ['-l', 1024, 768], ['-xl', 1440, 900]].map(([s, width, height]) => ({ src: `shots/settings${s}.png`, width, height }));
  const grown = part('widths', 0, 0.9);
  return `
  <div class="fill field--white" ${zoomOut(S, 960, 600)}>
  <h1 class="headline headline--sm" style="position:absolute;left:0;right:0;top:64px;text-align:center">${S.words(S.beat(1), 'One column on a phone,', { accent: 'two from 768.' })}</h1>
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
  ${title(S, 'What the tests prove', 'Saved, served,', 'never overwritten.', 780, 110, 1000)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.25)), 'After a save to 3 hours, Runs reads every 3 hours without a reload')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.5)), 'A save from an old version: 409 settings_changed, nothing overwritten')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.75)), 'Each value out of range: 400 validation_failed, naming that field alone')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('saved');
bug();

Film.start();
