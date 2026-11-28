// Journey 9 · Product reads events and organizations. Ten scenes on the 93 BPM grid of Beautiful
// Boom Bap (a bar is 2.58 s). This journey has no screen of its own: another product calls /v1.
// Every terminal prints what the real API answered on a recording stage, read from facts.js, which
// shots.ts wrote; the admin pictures are the running app, for context. Every position is a pure
// function of the scene's time (docs/videos/README.md).
const { ease, prog, facts } = Film;
const { at, part, onBeat, closeup, pop, fact, terminal, title, pill, flow, prompt, ok, bad, warn, dim, key, volt, json, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 9 · Product reads events and organizations';
const cut = (text, n) => (String(text).length > n ? `${String(text).slice(0, n - 1)}…` : String(text));
const events = facts.eventsBrief?.items ?? [];
const fiveK = facts.fiveK ?? {};
const published = facts.published ?? {};
const filters = facts.filters ?? [];
const orgs = facts.orgsBrief ?? [];
const sources = facts.sources?.body?.data ?? [];
const narrow = facts.narrow ?? { answers: [] };

// ── Act 1: what is coming up ────────────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'Coming up,',
  accent: 'and who.',
  width: 860,
  device: (S) => terminal(S, 'Christian Fitness asks Keryx', [
    prompt(facts.events?.request ?? ''),
    [`  ${ok(facts.events?.status ?? '')}  ${dim(`${events.length} events, next_cursor ${facts.eventsBrief?.next_cursor ?? 'null'}`)}`],
    ...events.flatMap((e) => [[`${key(cut(e.title, 50))}`], [`  ${dim(e.starts_at)}`]]),
  ], S.beat(3), `${at(1000, 330, 820)};font-size:22px`, { every: S.BEAT * 0.5 }),
});

Film.scene('flow', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-028 · L2-029', 'No screen,', 'three lists.', 110, 170, 800)}
  ${closeup('api-endpoints', `${at(1000, 150, 780)}`, pop(S, S.beat(3), { tilt: 1 }))}
  ${flow(S, [
    { label: 'Six sites', small: 'RSS feeds', when: onBeat(S, part('flow', 0, 0.05)) },
    { label: 'Worker', small: `run ${facts.run?.outcome ?? ''}`, when: onBeat(S, part('flow', 0, 0.15)) },
    { label: 'Database', small: `${facts.run?.added ?? 0} added`, when: onBeat(S, part('flow', 0, 0.25)) },
    { label: 'Keryx API', small: '/v1', app: true, when: onBeat(S, part('flow', 0, 0.5)) },
    { label: 'Christian Fitness', small: `key ${facts.key ?? ''}`, when: onBeat(S, part('flow', 0, 0.62)) },
  ], { x: 110, y: 620, w: 1700, h: 180, gap: 60 })}
  <div style="${at(110, 870, 1700)};display:flex;gap:18px">
    ${['/v1/events', '/v1/organizations', '/v1/sources'].map((path, i) => pill(S, onBeat(S, part('flow', 0, 0.85)) + i * S.BEAT * 0.5, path, 'volt')).join('')}
  </div>
  </div>`);

Film.scene('events', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-028 AC1, AC4', 'Upcoming,', 'soonest first.', 110, 150, 780, 'headline--sm')}
  ${terminal(S, facts.events?.request ?? '', [
    [`${ok(facts.events?.status ?? '')}  ${dim('in order of starts_at')}`],
    ...events.flatMap((e) => [[`${volt(e.starts_at)}`], [`  ${cut(e.title, 46)}`]]),
  ], onBeat(S, part('events', 0, 0.08)), `${at(110, 470, 780)};font-size:22px`, { every: S.BEAT * 0.75 })}
  ${terminal(S, 'one of them, as served', json(fiveK, { max: 15, width: 40 }), onBeat(S, part('events', 0, 0.6)), `${at(960, 150, 880)};font-size:22px`, { every: S.BEAT * 0.25 })}
  </div>`);

// The panel's top half: its id, the title, the summary and where it came from (a 400 × 900 CSS picture).
const PANEL = 'aspect-ratio:400/430;object-fit:cover;object-view-box:inset(0 0 52.2% 0)';
Film.scene('published', (S) => `
  <div class="fill field--white">
  ${title(S, 'L2-028 AC4 · L2-018 AC3', 'Toronto time,', 'served in UTC.', 110, 130, 1500)}
  ${terminal(S, `what ${published.feed ?? ''} publishes`, [
    [dim('<item>')],
    [`  ${dim('<title>')}${cut(published.title ?? '', 30)}`],
    [`  ${key('<ev:startdate>')}${volt(published.startdate ?? '')}`],
    [`  ${key('<ev:enddate>')}${published.enddate ?? ''}`],
    [`  ${key('<ev:location>')}${published.location ?? ''}`],
    [dim('</item>')],
  ], onBeat(S, part('published', 0, 0.05)), `${at(80, 470, 740)};font-size:20px`, { every: S.BEAT * 0.5 })}
  ${terminal(S, 'what the API serves', [
    ...json(fiveK, { only: ['starts_at', 'ends_at', 'time_zone', 'place_name', 'article_id'] }),
  ], onBeat(S, part('published', 0, 0.55)), `${at(850, 470, 640)};font-size:20px`, { every: S.BEAT * 0.25 })}
  ${closeup('article-5k-panel', `${at(1530, 440, 320)};${PANEL}`, pop(S, onBeat(S, part('published', 0, 0.95)), { tilt: 2 }))}
  </div>`);

// ── Act 2: what a product narrows it to ──────────────────────────────────────────────────────
Film.scene('filters', (S) => {
  const [range, region, org] = filters;
  const [path, query] = (range?.request ?? '').split('?');
  const titles = (answer) => (answer?.titles ?? []).map((t) => [`  ${ok(answer.status)} ${cut(t, 48)}`]);
  const past = facts.pastRead ?? {};
  return `
  <div class="fill field--panel" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-028 AC1, AC2, AC3, AC5', 'Narrowed,', 'never past.', 110, 140, 780)}
  ${terminal(S, 'three filters', [
    [key(path ?? '')],
    [`  ${key(`?${query ?? ''}`)}`],
    ...titles(range),
    [key((region?.request ?? '').replace(/^GET /, ''))],
    ...titles(region),
    [key((org?.request ?? '').replace(/^GET /, ''))],
    ...titles(org),
  ], onBeat(S, part('filters', 0, 0.1)), `${at(960, 140, 880)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${terminal(S, 'held three days ago', [
    [`${dim('stored ')} ${cut(past.title ?? '', 44)}`],
    [`${key('/v1/events')}  ${facts.pastListed ? bad('listed') : warn('not listed')}`],
    [`${key(cut((past.request ?? '').replace(/^GET /, ''), 34))}  ${ok(past.status ?? '')}`],
    [`  ${dim('starts_at ')} ${past.starts_at ?? ''}`],
    [`  ${dim('article_id')} ${past.article_id ?? ''}`],
  ], onBeat(S, part('filters', 0, 0.66)), `${at(110, 600, 800)};font-size:22px`, { every: S.BEAT * 0.5 })}
  </div>`;
}, { after: 0.6 });

Film.scene('organizations', (S) => {
  const pad = (text, n) => String(text).padEnd(n);
  const kinds = [['club', 0.42], ['gym', 0.48], ['church', 0.55], ['other', 0.85]];
  return `
  <div class="fill field--blue" ${push(S)}>
  ${title(S, 'L2-029 AC1, AC2 · L2-017', 'A kind,', 'from the name.', 110, 150, 780)}
  ${terminal(S, facts.organizations?.request ?? '', [
    [`${ok(facts.organizations?.status ?? '')}  ${dim(`${orgs.length} organizations, by name`)}`],
    ...orgs.map((o) => [`${pad(cut(o.name, 30), 31)}${volt(pad(o.kind, 7))}${dim(o.region)}`]),
    [''],
    [dim((facts.orgFields ?? []).join(' · '))],
    [`${key((facts.kindFilter?.request ?? '').replace(/^GET \/v1\/organizations/, ''))}  ${ok(facts.kindFilter?.status ?? '')}  ${(facts.kindFilter?.body?.data ?? []).map((o) => o.name).join(', ')}`],
  ], onBeat(S, part('organizations', 0, 0.05)), `${at(900, 170, 940)};font-size:22px`, { every: S.BEAT * 0.5 })}
  <div style="${at(110, 560, 760)};display:flex;gap:16px;flex-wrap:wrap">
    ${kinds.map(([kind, f]) => pill(S, onBeat(S, part('organizations', 0, f)), kind, kind === 'other' ? 'plain' : 'volt')).join('')}
  </div>
  <p class="kicker" style="${at(110, 680, 760)};line-height:1.6" ${S.rise(onBeat(S, part('organizations', 0, 0.7)))}>church · ministry · gym · club · network · business: the first the name holds</p>
  </div>`;
}, { before: 0.6 });

Film.scene('sources', (S) => `
  <div class="fill field--volt">
  ${title(S, 'L2-029 AC4', 'Four fields,', 'nothing more.', 110, 140, 800)}
  ${closeup('sources-table', `${at(80, 540, 980)}`, pop(S, onBeat(S, part('sources', 0, 0.55)), { tilt: -1 }))}
  ${terminal(S, facts.sources?.request ?? '', [
    [`${ok(facts.sources?.status ?? '')}  ${dim(`${sources.length} sources`)}`],
    ...json(sources[0] ?? {}),
    [dim(`+ ${Math.max(0, sources.length - 1)} more: ${(facts.sourceFields ?? []).join(', ')}`)],
    [`${dim('health, address, query words:')} ${facts.sourcesText && !facts.sourcesText.hasHealth && !facts.sourcesText.hasFeedAddress && !facts.sourcesText.hasQueryText ? ok('absent') : bad('present')}`],
  ], onBeat(S, part('sources', 0, 0.05)), `${at(1110, 150, 760)};font-size:22px`, { every: S.BEAT * 0.4 })}
  </div>`);

Film.scene('scope', (S) => `
  <div class="fill field--paper" ${zoomOut(S, 1400, 560)}><div class="grid-lines"></div>
  ${title(S, 'L2-034 AC1', 'The wrong key,', 'told why.', 110, 170, 760)}
  ${terminal(S, `key ${narrow.key ?? ''}  scopes: ${(narrow.scopes ?? []).join(', ')}`, narrow.answers.flatMap((a) => [
    [`${key(a.request.replace(/^GET /, ''))}  ${a.status === 200 ? ok(a.status) : bad(a.status)}`],
    ...(a.code ? [[`  ${warn(a.code)}  ${dim('needs')} ${a.required_scope}`]] : []),
  ]), onBeat(S, part('scope', 0, 0.1)), `${at(900, 230, 900)};font-size:22px`, { every: S.BEAT * 0.5 })}
  </div>`, { after: 0.7 });

// ── Act 3: proof ─────────────────────────────────────────────────────────────────────────────
Film.scene('proof', (S) => `
  <div class="fill field--ink" ${zoomIn(S)}><div class="grid-lines"></div>
  ${terminal(S, 'every check, on this machine', [
    prompt('dotnet test'),
    [`  ${ok('1031 passed')}`],
    prompt('npm test'),
    [`  ${ok('617 passed')}`],
  ], 0.1, `${at(80, 250, 620)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${title(S, 'What the tests prove', 'Upcoming only,', 'four fields.', 780, 110, 1080)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.3)), 'Only upcoming, served events, soonest first, each once')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.55)), 'A source is its name, kind, organization and region only')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.8)), 'Without its scope, events and organizations answer 403')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('filters');
bug();

Film.start();
