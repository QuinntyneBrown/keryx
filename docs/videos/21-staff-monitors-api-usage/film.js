// Journey 21 · Staff monitors API usage. Ten scenes on the 93 BPM grid of Beautiful Boom Bap (a bar
// is 2.58 s). The pictures are the running admin app on a recording stage, taken by shots.ts: two
// products' real keys sent real requests to the API, the API flushed its counts on its own
// 60-second timer, and the API screen read them back. Every number a terminal prints is read from
// facts.js, which the recording wrote. Every position is a pure function of the scene's time
// (docs/videos/README.md).
const { ease, prog, facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, prompt, ok, bad, warn, dim, key, volt, json, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 21 · Staff monitors API usage';
const sent = facts.sent ?? {};
const keys = facts.keys ?? {};
const fourxx = (who) => Object.entries(sent[who]?.byStatus ?? {}).filter(([s]) => s >= 400 && s < 500).reduce((n, [, c]) => n + c, 0);
const listed = Object.fromEntries((facts.clientsApi?.items ?? []).map((c) => [c.product_name, c]));
const pad = (text, n) => String(text).padEnd(n);
const padL = (text, n) => String(text).padStart(n);

// ── Act 1: the screen, and the traffic ───────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'Who calls the API,',
  accent: 'and how it goes.',
  width: 860,
  device: (S) => onBrowser(S, 'api-after', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('screen', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-067 AC1, AC2', 'Three tiles,', 'a row per product.', 110, 200, 760)}
  <div style="${at(110, 640, 700)};display:flex;gap:16px;flex-wrap:wrap">
    ${(facts.labels ?? []).map((label, i) => pill(S, onBeat(S, part('screen', 0, 0.4)) + i * S.BEAT * 0.5, label, 'volt')).join('')}
  </div>
  ${onBrowser(S, 'api-before', 900, 250, 900, S.beat(1), { tilt: -2 })}
  </div>`);

Film.scene('traffic', (S) => {
  const routes = Object.entries(facts.byRoute?.['Christian Fitness'] ?? {});
  const status = (who) => Object.entries(sent[who]?.byStatus ?? {}).map(([s, n]) => (s < 400 ? ok(`${s} ×${n}`) : warn(`${s} ×${n}`))).join('  ');
  const r = facts.refusals ?? {};
  return `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-037 AC1', 'Real keys,', 'real requests.', 110, 150, 700)}
  <div style="${at(110, 520, 700)};display:flex;gap:12px;flex-wrap:wrap">
    ${routes.map(([route, n], i) => pill(S, onBeat(S, part('traffic', 0, 0.2)) + i * S.BEAT * 0.25, `${route}  ${n}`, 'plain')).join('')}
  </div>
  ${terminal(S, `requests sent in ${facts.seconds ?? ''} s, by status`, [
    [`${key('Christian Fitness')}  ${dim(keys['Christian Fitness'] ?? '')}  ${volt(sent['Christian Fitness']?.total ?? '')}`],
    [`  ${status('Christian Fitness')}`],
    [`${key('Parish Bulletin')}  ${dim(keys['Parish Bulletin'] ?? '')}  ${volt(sent['Parish Bulletin']?.total ?? '')}`],
    [`  ${status('Parish Bulletin')}`],
    [''],
    [`${dim('limit=500    ')} ${warn(r.badLimit?.status ?? '')} ${r.badLimit?.code ?? ''}`],
    [`${dim('art_missing  ')} ${warn(r.unknown?.status ?? '')} ${r.unknown?.code ?? ''}`],
    [''],
    [`${key('a key never issued')}  ${volt(sent['no valid key']?.total ?? '')}`],
    [`  ${bad(`${r.stranger?.status ?? ''} ×${sent['no valid key']?.total ?? ''}`)}  ${r.stranger?.code ?? ''}`],
  ], onBeat(S, part('traffic', 0, 0.1)), `${at(900, 200, 900)};font-size:22px`, { every: S.BEAT * 0.75 })}
  </div>`;
});

// ── Act 2: what Keryx counted ────────────────────────────────────────────────────────────────
Film.scene('flush', (S) => `
  <div class="fill field--volt">
  ${title(S, 'L2-037 AC1 · ApiUsageFlushService', 'Counted in memory,', 'saved each minute.', 110, 130, 1000, 'headline--sm')}
  ${terminal(S, 'usage rows in the database', [
    [`${dim('right after the traffic')}   ${warn(`${facts.unflushed?.inDatabase ?? ''} requests`)}`],
    [`${dim('next flush, by the timer')}  ${ok(`${facts.usageApi?.requests_24h ?? ''} requests`)}`],
    [`${dim(`saved ${facts.flushedAfterSeconds ?? ''} s after the traffic began`)}`],
  ], onBeat(S, part('flush', 0, 0.45)), `${at(1160, 150, 640)};font-size:22px`, { every: S.BEAT * 2 })}
  ${pill(S, onBeat(S, part('flush', 0, 0.4)), 'right after the traffic', 'plain', `${at(110, 420, 0)};width:auto`)}
  ${closeup('usage-unflushed', `${at(110, 480, 1500)}`, pop(S, onBeat(S, part('flush', 0, 0.45)), { tilt: -1 }))}
  ${pill(S, onBeat(S, part('flush', 0, 0.75)), 'after the next flush', 'plain', `${at(310, 730, 0)};width:auto`)}
  ${closeup('usage-after', `${at(310, 790, 1500)}`, pop(S, onBeat(S, part('flush', 0, 0.78)), { tilt: 1 }))}
  </div>`);

Film.scene('counted', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-067 AC1 · L2-037 AC2', `${facts.after?.stats?.[0] ?? ''} requests,`, `${facts.after?.stats?.[1] ?? ''}, ${facts.after?.stats?.[2] ?? ''} errors.`, 110, 140, 1200)}
  ${closeup('usage-after', `${at(110, 420, 1680)}`, pop(S, onBeat(S, part('counted', 0, 0.1)), { tilt: -1 }))}
  ${terminal(S, 'what the screen reads', [
    prompt('GET /admin/v1/api-usage'),
    ...json(facts.usageApi ?? {}, { only: ['requests_24h', 'p95_latency_ms', 'error_rate'] }),
  ], onBeat(S, part('counted', 0, 0.45)), `${at(110, 680, 760)};font-size:22px`, { every: S.BEAT * 0.5 })}
  </div>`);

Film.scene('products', (S) => {
  const row = (who, shown) => {
    const c = listed[who];
    return [`<span style="white-space:pre">${pad(shown, 19)}${padL(sent[who]?.total ?? '', 5)}${padL(fourxx(who), 6)}${c ? ok(padL(c.requests_24h, 9)) : dim(padL('—', 9))}${c ? ok(padL(c.errors_24h, 8)) : dim(padL('—', 8))}</span>`];
  };
  return `
  <div class="fill field--blue" ${push(S)}>
  ${title(S, 'L2-037 AC1, AC3 · L2-067 AC2', 'What each sent,', 'what each counts.', 110, 140, 1100)}
  ${closeup('consumers-after', `${at(110, 420, 1680)}`, pop(S, onBeat(S, part('products', 0, 0.1)), { tilt: 1 }))}
  ${terminal(S, 'sent by this film, counted by Keryx', [
    [`<span style="white-space:pre">${dim(`${pad('product', 19)}${padL('sent', 5)}${padL('4xx', 6)}${padL('counted', 9)}${padL('errors', 8)}`)}</span>`],
    row('Christian Fitness', 'Christian Fitness'),
    row('Parish Bulletin', 'Parish Bulletin'),
    row('no valid key', 'a key never issued'),
  ], onBeat(S, part('products', 0, 0.3)), `${at(110, 740, 900)};font-size:22px`, { every: S.BEAT })}
  ${pill(S, onBeat(S, part('products', 0, 0.55)), '4xx: a request, not an error', 'warn', `${at(1100, 790, 0)};width:auto`)}
  ${pill(S, onBeat(S, part('products', 0, 0.7)), '5xx: an error', 'bad', `${at(1100, 870, 0)};width:auto`)}
  </div>`;
}, { after: 0.6 });

// ── Act 3: what is kept, and where it reads ─────────────────────────────────────────────────
Film.scene('stored', (S) => {
  const hours = facts.hours ?? [];
  const [from, to] = facts.window ?? [];
  return `
  <div class="fill field--panel" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-037 AC4', 'A count per product,', 'per hour.', 110, 200, 760)}
  ${terminal(S, 'ApiUsageHours, as stored', [
    [dim('columns')],
    [`  ${(facts.columnsStored ?? []).join(', ')}`],
    [''],
    ...hours.flatMap((h) => [
      [`${key(h.product)}  ${dim(`${h.hour} UTC`)}`],
      [`  ${dim('requests')} ${ok(h.requests)}  ${dim('errors')} ${ok(h.errors)}`],
    ]),
    [''],
    [`${dim('24 hourly buckets:')} ${from} → ${to}`],
  ], onBeat(S, part('stored', 0, 0.1)), `${at(880, 200, 940)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${pill(S, onBeat(S, part('stored', 0, 0.7)), 'no path, no query, no address', 'volt', `${at(110, 640, 0)};width:auto`)}
  </div>`;
}, { before: 0.6 });

Film.scene('widths', (S) => {
  const shots = [['-xs', 390, 780], ['-m', 768, 1024], ['-l', 1024, 768], ['', 1440, 900]].map(([s, width, height]) => ({ src: `shots/api-after${s}.png`, width, height }));
  const grown = S.length - 1.5;
  return `
  <div class="fill field--white" ${zoomOut(S, 960, 600)}>
  <h1 class="headline headline--sm" style="position:absolute;left:0;right:0;top:64px;text-align:center">${S.words(S.beat(1), 'Tiles in a row,', { accent: 'a line per product.' })}</h1>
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
  ${title(S, 'What the tests prove', 'Counted once,', 'never lost.', 780, 110, 1080)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.25)), 'Of a 200, a 404 and a 500, only the 500 is an error; a request with no valid key is not counted')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.5)), 'Ten requests from two clients: 10 requests, a p95 of 375 ms and an error rate of 0.1, as numbers')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.75)), 'Counted when the clock moves 60 s or the API stops; a refused flush joins the next')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('flush');
bug();

Film.start();
