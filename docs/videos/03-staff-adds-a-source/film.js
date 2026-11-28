// Journey 3 · Staff adds a source. Nine scenes on the 93 BPM grid of Beautiful Boom Bap (a bar is 2.58 s).
// The pictures are the running admin app on a recording stage, taken by shots.ts: the dialog's test
// fetch is the real API fetching a stand-in site, and every line a terminal prints is read from
// facts.js, which the recording wrote. Every position is a pure function of the scene's time
// (docs/videos/README.md).
const { ease, prog, facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, prompt, ok, bad, warn, dim, key, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 3 · Staff adds a source';
// The dialog's panel in a 1440 × 900 shot (x 448–992, y 180–720).
const PANEL = 'aspect-ratio:544/540;object-fit:cover;object-view-box:inset(20% 31.1% 20% 31.1%)';
const asked = facts.asked ?? [];
const agent = asked[0]?.userAgent ?? '';

// ── Act 1: add one ───────────────────────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'Add a source,',
  accent: 'tested first.',
  width: 860,
  device: (S) => onBrowser(S, 'dialog-tested', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('dialog', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-064 AC1', 'What it is,', 'whose, and where.', 110, 200, 860)}
  <div style="${at(110, 640, 860)};display:flex;gap:16px;flex-wrap:wrap">
    ${(facts.dialog?.types ?? []).map((type, i) => pill(S, onBeat(S, part('dialog', 0, 0.3)) + i * S.BEAT * 0.5, type, i < 2 ? 'volt' : 'plain')).join('')}
  </div>
  ${closeup('dialog-open', `${at(1120, 190, 690)};${PANEL}`, pop(S, S.beat(2), { tilt: 1 }))}
  </div>`);

Film.scene('test', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-002 AC1 · L2-021 AC3', 'Fetched once,', 'as a run would.', 110, 170, 800)}
  ${terminal(S, 'what the site received', [
    ...asked.flatMap((request) => [
      [`${key(request.request)}  ${ok(request.status)}`],
      [`  ${dim('User-Agent:')} ${request.userAgent}`],
    ]),
  ], onBeat(S, part('test', 0, 0.35)), `${at(960, 250, 880)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${closeup('hint-found', `${at(960, 600, 880)}`, pop(S, onBeat(S, part('test', 0, 0.78)), { tilt: -1 }))}
  </div>`);

Film.scene('saved', (S) => `
  <div class="fill field--volt">
  ${title(S, 'L2-064 AC5 · L2-001 AC1', 'One more row,', 'checked next run.', 110, 200, 720)}
  ${onBrowser(S, 'added', 880, 250, 940, S.beat(1), { tilt: -2 })}
  ${closeup('toast-added', `${at(110, 660, 640)}`, pop(S, onBeat(S, part('saved', 0, 0.5)), { tilt: -1 }))}
  </div>`);

// ── Act 2: when it will not work ─────────────────────────────────────────────────────────────
Film.scene('refused', (S) => {
  const says = [['hint-404', 'not_found', 0.26], ['hint-robots', 'blocked_by_robots', 0.48], ['hint-unsafe', 'unsafe_address', 0.76]];
  return `
  <div class="fill field--paper" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-002 AC2 · L2-021 AC1 · L2-024 AC1', 'When it won’t work,', 'it says why.', 110, 150, 800, 'headline--sm')}
  ${says.map(([src, reason, f], i) => `
    ${closeup(src, `${at(980, 170 + i * 250, 840)}`, pop(S, onBeat(S, part('refused', 0, f)), { tilt: i % 2 ? 1 : -1 }))}
    ${pill(S, onBeat(S, part('refused', 0, f)) + S.BEAT * 0.5, reason, 'plain', `${at(980, 300 + i * 250, 0)};width:auto`)}`).join('')}
  ${terminal(S, 'requests the sites received', [
    [`${key('lakeshorewellness.example')}  ${(facts.requestsToTheBlockedFeed ?? []).join(', ')}`],
    [`  ${dim('the feed itself:')} ${warn('never asked')}`],
    [`${key('intranet.example')}  ${dim('resolves to 10.0.0.12')}`],
    [`  ${dim('requests sent:')} ${ok(facts.requestsToThePrivateAddress ?? 0)}`],
  ], onBeat(S, part('refused', 0, 0.5)), `${at(110, 600, 780)};font-size:22px`, { every: S.BEAT })}
  </div>`;
}, { before: 0.6 });

Film.scene('same', (S) => `
  <div class="fill field--blue">
  ${title(S, 'L2-001 AC3, AC4 · L2-064 AC3, AC7', 'Same feed,', 'same source.', 110, 170, 800)}
  ${terminal(S, 'two ways to write one address', [
    [`${dim('saved   ')} ${facts.saved?.address ?? ''}`],
    [`${dim('entered ')} HTTPS://RedeemedRun.example/feed/`],
    [`  ${warn(facts.duplicate ?? '')}`],
    [`${dim('entered ')} lifepointfit`],
    [`  ${warn('nothing is sent')}`],
  ], onBeat(S, part('same', 0, 0.15)), `${at(110, 590, 800)};font-size:22px`, { every: S.BEAT })}
  ${closeup('dialog-duplicate', `${at(1010, 130, 560)};${PANEL}`, pop(S, onBeat(S, part('same', 0, 0.3)), { tilt: -2 }))}
  ${closeup('dialog-invalid', `${at(1290, 400, 560)};${PANEL}`, pop(S, onBeat(S, part('same', 0, 0.62)), { tilt: 2 }))}
  </div>`);

Film.scene('widths', (S) => {
  const shots = [['-xs', 390, 780], ['-m', 768, 1024], ['-l', 1024, 768], ['', 1440, 900]].map(([s, width, height]) => ({ src: `shots/dialog-filled${s}.png`, width, height }));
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
    [`  ${ok('1007 passed')}`],
    prompt('npm test'),
    [`  ${ok('616 passed')}`],
  ], 0.1, `${at(80, 250, 620)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${title(S, 'What the tests prove', 'Every reason,', 'nothing stored.', 780, 110, 1080)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.25)), 'Each reason of the fixed list, from a source faked behind its contract')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.5)), 'A private, loopback or metadata address: refused, no request sent')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.75)), 'A test fetch creates no article, event, organization or run')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('saved');
bug();

Film.start();
