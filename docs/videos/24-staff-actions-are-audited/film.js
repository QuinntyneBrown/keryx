// Journey 24 · Staff actions are audited. Ten scenes on the 93 BPM grid of Beautiful Boom Bap (a bar
// is 2.58 s). Keryx has no audit screen and no audit endpoint: the trail is the AuditEntries table.
// The pictures are the admin app on a recording stage, where each action was done through its
// screen; every row a terminal prints was read from the stage's database by shots.ts into facts.js.
// Every position is a pure function of the scene's time (docs/videos/README.md).
const { facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, prompt, ok, bad, warn, dim, key, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 24 · Staff actions are audited';
const acts = facts.actions ?? {};
const T22 = 'font-size:22px';
/** One stored entry as two terminal lines: its id, action and target; then who and when. */
const entry = (e) => [
  [`${dim(`#${e.id}`)} ${key(e.action)}  ${e.target}`],
  [`   ${dim(e.subject)}  ${dim(e.at)}`],
];
/** The request a screen sent, and the status the API answered. */
const sent = (a, tone = ok) => [`${a.request}  ${tone(a.status)}`];
const no = (yes) => (yes ? bad('yes') : ok('no'));

// ── Act 1: one action, one row ───────────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'Every staff action,',
  accent: 'written down.',
  width: 860,
  device: (S) => onBrowser(S, 'settings-saved', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('table', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-085', 'No audit screen,', 'one table.', 110, 200, 760)}
  ${terminal(S, 'columns of "AuditEntries"', [
    ...(facts.columns ?? []).map((c) => [`${key(c.name.padEnd(14))} ${dim(c.type)}`]),
    [''],
    [`${dim('rows before any action:')} ${ok(facts.atStart ?? 0)}`],
  ], onBeat(S, part('table', 0, 0.45)), `${at(960, 330, 840)};${T22}`, { every: S.BEAT * 0.5 })}
  </div>`);

Film.scene('add', (S) => {
  const a = acts.add ?? { entries: [] };
  const staff = (facts.staff ?? [])[0] ?? {};
  return `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-085 AC1', 'One action,', 'one row.', 110, 140, 740)}
  ${onBrowser(S, 'added', 900, 130, 900, S.beat(1), { tilt: -1 })}
  ${terminal(S, 'newest rows of "AuditEntries"', [
    sent(a),
    [''],
    ...a.entries.flatMap(entry),
    [''],
    [dim(`${staff.subject} is ${staff.name} on the staff list`)],
  ], onBeat(S, part('add', 0, 0.3)), `${at(110, 520, 760)};${T22}`, { every: S.BEAT * 0.5 })}
  ${closeup('toast-added', `${at(1180, 800, 560)}`, pop(S, onBeat(S, part('add', 0, 0.15)), { tilt: -1 }))}
  </div>`;
});

// ── Act 2: what is recorded, and what is not ─────────────────────────────────────────────────
Film.scene('refused', (S) => {
  const r = acts.refused ?? {};
  return `
  <div class="fill field--volt">
  ${title(S, 'L2-085 AC1 · L2-001 AC3', 'Refused,', 'not recorded.', 110, 140, 760)}
  ${closeup('error-duplicate', `${at(110, 480, 760)}`, pop(S, onBeat(S, part('refused', 0, 0.2)), { tilt: -1 }))}
  ${terminal(S, 'the same feed, written another way', [
    [`${r.request ?? ''}  ${bad(r.status ?? '')} ${warn(r.code ?? '')}`],
    [`${dim('sources before')} ${r.sourcesBefore}  ${dim('after')} ${r.sourcesAfter}`],
    [`${dim('new rows in "AuditEntries":')} ${ok((r.entries ?? []).length)}`],
  ], onBeat(S, part('refused', 0, 0.4)), `${at(110, 640, 760)};${T22}`, { every: S.BEAT })}
  ${onBrowser(S, 'refused', 920, 200, 880, S.beat(1), { tilt: 1 })}
  </div>`;
});

Film.scene('actions', (S) => {
  const steps = [['edit', 'toast-edited', 0.22], ['run', 'run-started', 0.45], ['publish', 'toast-published', 0.7], ['mute', 'row-muted', 0.92]];
  const when = steps.map(([, , f]) => onBeat(S, part('actions', 0, f)));
  return `
  <div class="fill field--blue" ${push(S)}>
  ${title(S, 'L2-085 AC1', 'Each action,', 'its own row.', 110, 120, 820)}
  ${terminal(S, 'newest rows, after each action', steps.flatMap(([id]) => {
    const a = acts[id] ?? { entries: [] };
    return [sent(a), ...a.entries.map((e) => [`   ${dim(`#${e.id}`)} ${key(e.action)}  ${e.target}`])];
  }), when[0], `${at(110, 400, 860)};${T22}`, { every: S.BEAT * 0.5 })}
  ${steps.map(([, src], i) => closeup(src, `${at(1040, i === 1 ? 260 : 380, 760)}`, pop(S, when[i], { tilt: i % 2 ? 1 : -1, until: when[i + 1] ?? Infinity }))).join('')}
  </div>`;
}, { after: 0.6 });

Film.scene('settings', (S) => {
  const a = acts.settings ?? { entries: [] };
  // ChangedFields is stored as a JSON array of names: drawn here as that array.
  const stored = facts.settingsRow ?? {};
  const row = { ...stored, ChangedFields: JSON.parse(stored.ChangedFields ?? '[]') };
  return `
  <div class="fill field--paper" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-085 AC2', 'Names of fields,', 'never the values.', 110, 140, 800, 'headline--sm')}
  ${terminal(S, 'the settings row of "AuditEntries"', [
    sent(a),
    [''],
    ...Film.kit.json(row),
    [`${dim('the alert address in any row:')} ${no(facts.notIn?.alertAddress)}`],
  ], onBeat(S, part('settings', 0, 0.2)), `${at(110, 420, 820)};${T22}`, { every: S.BEAT * 0.5 })}
  ${onBrowser(S, 'settings-saved', 980, 200, 820, S.beat(1), { tilt: 1 })}
  </div>`;
}, { before: 0.6 });

Film.scene('keys', (S) => {
  const steps = [['create', 'row-created', 0.08], ['revoke', 'row-revoked', 0.3], ['remove', 'toast-removed', 0.55]];
  const when = steps.map(([, , f]) => onBeat(S, part('keys', 0, f)));
  return `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-085 AC1', 'A key, by its id,', 'never the key.', 110, 110, 900, 'headline--sm')}
  ${terminal(S, 'newest rows, after each action', steps.flatMap(([id]) => {
    const a = acts[id] ?? { entries: [] };
    return [sent(a), ...a.entries.map((e) => [`   ${dim(`#${e.id}`)} ${key(e.action)}  ${e.target}`])];
  }), when[0], `${at(110, 440, 900)};${T22}`, { every: S.BEAT * 0.5 })}
  ${closeup('row-created', `${at(210, 770, 1500)}`, pop(S, when[0], { tilt: -1 }))}
  ${closeup('row-revoked', `${at(210, 905, 1500)}`, pop(S, when[1], { tilt: 1 }))}
  ${closeup('toast-removed', `${at(1150, 250, 600)}`, pop(S, when[2], { tilt: -1 }))}
  </div>`;
});

// ── Act 3: the whole trail ───────────────────────────────────────────────────────────────────
Film.scene('trail', (S) => {
  const n = facts.notIn ?? {};
  const prefix = acts.create?.prefix ?? '';
  return `
  <div class="fill field--panel" ${zoomOut(S, 500, 600)}><div class="grid-lines"></div>
  ${title(S, 'L2-085 AC2', 'Twelve rows,', 'nothing secret.', 110, 90, 1600, 'headline--sm')}
  ${terminal(S, 'every row of "AuditEntries"', (facts.trail ?? []).map((e) =>
    [`${dim(String(e.id).padStart(2))} ${key(e.action.padEnd(17))} ${e.target}`]), S.beat(2), `${at(110, 320, 820)};${T22}`, { every: S.BEAT * 0.25 })}
  ${terminal(S, 'what the rows hold', [
    [`${dim('rows'.padEnd(24))}${ok(n.rows ?? 0)}`],
    [`${dim('subjects'.padEnd(24))}${(facts.subjects ?? []).join(', ')}`],
    [''],
    [`${dim(`the key (${prefix}…)`.padEnd(24))}${no(n.keyPrefix)}`],
    [`${dim('"kx_" anywhere'.padEnd(24))}${no(n.kxAnything)}`],
    [`${dim('the alert address'.padEnd(24))}${no(n.alertAddress)}`],
    [`${dim('an "@" anywhere'.padEnd(24))}${no(n.atSign)}`],
    [`${dim('a name ("Miriam")'.padEnd(24))}${no(n.name)}`],
    [`${dim("the feed's address".padEnd(24))}${no(n.feedText)}`],
  ], onBeat(S, part('trail', 0, 0.45)), `${at(1000, 320, 800)};${T22}`, { every: S.BEAT * 0.5 })}
  </div>`;
}, { after: 0.7 });

Film.scene('proof', (S) => `
  <div class="fill field--ink" ${zoomIn(S)}><div class="grid-lines"></div>
  ${terminal(S, 'every check, on this machine', [
    prompt('dotnet test'),
    [`  ${ok('1007 passed')}`],
    prompt('npm test'),
    [`  ${ok('616 passed')}`],
  ], 0.1, `${at(80, 250, 620)};${T22}`, { every: S.BEAT * 0.5 })}
  ${title(S, 'What the tests prove', 'Once each,', 'never a refusal.', 780, 110, 1000)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.25)), 'Each action that succeeds stores one entry: subject, action, target id, UTC time')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.5)), 'A repeat, a missing record or a refused request stores none')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.75)), 'Settings name the changed fields, not the address; no entry holds the key')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('refused');
bug();

Film.start();
