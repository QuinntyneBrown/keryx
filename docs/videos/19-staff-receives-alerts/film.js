// Journey 19 · Staff receives alerts. Nine scenes on the 93 BPM grid of Beautiful Boom Bap (a bar is 2.58 s).
// The pictures are the running admin app on a recording stage, taken by shots.ts, and every e-mail a
// terminal prints is one the worker really sent, as the stage's mail sink received it (facts.js).
// Every position is a pure function of the scene's time (docs/videos/README.md).
const { ease, prog, facts, esc } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, prompt, ok, bad, warn, dim, key, volt, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 19 · Staff receives alerts';
const WIDTH = 62;

/** Word-wraps one line to `width` characters; a word longer than that (an address) keeps its own line. */
const wrap = (line, width = WIDTH, indent = '') => {
  if (!line) return [''];
  const out = [];
  let current = '';
  for (const word of line.split(' ')) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > width && current) { out.push(current); current = indent + word; } else current = next;
  }
  out.push(current);
  return out;
};

/** A received e-mail as terminal lines: its headers, then its plain-text body, each line as recorded. */
const letter = (mail, { body = true } = {}) => !mail ? [] : [
  [`${dim('From:   ')}${esc(mail.from)}`],
  [`${dim('To:     ')}${key(mail.to)}`],
  ...wrap(mail.subject, WIDTH - 8).map((line, i) => [`${dim(i ? '        ' : 'Subject:')}${i ? '' : ' '}${volt(line)}`]),
  ...(body ? [[''], ...mail.lines.flatMap((line) => wrap(line).map((part) => [esc(part)]))] : []),
];

const runs = facts.collected ?? [];
const sourceMail = facts.sourceMail ?? [];
const failedMail = (facts.failedMail ?? [])[0];
const streakAgain = (facts.failedMail ?? []).filter((m) => / has failed /.test(m.subject)).length;
const digestRun = (facts.digestRuns ?? [])[0] ?? {};
const cutRun = facts.interruptedRun ?? {};
const cutMail = (facts.interruptedMail ?? []).find((m) => m.lines.some((line) => line.includes(cutRun.id))) ?? (facts.interruptedMail ?? [])[0];
const cutAgain = (facts.interruptedMail ?? []).filter((m) => / has failed /.test(m.subject)).length;

// ── Act 1: who hears about problems ──────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'When it breaks,',
  accent: 'staff are told.',
  width: 860,
  device: (S) => onBrowser(S, 'settings-saved', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('address', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-077 AC1 · L2-078 AC1', 'One address,', 'three in a row.', 110, 180, 800, 'headline--sm')}
  ${closeup('alerts-saved', `${at(960, 170, 856)}`, pop(S, onBeat(S, part('address', 0, 0.2)), { tilt: 1 }))}
  ${closeup('savebar-saved', `${at(110, 680, 1208)}`, pop(S, onBeat(S, part('address', 0, 0.5)), { tilt: -1 }))}
  <div style="${at(960, 560, 860)};display:flex;gap:16px;flex-wrap:wrap">
    ${pill(S, onBeat(S, part('address', 0, 0.7)), `alert_failure_streak ${facts.settings?.alert_failure_streak ?? ''}`, 'volt')}
    ${pill(S, onBeat(S, part('address', 0, 0.7)) + S.BEAT * 0.5, `daily_digest ${facts.settings?.daily_digest ?? ''}`, 'plain')}
  </div>
  </div>`);

// ── Act 2: a source that keeps failing ───────────────────────────────────────────────────────
Film.scene('streak', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-077 AC1', 'Three runs in a row,', 'one e-mail each.', 110, 140, 1000)}
  ${terminal(S, 'three collection runs', [
    ...runs.map((run) => [`${key(run.id)}  ${warn(run.outcome)}`]),
    [''],
    ...runs.map((run, i) => [`${dim(`run ${i + 1}`)}  ${bad(`${run.sources_failed} failed`)}  ${dim('e-mails')} ${run.mails ? ok(run.mails) : dim(run.mails)}`]),
  ], onBeat(S, part('streak', 0, 0.05)), `${at(70, 470, 840)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${terminal(S, 'the mail sink received', [
    [`${dim('To:')} ${key(sourceMail[0]?.to ?? '')}`],
    [''],
    ...sourceMail.flatMap((mail) => wrap(mail.subject, 68).map((line) => [volt(line)])),
  ], onBeat(S, part('streak', 0, 0.66)), `${at(930, 470, 940)};font-size:22px`, { every: S.BEAT * 0.5 })}
  </div>`);

Film.scene('mail', (S) => `
  <div class="fill field--volt">
  ${title(S, 'L2-077 AC1, AC6', 'Plain text,', 'a link to the run.', 110, 150, 740, 'headline--sm')}
  ${terminal(S, `e-mail 1 of ${sourceMail.length}`, letter(sourceMail[0]), onBeat(S, part('mail', 0, 0.05)), `${at(900, 130, 900)};font-size:22px`, { every: S.BEAT * 0.25 })}
  ${closeup('issues-streak', `${at(110, 600, 700)}`, pop(S, onBeat(S, part('mail', 0, 0.8)), { tilt: -1 }))}
  </div>`);

// ── Act 3: a whole run fails ─────────────────────────────────────────────────────────────────
Film.scene('failed', (S) => `
  <div class="fill field--paper" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-077 AC4 · L2-019 AC3', 'A whole run fails,', 'one e-mail says so.', 110, 140, 860, 'headline--sm')}
  ${closeup('pipeline-failed', `${at(110, 450, 660)}`, pop(S, onBeat(S, part('failed', 0, 0.3)), { tilt: -1 }))}
  ${terminal(S, 'the mail sink received', letter(failedMail), onBeat(S, part('failed', 0, 0.45)), `${at(980, 150, 860)};font-size:22px`, { every: S.BEAT * 0.25 })}
  ${terminal(S, 'the sources still failing', [
    [`${dim('streak now')}  ${warn((facts.failedView?.streaks ?? []).find(Boolean) ?? '')}`],
    [`${dim('e-mails about them')}  ${ok(streakAgain)}`],
  ], onBeat(S, part('failed', 0, 0.82)), `${at(110, 860, 660)};font-size:22px`, { every: S.BEAT * 0.5 })}
  </div>`, { before: 0.6 });

Film.scene('stopped', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-077 AC4 · L2-019 AC5', 'Stopped mid-run,', 'interrupted.', 110, 140, 800, 'headline--sm')}
  ${closeup('card-interrupted', `${at(110, 450, 792)}`, pop(S, onBeat(S, part('stopped', 0, 0.45)), { tilt: 1 }))}
  ${terminal(S, 'the stage', [
    [`${dim('worker stopped; the run reads')}  ${warn(facts.stopped?.outcomeWhileStopped ?? '')}`],
    [`${dim('worker started; the run reads')}  ${bad(cutRun.outcome ?? '')}`],
    [`${dim('reason')}  ${esc(cutRun.failure_reason ?? '')}  ${dim('· e-mails about sources')} ${ok(cutAgain)}`],
  ], onBeat(S, part('stopped', 0, 0.05)), `${at(110, 720, 792)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${terminal(S, 'the mail sink received', letter(cutMail), onBeat(S, part('stopped', 0, 0.6)), `${at(980, 150, 860)};font-size:22px`, { every: S.BEAT * 0.25 })}
  </div>`);

// ── Act 4: the morning digest ────────────────────────────────────────────────────────────────
Film.scene('digest', (S) => `
  <div class="fill field--blue">
  ${title(S, 'L2-078 AC1, AC4', 'Eight o’clock,', 'two to review.', 110, 120, 760, 'headline--sm')}
  ${onBrowser(S, 'articles-review', 110, 430, 760, onBeat(S, part('digest', 0, 0.82)), { tilt: -1 })}
  ${terminal(S, 'the mail sink received', letter(facts.digest), onBeat(S, part('digest', 0, 0.35)), `${at(980, 120, 860)};font-size:22px`, { every: S.BEAT * 0.25 })}
  ${terminal(S, 'the stage, and the digest’s run', [
    [`${dim('stage clock set to')}  ${esc(facts.clock?.toronto ?? '')}`],
    [`${dim('e-mail at')}  ${esc((facts.digest?.at ?? '').replace('T', ' ').slice(0, 19))} UTC`],
    [`${key(digestRun.id ?? '')}  ${dim('alert_digest')}  ${ok(digestRun.outcome ?? '')}`],
  ], onBeat(S, part('digest', 0, 0.92)), `${at(980, 720, 860)};font-size:22px`, { every: S.BEAT * 0.5 })}
  </div>`);

Film.scene('widths', (S) => {
  const shots = [['xs', 390, 780], ['m', 768, 1024], ['l', 1024, 768], ['xl', 1440, 900]].map(([s, width, height]) => ({ src: `shots/alerts-${s}.png`, width, height }));
  const grown = S.bar(3) + S.beat(2); // the line is short: the screen grows across the scene's bars, not its words
  return `
  <div class="fill field--paper" ${zoomOut(S, 960, 600)}>
  <h1 class="headline headline--sm" style="position:absolute;left:0;right:0;top:64px;text-align:center">${S.words(S.beat(1), 'Alerts,', { accent: 'at every width.' })}</h1>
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
  ${title(S, 'What the tests prove', 'One e-mail,', 'once per streak.', 780, 110, 1000)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.25)), 'The third failure sends one e-mail; the fourth, and a muted issue, send none')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.5)), 'A run that fails, throws or is interrupted alerts once; with the switch off, none')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.75)), 'The digest gives the count, the newest 20 titles and a link; nothing held, no e-mail')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('streak');
bug();

Film.start();
