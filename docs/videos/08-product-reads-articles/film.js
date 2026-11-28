// Journey 8 · Product reads articles. Ten scenes on the 93 BPM grid of Beautiful Boom Bap (a bar is 2.58 s).
// The "user" is another product, Christian Fitness, so most pictures are terminals: every request,
// status, header and body they print is what the real API answered on a recording stage, read by
// shots.ts into facts.js. The admin screens are context. No key is printed: only its first twelve
// characters. Every position is a pure function of the scene's time (docs/videos/README.md).
const { facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, flow, prompt, ok, bad, warn, dim, key, volt, json, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 8 · Product reads articles';
const AUTH = `Authorization: Bearer ${facts.key ?? ''}`;
const cut = (text, n) => (text && text.length > n ? `${text.slice(0, n - 1)}…` : text ?? '');
const first = facts.firstPage ?? { body: { data: [] }, headers: {} };
const filters = facts.filters ?? { results: {} };
const article = facts.article ?? { body: {} };
const urls = facts.urls ?? [];
const onSource = urls.filter((u) => u.sourceHosts.includes(u.host)).length;
const cache = facts.cache ?? {};
const T = '22px';

// ── Act 1: what a product is served ──────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'Articles, served',
  accent: 'with a key.',
  width: 820,
  device: (S) => terminal(S, 'christian fitness → keryx', [
    prompt(first.request?.replace('GET ', 'GET ') ?? ''),
    [dim(AUTH)],
    [ok(`${first.status} OK`)],
    ...first.body.data.map((a) => [`  ${cut(a.title, 52)}`]),
    [`  ${dim('next_cursor')} ${first.body.next_cursor ?? 'null'}`],
  ], S.beat(3), `${at(1000, 330, 820)};font-size:${T}`, { every: S.BEAT * 0.5 }),
});

Film.scene('flow', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-026 · L2-025 AC2', 'Collected once,', 'read by a product.', 110, 130, 1600, 'headline--sm')}
  ${flow(S, [
    { label: 'Sources', small: `${facts.run?.sources_ok ?? ''} sites`, when: S.beat(3) },
    { label: 'Worker', small: `1 run · ${facts.run?.added ?? ''} added`, when: onBeat(S, part('flow', 0, 0.12)) },
    { label: 'Database', small: `${facts.counts?.published ?? ''} published`, when: onBeat(S, part('flow', 0, 0.25)) },
    { label: 'API', small: '/v1/articles', when: onBeat(S, part('flow', 0, 0.45)) },
    { label: 'Christian Fitness', small: 'its own key', app: true, when: onBeat(S, part('flow', 0, 0.55)) },
  ], { x: 110, y: 400, w: 1700, h: 180 })}
  ${closeup('api-endpoints', `${at(110, 660, 960)}`, pop(S, onBeat(S, part('flow', 0, 0.62)), { tilt: -1 }))}
  ${terminal(S, 'the document the API serves', [
    [`${key(facts.openapi?.request ?? '')}  ${ok(facts.openapi?.status ?? '')}`],
    ...(facts.openapi?.articles ?? []).map((p) => [`  ${dim('path')} ${p}`]),
    [`  ${dim('limit')} ${(() => { const l = (facts.openapi?.list?.parameters ?? []).find((p) => p.name === 'limit') ?? {}; return `${l.minimum} to ${l.maximum}, default ${l.default}`; })()}`],
  ], onBeat(S, part('flow', 0, 0.8)), `${at(1140, 660, 680)};font-size:${T}`, { every: S.BEAT * 0.5 })}
  </div>`);

Film.scene('pages', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-026 AC1, AC6', 'Three at a time,', 'newest first.', 110, 150, 760)}
  ${terminal(S, first.request ?? '', [
    [dim(AUTH)],
    [`${ok(`${first.status} OK`)}  ${dim('ETag, Cache-Control, RateLimit-*')}`],
    ...first.body.data.flatMap((a) => [
      [`${key(a.id)}  ${dim(cut(a.published_at, 25))}`],
      [`  ${cut(a.title, 58)}`],
    ]),
    [`${dim('next_cursor')} ${volt(first.body.next_cursor ?? 'null')}`],
  ], onBeat(S, part('pages', 0, 0.05)), `${at(960, 130, 880)};font-size:${T}`, { every: S.BEAT * 0.5 })}
  ${terminal(S, 'following next_cursor', [
    ...(facts.pages ?? []).map((p, i) => [`${dim(`page ${i + 1}`)}  ${ok(p.status)}  ${p.count} articles  ${p.next_cursor ? dim(cut(p.next_cursor, 12)) : volt('null')}`]),
    [`${dim('in all')}  ${facts.paging?.total} articles, ${facts.paging?.distinct} different`],
  ], onBeat(S, part('pages', 0, 0.35)), `${at(110, 560, 760)};font-size:${T}`, { every: S.BEAT * 0.5 })}
  </div>`);

// ── Act 2: narrowing, and one article ────────────────────────────────────────────────────────
Film.scene('filters', (S) => {
  const r = filters.results;
  const rows = [
    ['region', `region=${filters.region}`, 0.18],
    ['category', `category=${filters.category}`, 0.38],
    ['org', `org=${filters.org?.id}`, 0.6],
    ['since', `since=${filters.since}`, 0.7],
    ['together', `region=${filters.region}&category=${filters.category}`, 0.82],
  ];
  return `
  <div class="fill field--volt">
  ${title(S, 'L2-026 AC3', 'Narrow it by place,', 'kind, who, when.', 110, 150, 800)}
  ${rows.map(([name, query, f], i) => `<div style="${at(960, 150 + i * 150, 880)}" ${S.rise(onBeat(S, part('filters', 0, f)), { y: 30 })}>${terminal(S, `GET /v1/articles?${cut(query, 52)}`, [
    [`${ok(r[name]?.status ?? '')}  ${r[name]?.count} articles${name === 'org' ? `  ${dim(filters.org?.name ?? '')}` : ''}`],
  ], 0, `position:relative;font-size:${T}`)}</div>`).join('')}
  ${terminal(S, 'both filters: every article matches both', [
    ...(r.together?.articles ?? []).flatMap((a) => [[cut(a.title, 52)], [`  ${dim(`${a.region} · ${a.category}`)}`]]),
  ], onBeat(S, part('filters', 0, 0.9)), `${at(110, 560, 760)};font-size:${T}`, { every: S.BEAT * 0.5 })}
  </div>`;
});

Film.scene('article', (S) => `
  <div class="fill field--blue" ${push(S)}>
  ${title(S, 'L2-027 AC1, AC3', 'One article,', 'every source.', 110, 150, 760)}
  ${terminal(S, `${article.request ?? ''}  ${article.status ?? ''}`, json(article.body, { max: 22, width: 52, only: ['id', 'title', 'category', 'region', 'published_at', 'url', 'tags', 'collected_at', 'event_id', 'sources'] }),
    onBeat(S, part('article', 0, 0.02)), `${at(960, 110, 880)};font-size:${T}`, { every: S.BEAT * 0.25 })}
  ${pill(S, onBeat(S, part('article', 0, 0.55)), `${(article.body.sources ?? []).length} sources · 1 record`, 'volt', `${at(110, 560, 0)};width:auto`)}
  ${terminal(S, 'every article served', [
    [`${dim('list fields   ')} ${(facts.articleFields?.list ?? []).length}`],
    [`${dim('detail adds   ')} ${(facts.articleFields?.detail ?? []).filter((k) => !(facts.articleFields?.list ?? []).includes(k)).join(', ')}`],
    [`${dim('url on the source’s own site')} ${ok(`${onSource} of ${urls.length}`)}`],
  ], onBeat(S, part('article', 0, 0.78)), `${at(110, 680, 780)};font-size:${T}`, { every: S.BEAT * 0.5 })}
  </div>`, { after: 0.6 });

// ── Act 3: the contract around every answer ──────────────────────────────────────────────────
Film.scene('cache', (S) => {
  const row = (c, label) => [
    [`${key(cut(c.request, 46))}  ${dim(label)}`],
    [`  ${dim('If-None-Match')} ${cut(c.again?.ifNoneMatch, 22)}`],
    [`  ${c.again?.status === 304 ? ok(`${c.again.status} Not Modified`) : bad(`${c.again?.status} again`)}  ${dim(`${c.again?.bodyBytes} bytes`)}${c.again?.status === 304 ? '' : `  ${warn('new ETag')}`}`],
  ];
  const reads = facts.cursorReads ?? {};
  const z = facts.compression ?? {};
  const wire = (accept, w) => [`  ${(accept ?? '(none)').padEnd(10)} ${ok(w?.status ?? '')}  ${volt((w?.contentEncoding ?? 'none').padEnd(6))} ${w?.bytes} bytes`];
  const h = first.headers ?? {};
  return `
  <div class="fill field--paper" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-032 AC1, AC2 · L2-038 AC5 · L2-086 AC5', 'A tag to ask again,', 'a minute to keep.', 110, 130, 800, 'headline--sm')}
  ${terminal(S, `${first.request}  ${first.status}`, [
    [`${dim('etag')}  ${cut(h.etag, 40)}`],
    [`${dim('cache-control')}  ${h['cache-control'] ?? ''}`],
    [`${dim('ratelimit-limit')}  ${h['ratelimit-limit'] ?? ''}`],
    [`${dim('ratelimit-remaining')}  ${h['ratelimit-remaining'] ?? ''}`],
    [`${dim('ratelimit-reset')}  ${h['ratelimit-reset'] ?? ''}`],
  ], onBeat(S, part('cache', 0, 0.06)), `${at(110, 560, 780)};font-size:${T}`, { every: S.BEAT * 0.5 })}
  ${terminal(S, 'the same request, with the tag', [
    ...row(cache.article ?? {}, 'one article'),
    [''],
    ...row(cache.lastPage ?? {}, 'no next_cursor'),
    [''],
    ...row(cache.pagedList ?? {}, `next_cursor ${cut(cache.pagedList?.nextCursor, 10)}`),
    [`  ${dim('read twice: cursor')} ${reads.sameCursor ? 'same' : 'new text'}${dim(', ETag')} ${reads.sameEtag ? ok('same') : bad('new')}`],
  ], onBeat(S, part('cache', 0, 0.42)), `${at(960, 130, 880)};font-size:${T}`, { every: S.BEAT * 0.5 })}
  ${terminal(S, `${z.request ?? ''}  · compressed when asked`, [
    [dim('Accept-Encoding → content-encoding, bytes sent')],
    wire(null, z.plain),
    wire(z.brotli?.acceptEncoding, z.brotli),
    wire(z.gzip?.acceptEncoding, z.gzip),
    [`${dim('vary')}  ${z.brotli?.vary ?? ''}`],
  ], onBeat(S, part('cache', 0, 0.66)), `${at(960, 700, 880)};font-size:${T}`, { every: S.BEAT * 0.5 })}
  </div>`;
}, { before: 0.6 });

Film.scene('refused', (S) => {
  const blocks = [[facts.noKey, 'no key', 0.42], [facts.badLimit, '', 0.6], [facts.badCursor, '', 0.74], [facts.noScope, `key ${facts.eventsKey?.key ?? ''} events:read`, 0.86]];
  const body = facts.noKey?.body ?? {};
  return `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-031 AC1 · L2-033 AC1 · L2-034', 'Refused,', 'with a code.', 110, 130, 800)}
  ${blocks.map(([b, note, f], i) => `<div style="${at(960, 120 + i * 205, 880)}" ${S.rise(onBeat(S, part('refused', 0, f)), { y: 30 })}>${terminal(S, `${cut(b?.request, 50)}${note ? `  · ${note}` : ''}`, [
    [`${bad(b?.status ?? '')}  ${volt(b?.body?.code ?? '')}`],
    [dim(cut(b?.body?.errors ? Object.values(b.body.errors)[0][0] : b?.body?.title, 58))],
  ], 0, `position:relative;font-size:${T}`)}</div>`).join('')}
  ${terminal(S, `${facts.noKey?.request ?? ''}  · no key`, [
    [`${dim('content-type')} ${cut(facts.noKey?.headers?.['content-type'], 40)}`],
    [`${dim('www-authenticate')} ${facts.noKey?.headers?.['www-authenticate'] ?? ''}`],
    ...json(body, { only: ['type', 'title', 'status', 'code', 'trace_id'], width: 40 }),
  ], onBeat(S, part('refused', 0, 0.45)) + S.BEAT, `${at(110, 500, 780)};font-size:${T}`, { every: S.BEAT * 0.25 })}
  </div>`;
});

Film.scene('served', (S) => {
  const n = facts.notServed?.answers ?? [];
  return `
  <div class="fill field--white" ${zoomOut(S, 1340, 560)}>
  ${title(S, 'L2-026 AC5 · L2-027 AC2', 'Published is', 'what is served.', 110, 130, 720, 'headline--sm')}
  ${onBrowser(S, 'articles-published', 880, 190, 940, S.beat(1), { tilt: -1 })}
  ${closeup('tabs', `${at(110, 400, 740)}`, pop(S, onBeat(S, part('served', 0, 0.15)), { tilt: -1 }))}
  ${terminal(S, 'the same 404, whatever the reason', [
    ...n.map((a) => [`${key(cut(a.status, 12).padEnd(12))} ${bad(a.answer)} ${volt(a.code)}`]),
    [`${key('unknown id'.padEnd(12))} ${bad(facts.unknown?.status ?? '')} ${volt(facts.unknown?.body?.code ?? '')}`],
    [`${dim('bodies, but for the trace')}  ${facts.notServed?.sameBody ? ok('identical') : bad('differ')}`],
  ], onBeat(S, part('served', 0, 0.5)), `${at(110, 580, 720)};font-size:${T}`, { every: S.BEAT * 0.5 })}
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
  ${title(S, 'What the tests prove', 'Every page,', 'every refusal.', 780, 110, 1000)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.3)), '25 articles, 10 a page: each once, newest first; the last next_cursor is null')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.55)), 'Held, hidden, unknown or malformed id: the same 404 article_not_found')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.8)), 'No key, another scheme, an unknown or revoked key: 401 invalid_api_key')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('filters');
bug();

Film.start();
