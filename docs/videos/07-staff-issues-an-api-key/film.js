// Journey 7 · Staff issues an API key. Nine scenes on the 93 BPM grid of Beautiful Boom Bap (a bar is 2.58 s).
// The pictures are the running admin app on a recording stage, taken by shots.ts: the keys are made
// and revoked through the API screen and its dialogs, and every call a terminal prints is a real
// request to the API with the key read from the screen, recorded in facts.js. No key is printed:
// only its first twelve characters. Every position is a pure function of the scene's time
// (docs/videos/README.md).
const { ease, prog, facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, prompt, ok, bad, dim, key, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 7 · Staff issues an API key';
const calls = facts.calls ?? [];
const call = (n) => calls[n] ?? {};
const more = (n) => (facts.more ?? [])[n] ?? {};
const stored = facts.stored ?? {};
const columns = stored.columns ?? [];

// ── Act 1: make one ──────────────────────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'One key a product,',
  accent: 'shown once.',
  width: 860,
  device: (S) => onBrowser(S, 'dialog-filled', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('dialog', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-068 AC1, AC2', 'A name,', 'and what it reads.', 110, 200, 820)}
  <div style="${at(110, 660, 820)};display:flex;gap:16px;flex-wrap:wrap">
    ${(facts.dialog?.scopes ?? []).map((scope, i) => pill(S, onBeat(S, part('dialog', 0, 0.3)) + i * S.BEAT * 0.5, scope, 'volt')).join('')}
  </div>
  ${closeup('panel-open', `${at(1000, 130, 560)}`, pop(S, S.beat(2), { tilt: -1 }))}
  ${closeup('panel-invalid', `${at(1270, 330, 520)}`, pop(S, onBeat(S, part('dialog', 0, 0.62)), { tilt: 2 }))}
  </div>`);

Film.scene('created', (S) => `
  <div class="fill field--volt">
  ${title(S, 'L2-068 AC3, AC4 · L2-035 AC1', 'Shown once,', 'with Copy.', 110, 170, 760)}
  ${onBrowser(S, 'key-created', 960, 170, 860, S.beat(1), { tilt: -2 })}
  ${pill(S, onBeat(S, part('created', 0, 0.45)), facts.created?.shape ?? '', 'plain', `${at(110, 580, 0)};width:auto`)}
  ${closeup('callout', `${at(110, 780, 1420)}`, pop(S, onBeat(S, part('created', 0, 0.5)), { tilt: -1 }))}
  ${closeup('toast-copied', `${at(1180, 620, 620)}`, pop(S, onBeat(S, part('created', 0, 0.9)), { tilt: 1 }))}
  </div>`);

// ── Act 2: what is kept, and what it opens ───────────────────────────────────────────────────
Film.scene('stored', (S) => `
  <div class="fill field--ink" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-035 AC2 · L2-068 AC5', 'Gone on reload,', 'a hash kept.', 110, 150, 800)}
  ${closeup('row-prefix', `${at(110, 800, 1640)}`, pop(S, onBeat(S, part('stored', 0, 0.2)), { tilt: -1 }))}
  ${terminal(S, 'the ApiClients table, after the key was made', [
    [dim('columns')],
    [`  ${columns.slice(0, 5).join(', ')}`],
    [`  ${columns.slice(5).join(', ')}`],
    [`${key('KeyPrefix')}  ${stored.prefix ?? ''}`],
    [`${key('KeyHash  ')}  ${stored.hash ?? ''}  ${dim(`${stored.hashLength ?? ''} hex, SHA-256`)}`],
    [`${dim('rows holding the key:')} ${ok(stored.rowsHoldingTheKey ?? '')}`],
    [`${dim('after reload, key in the page:')} ${ok(facts.reloaded?.keyInThePage ? 'yes' : 'no')}`],
  ], onBeat(S, part('stored', 0, 0.4)), `${at(960, 170, 880)};font-size:22px`, { every: S.BEAT * 0.6 })}
  </div>`, { before: 0.6 });

Film.scene('calls', (S) => {
  const from = onBeat(S, part('calls', 0, 0.02));
  const every = (part('calls', 0, 0.62) - from) / 7;
  return `
  <div class="fill field--blue">
  ${title(S, 'L2-033 AC2 · L2-034 AC1 · L2-035 AC4', 'Bearer in,', 'status out.', 110, 150, 540, 'headline--sm')}
  ${closeup('panel-taken', `${at(110, 470, 450)}`, pop(S, onBeat(S, part('calls', 0, 0.36)), { tilt: -1 }))}
  ${terminal(S, 'requests to the API, as a product sends them', [
    [key(call(0).request ?? '')],
    [`  ${dim(`Bearer ${call(0).key ?? ''}`)}`],
    [`  ${ok(call(0).status ?? '')}  ${dim(`${call(0).items ?? 0} articles`)}`],
    [`  ${dim(`then ${more(0).request ?? ''}`)} ${ok(more(0).status ?? '')}${dim(`, ${(more(1).request ?? '').replace('GET ', '')}`)} ${ok(more(1).status ?? '')}`],
    [key('POST /admin/v1/api-clients')],
    [`  ${dim(`product_name: ${facts.created?.firstRow ?? ''}`)}`],
    [`  ${bad(facts.taken?.status ?? '')}  ${facts.taken?.code ?? ''}`],
    [key(call(2).request ?? '')],
    [`  ${dim(`Bearer ${call(2).key ?? ''}  ${(facts.second?.scopes ?? []).join(', ')} only`)}`],
    [`  ${bad(call(2).status ?? '')}  ${call(2).code ?? ''}  ${dim(`needs ${call(2).required_scope ?? ''}`)}`],
  ], from, `${at(700, 170, 1060)};font-size:22px`, { every })}
  </div>`;
});

// ── Act 3: end it ────────────────────────────────────────────────────────────────────────────
Film.scene('revoke', (S) => `
  <div class="fill field--white"><div class="grid-lines"></div>
  ${title(S, 'L2-069 AC1, AC2 · L2-036 AC1 · L2-033 AC1', 'Revoked,', 'from the next call.', 110, 150, 800, 'headline--sm')}
  ${closeup('panel-revoke', `${at(110, 395, 690)}`, pop(S, onBeat(S, part('revoke', 0, 0.05)), { tilt: -1 }))}
  ${closeup('row-revoked', `${at(110, 930, 1640)}`, pop(S, onBeat(S, part('revoke', 0, 0.3)), { tilt: 1 }))}
  ${closeup('toast-revoked', `${at(980, 560, 640)}`, pop(S, onBeat(S, part('revoke', 0, 0.4)), { tilt: -1 }))}
  ${terminal(S, 'the next requests', [
    [key(call(3).request ?? '')],
    [`  ${dim(`Bearer ${call(3).key ?? ''}  revoked`)}`],
    [`  ${bad(call(3).status ?? '')}  ${call(3).code ?? ''}  ${dim(`WWW-Authenticate: ${call(3).wwwAuthenticate ?? ''}`)}`],
    [key(call(4).request ?? '')],
    [`  ${dim('no Authorization header')}`],
    [`  ${bad(call(4).status ?? '')}  ${call(4).code ?? ''}`],
  ], onBeat(S, part('revoke', 0, 0.58)), `${at(960, 150, 880)};font-size:22px`, { every: S.BEAT * 0.6 })}
  </div>`);

Film.scene('widths', (S) => {
  const shots = [['xs', 390, 780], ['m', 768, 1024], ['l', 1024, 768], ['xl', 1440, 900]].map(([s, width, height]) => ({ src: `shots/api-${s}.png`, width, height }));
  const grown = part('widths', 0, 0.9);
  return `
  <div class="fill field--paper" ${zoomOut(S, 960, 600)}>
  <h1 class="headline headline--sm" style="position:absolute;left:0;right:0;top:64px;text-align:center">${S.words(S.beat(1), 'Every width,', { accent: 'twelve characters.' })}</h1>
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
  ${title(S, 'What the tests prove', 'Shown once,', 'kept as a hash.', 780, 110, 1080)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.25)), 'The full key comes back once; the database holds its SHA-256 hash, and the list never returns it')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.5)), 'After a reload, the key is in neither the page, the URL nor storage')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.75)), 'A revoked key’s next request is 401 invalid_api_key, the same body as no key')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('revoke');
bug();

Film.start();
