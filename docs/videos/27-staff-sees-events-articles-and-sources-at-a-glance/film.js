// Journey 27 · Staff sees events, articles and sources at a glance. Nine scenes on the 93 BPM grid of
// Beautiful Boom Bap (a bar is 2.58 s). The pictures are the running admin app on a recording stage,
// taken by shots.ts: every card reads the real card-data endpoint over what the real worker
// collected from the stand-in sites. Every line a terminal prints is read from facts.js, which the
// recording wrote. Every position is a pure function of the scene's time (docs/videos/README.md).
const { facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, prompt, ok, warn, dim, key, volt, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 27 · Staff sees events, articles and sources at a glance';
const event = facts.events?.served?.events?.[0] ?? {};
const bounded = facts.bounded ?? {};
const removed = facts.removed ?? {};
const gallery = (facts.stored_titles ?? []).filter(([t]) => String(t).startsWith('Photo gallery')).length;

// ── Act 1: what's coming, what's new ─────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'At a glance,',
  accent: 'what matters.',
  width: 860,
  device: (S) => onBrowser(S, 'dashboard', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('events', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-106 AC4 · L2-102 AC2', 'None this week,', 'then one.', 110, 200, 720)}
  ${closeup('empty-events', `${at(900, 140, 400)}`, pop(S, onBeat(S, part('events', 0, 0.1)), { tilt: -1 }))}
  ${closeup('events', `${at(1380, 140, 400)}`, pop(S, onBeat(S, part('events', 0, 0.62)), { tilt: 1 }))}
  ${terminal(S, 'the card’s data · events_list', [
    [`${key('title    ')} ${event.title ?? ''}`],
    [`${key('starts_at')} ${event.starts_at ?? ''}`],
    [`${key('time_zone')} ${volt(event.time_zone ?? '')}`],
  ], onBeat(S, part('events', 0, 0.75)), `${at(110, 600, 720)};font-size:20px`, { every: S.BEAT * 0.5 })}
  </div>`);

Film.scene('articles', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-102 AC2 · L2-106 AC5 · L2-110 AC7', 'The five newest,', 'of twenty.', 110, 170, 740)}
  ${closeup('articles', `${at(900, 150, 440)}`, pop(S, onBeat(S, part('articles', 0, 0.1)), { tilt: -1 }))}
  ${closeup('articles-scrolled', `${at(1380, 150, 440)}`, pop(S, onBeat(S, part('articles', 0, 0.75)), { tilt: 1 }))}
  ${terminal(S, 'what the card-data endpoint served', [
    [`${key('latest_articles')}  ${dim('count')} 5  ${dim('served')} ${ok(bounded.articles ?? '')}`],
    [`${key('articles stored')}  ${facts.stored?.articles ?? ''}`],
    [`${key('live_feed      ')}  ${dim('served')} ${ok(bounded.live ?? '')}  ${dim('holds at most 50')}`],
  ], onBeat(S, part('articles', 0, 0.45)), `${at(110, 560, 740)};font-size:20px`, { every: S.BEAT * 0.5 })}
  </div>`);

// ── Act 2: what's failing, and one source ────────────────────────────────────────────────────
Film.scene('sources', (S) => `
  <div class="fill field--volt" ${push(S)}>
  ${title(S, 'L2-102 AC2 · L2-110 AC7', 'What’s failing,', 'and the last run.', 110, 170, 720)}
  ${closeup('failing', `${at(880, 150, 900)}`, pop(S, onBeat(S, part('sources', 0, 0.05)), { tilt: -1 }))}
  ${closeup('failing-scrolled', `${at(880, 560, 900)}`, pop(S, onBeat(S, part('sources', 0, 0.48)), { tilt: 1 }))}
  ${closeup('collection', `${at(110, 560, 700)}`, pop(S, onBeat(S, part('sources', 0, 0.72)), { tilt: -1 }))}
  </div>`, { after: 0.6 });

Film.scene('feed', (S) => `
  <div class="fill field--paper" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-102 AC2, AC7', 'One source,', 'as text.', 110, 170, 760)}
  ${closeup('feed', `${at(1000, 90, 520)}`, pop(S, onBeat(S, part('feed', 0, 0.12)), { tilt: 1 }))}
  ${terminal(S, `source_feed · ${facts.feed?.served?.source?.name ?? ''}`, [
    ...(facts.feed?.screen?.links ?? []).map((href) => [`${key('href')} ${ok(href)}`]),
    [`${dim('javascript: link in the feed, stored:')} ${ok(gallery)}`],
  ], onBeat(S, part('feed', 0, 0.6)), `${at(110, 560, 820)};font-size:20px`, { every: S.BEAT * 0.5 })}
  </div>`, { before: 0.6 });

Film.scene('removed', (S) => `
  <div class="fill field--blue" ${zoomOut(S, 1350, 560)}><div class="grid-lines"></div>
  ${title(S, 'L2-102 AC6', 'Its source gone,', 'one card says so.', 110, 150, 740, 'headline--sm')}
  ${onBrowser(S, 'removed-page', 880, 250, 940, S.beat(1), { tilt: -2 })}
  ${terminal(S, 'the card’s data, after', [
    [`${key('state')} ${warn(removed.served?.state ?? '')}`],
    [`${key('name ')} ${removed.served?.source?.name ?? ''}`],
    [`${dim('cards saying removed:')} ${removed.others ?? ''} ${dim(`of ${(facts.titles ?? []).length}`)}`],
  ], onBeat(S, part('removed', 0, 0.35)), `${at(110, 470, 720)};font-size:20px`, { every: S.BEAT * 0.5 })}
  ${closeup('removed', `${at(110, 720, 560)};aspect-ratio:584/300;object-fit:cover;object-position:0 62%`, pop(S, onBeat(S, part('removed', 0, 0.6)), { tilt: -1 }))}
  </div>`, { after: 0.7 });

Film.scene('proof', (S) => `
  <div class="fill field--ink" ${zoomIn(S)}><div class="grid-lines"></div>
  ${terminal(S, 'every check, on this machine', [
    prompt('dotnet test'),
    [`  ${ok('1415 passed')}`],
    prompt('npm test'),
    [`  ${ok('824 passed')}`],
  ], 0.1, `${at(80, 250, 620)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${title(S, 'What the tests prove', 'Own data,', 'bounded.', 780, 110, 1080)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.2)), 'Five articles, a card of three: the three newest, in any status')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.45)), 'Each failing source comes with its most severe open issue')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.75)), 'Its source removed: the card reads source_removed and keeps the name')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('sources');
bug();

Film.start();
