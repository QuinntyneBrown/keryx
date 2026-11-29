import type { ApiHandlers } from './api-handlers';
import { overviewStatus } from './overview';
import { runningDetail } from './runs';

/** "My dashboard", the default every staff member is given on their first visit (L2-100 AC2). */
export const MY_DASHBOARD_ID = 'dsh_k3v9q2m7x4ab';

/** Another of the person's dashboards, created empty. */
export const SUNDAY_CHECKS_ID = 'dsh_p8w2n5r7t1cz';

export type CardSize = 'small' | 'wide' | 'tall' | 'large' | 'full';

/** A card as the dashboard read serves it: no title of its own, so its made title shows. */
export interface FixtureCard {
  id: string;
  type: string;
  title: string | null;
  settings: Record<string, string | number>;
  size: CardSize;
  /** A source feed card's source's name, as the dashboard read gives it. */
  source_name?: string;
}

/** The nine cards of L2-100 AC2 in their order and sizes, as the API creates them. */
export function defaultCards(): FixtureCard[] {
  return [
    {
      id: 'crd_n3xt3v3nt001',
      type: 'latest_event',
      title: null,
      settings: { category: 'any', order: 'next_to_start', region: 'any', status: 'published' },
      size: 'large',
    },
    {
      id: 'crd_n3wart1cl002',
      type: 'metric',
      title: null,
      settings: { metric: 'new_articles', window: '24h' },
      size: 'small',
    },
    {
      id: 'crd_r3v13wcnt003',
      type: 'metric',
      title: null,
      settings: { metric: 'needs_review' },
      size: 'small',
    },
    { id: 'crd_c0ll3ct10n04', type: 'run_status', title: null, settings: {}, size: 'wide' },
    {
      id: 'crd_upc0m1ng7d05',
      type: 'events_list',
      title: null,
      settings: { category: 'any', count: 5, range: '7d', region: 'any', status: 'published' },
      size: 'tall',
    },
    {
      id: 'crd_l1v3f33d0006',
      type: 'live_feed',
      title: null,
      settings: { show: 'all' },
      size: 'tall',
    },
    {
      id: 'crd_fa1l1ngsrc07',
      type: 'source_health',
      title: null,
      settings: { count: 5 },
      size: 'wide',
    },
    {
      id: 'crd_upc0m1ng3008',
      type: 'metric',
      title: null,
      settings: { metric: 'upcoming_events', window: '30d' },
      size: 'small',
    },
    {
      id: 'crd_ap1r3qu3st09',
      type: 'metric',
      title: null,
      settings: { metric: 'api_requests', window: '24h' },
      size: 'small',
    },
  ];
}

/** A dashboard of `count` small "New articles · 24 hours" cards, as many as a dashboard holds. */
export function metricCards(count: number): FixtureCard[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `crd_m3tr1c${String(index).padStart(6, '0')}`,
    type: 'metric',
    title: null,
    settings: { metric: 'new_articles', window: '24h' },
    size: 'small' as const,
  }));
}

/** The titles the nine default cards are made, in order. */
export const DEFAULT_TITLES = [
  'Next event',
  'New articles · 24 hours',
  'Needs review',
  'Collection',
  'Upcoming events · 7 days',
  'Live collection',
  'Failing sources',
  'Upcoming events · 30 days',
  'API requests · 24 hours',
];

/** One dashboard as `GET /admin/v1/dashboards/{id}` serves it. */
export function dashboard(fields: Record<string, unknown> = {}) {
  return {
    id: MY_DASHBOARD_ID,
    name: 'My dashboard',
    is_default: true,
    version: 1,
    cards: defaultCards(),
    ...fields,
  };
}

/** A summary of a dashboard in the list, with its cards' sizes in order. */
export function dashboardSummary(fields: Record<string, unknown> = {}) {
  return {
    id: MY_DASHBOARD_ID,
    name: 'My dashboard',
    is_default: true,
    card_count: 9,
    sizes: defaultCards().map((card) => card.size),
    created_at: '2026-11-28T14:40:00Z',
    ...fields,
  };
}

/** The person's dashboards: "My dashboard" alone, the default, unless others are given. */
export function dashboardList(items: Record<string, unknown>[] = [dashboardSummary()]) {
  const shown = items.find((item) => item['is_default']) ?? items[0];
  return {
    items,
    total: items.length,
    page: 1,
    page_size: 20,
    default_id: shown?.['id'] ?? null,
  };
}

/** The ProblemDetails the API answers for a dashboard that is not the caller's. */
export const DASHBOARD_NOT_FOUND = {
  status: 404,
  json: {
    status: 404,
    title: 'The dashboard was not found.',
    code: 'dashboard_not_found',
    trace_id: 'req_7c1f0e22',
  },
};

/** 28 November 2026, 9:46 AM in Toronto, as the mocks read. */
export const DASHBOARDS_NOW = new Date('2026-11-28T14:46:00Z');

/** A metric card's data, as `GET …/cards/{cardId}/data` serves it. */
export function metricData(
  cardId: string,
  name: string,
  value: number,
  previous: number | null,
  window: string | null,
) {
  return {
    card_id: cardId,
    type: 'metric',
    state: 'ready',
    read_at: DASHBOARDS_NOW.toISOString(),
    metric: { name, value, previous, window },
  };
}

/** The mocks' next event: the Harbourfront prayer walk, tomorrow at 7:00 AM in Toronto. */
export function cardEvent(fields: Record<string, unknown> = {}) {
  return {
    id: 'evt_h4rb0urfr0nt',
    title: 'Harbourfront Prayer Walk: Advent at the Lake',
    starts_at: '2026-11-29T12:00:00Z',
    ends_at: '2026-11-29T13:30:00Z',
    time_zone: 'America/Toronto',
    place: 'Harbourfront Centre, 235 Queens Quay W, Toronto',
    region: 'Toronto',
    category: 'Events',
    organization: 'Harbourfront Prayer Walk',
    source_name: 'Harbourfront Prayer Walk',
    source_url: 'https://harbourfrontprayerwalk.ca/advent',
    first_seen_at: '2026-11-23T17:02:00Z',
    ...fields,
  };
}

/** A latest-event card's data: the event, or none (`null`) and the state `empty`. */
export function eventData(cardId: string, event: Record<string, unknown> | null = cardEvent()) {
  return {
    card_id: cardId,
    type: 'latest_event',
    state: event ? 'ready' : 'empty',
    read_at: DASHBOARDS_NOW.toISOString(),
    event,
  };
}

/**
 * One event of an events-list card. The mocks' five, re-dated to the fixture's Saturday, Nov 28:
 * tomorrow, then Mon to Fri, then next Saturday, which names its date.
 */
export function listEvent(fields: Record<string, unknown> = {}) {
  return {
    id: 'evt_h4rb0urfr0nt',
    title: 'Harbourfront Prayer Walk: Advent at the Lake',
    starts_at: '2026-11-29T12:00:00Z',
    time_zone: 'America/Toronto',
    place: 'Harbourfront Centre, Toronto',
    source_url: 'https://harbourfrontprayerwalk.ca/advent',
    ...fields,
  };
}

/** The default "Upcoming events · 7 days": five events, soonest first. */
export function weekEvents() {
  return [
    listEvent(),
    listEvent({
      id: 'evt_t3mp13f1tb00',
      title: 'Temple Fit Women’s Bootcamp',
      starts_at: '2026-11-30T23:30:00Z',
      place: 'Temple Fit, Markham',
      source_url: 'https://templefit.ca/bootcamp',
    }),
    listEvent({
      id: 'evt_t0rch4thl3t',
      title: 'Torch Athletics Youth Basketball Night',
      starts_at: '2026-12-03T00:00:00Z',
      place: 'Torch Athletics, Brampton',
      source_url: 'https://torchathletics.ca/youth-night',
    }),
    listEvent({
      id: 'evt_k1ngd0mstr0',
      title: 'Kingdom Strong Saturday WOD & Devotional',
      starts_at: '2026-12-04T15:00:00Z',
      place: 'Kingdom Strong CrossFit, Vaughan',
      source_url: 'https://kingdomstrong.ca/wod',
    }),
    listEvent({
      id: 'evt_sh3ph3rd5k0',
      title: 'Shepherd’s 5K Advent Run',
      starts_at: '2026-12-05T13:30:00Z',
      place: 'High Park, Toronto',
      source_url: 'https://shepherds5k.ca/advent',
    }),
  ];
}

/** An events-list card's data: its events (none, and the state `empty`) and its one region's name. */
export function eventsListData(
  cardId: string,
  events: Record<string, unknown>[] = weekEvents(),
  region: string | null = null,
) {
  return {
    card_id: cardId,
    type: 'events_list',
    state: events.length ? 'ready' : 'empty',
    read_at: DASHBOARDS_NOW.toISOString(),
    events,
    region,
  };
}

/**
 * A failing source, its kind, its site (null for a news query) and its worst open issue (null
 * when muted), as a failing-sources card reads it.
 */
export function failingSource(fields: Record<string, unknown> = {}) {
  return {
    source_id: 'src_r3d33m3dr0n',
    source_name: 'Redeemed Run Club Toronto',
    source_kind: 'rss',
    site_url: 'https://redeemedrun.ca/feed',
    issue: {
      id: 'iss_n0tf0und001',
      run_id: 'run_2418',
      severity: 'error',
      kind: 'source_not_found',
      consecutive_runs: 1,
      since: '2026-11-28T11:01:00Z',
    },
    ...fields,
  };
}

/** The mock's two failing sources, worst first: the longest streak of errors leads. */
export function failingSources() {
  return [
    failingSource({
      source_id: 'src_c0v3n4ntcyc',
      source_name: 'Covenant Cycling Collective',
      site_url: 'https://www.covenantcycling.ca/spring',
      issue: {
        id: 'iss_t1m30ut0002',
        run_id: 'run_2418',
        severity: 'error',
        kind: 'source_timeout',
        consecutive_runs: 4,
        since: '2026-11-27T11:00:00Z',
      },
    }),
    failingSource(),
  ];
}

/** A failing-sources card's data: its failing sources (none, and the state `empty`). */
export function sourceHealthData(
  cardId: string,
  sources: Record<string, unknown>[] = failingSources(),
) {
  return {
    card_id: cardId,
    type: 'source_health',
    state: sources.length ? 'ready' : 'empty',
    read_at: DASHBOARDS_NOW.toISOString(),
    sources,
  };
}

/** A collection card's data: Overview's status, the mock's last run by default. */
export function runStatusData(cardId: string, run: Record<string, unknown> = overviewStatus()) {
  return {
    card_id: cardId,
    type: 'run_status',
    state: run['has_runs'] ? 'ready' : 'empty',
    read_at: DASHBOARDS_NOW.toISOString(),
    run,
  };
}

/** One item of a live feed, as `GET …/cards/{cardId}/data` serves it. */
export function feedItem(fields: Record<string, unknown> = {}) {
  return {
    key: '6d1c0a9f2b3e4c51',
    kind: 'article',
    title: 'Grace Barbell Club opens Saturday morning lifting for beginners',
    source_name: 'Grace Barbell Club',
    at: '2026-11-28T11:02:00Z',
    url: 'https://gracebarbell.ca/news/saturday-lifting',
    ...fields,
  };
}

/** The default mock's live feed: the last run's (run_2418, 6:00 AM) five newest items. */
export function lastRunFeed() {
  return [
    feedItem({
      key: '0a1b2c3d4e5f6071',
      title: 'Toronto youth pastors challenge congregations to 100 km in March',
      source_name: 'Google News · “Toronto church fitness”',
      at: '2026-11-28T11:03:20Z',
      url: 'https://news.example.org/toronto-100km',
    }),
    feedItem({
      key: '0a1b2c3d4e5f6072',
      kind: 'event',
      title: 'Shepherd’s 5K Advent Run',
      source_name: 'Shepherd’s 5K',
      at: '2026-11-28T11:03:05Z',
      url: 'https://shepherds5k.ca/advent',
    }),
    feedItem({ key: '0a1b2c3d4e5f6073', at: '2026-11-28T11:02:40Z' }),
    feedItem({
      key: '0a1b2c3d4e5f6074',
      kind: 'event',
      title: 'Torch Athletics Youth Basketball Night',
      source_name: 'Torch Athletics Brampton',
      at: '2026-11-28T11:02:10Z',
      url: 'https://torchathletics.ca/events/youth-basketball',
    }),
    feedItem({
      key: '0a1b2c3d4e5f6075',
      title: 'Faithful Fuel: a dietitian on fasting and training in Advent',
      source_name: 'Faithful Fuel Nutrition',
      at: '2026-11-28T11:01:30Z',
      url: 'https://faithfulfuel.ca/blog/fasting-and-training',
    }),
  ];
}

/** The running mock's live feed: run_2419's five newest items, 9:47 to 9:49 AM. */
export function runningFeed() {
  return [
    feedItem({
      key: '1b2c3d4e5f607181',
      title: 'LifePoint Fitness Ministry adds a Saturday run club in Scarborough',
      source_name: 'LifePoint Fitness Ministry',
      at: '2026-11-28T14:49:10Z',
      url: 'https://lifepointfit.ca/news/saturday-run-club',
    }),
    feedItem({
      key: '1b2c3d4e5f607182',
      kind: 'event',
      title: 'Grace Barbell Club Christmas Charity Deadlift',
      source_name: 'Grace Barbell Club',
      at: '2026-11-28T14:48:40Z',
      url: 'https://gracebarbell.ca/events/charity-deadlift',
    }),
    feedItem({
      key: '1b2c3d4e5f607183',
      title: 'Temple Fit Markham adds prenatal strength classes',
      source_name: 'Temple Fit Markham',
      at: '2026-11-28T14:48:05Z',
      url: 'https://templefit.ca/news/prenatal-strength',
    }),
    feedItem({
      key: '1b2c3d4e5f607184',
      kind: 'event',
      title: 'Harbourfront Prayer Walk: Advent at the Lake',
      source_name: 'Harbourfront Prayer Walk',
      at: '2026-11-28T14:47:30Z',
      url: 'https://harbourfrontprayerwalk.ca/advent',
    }),
    feedItem({
      key: '1b2c3d4e5f607185',
      title: 'Covenant Cycling Collective announces winter trainer nights',
      source_name: 'Covenant Cycling Collective',
      at: '2026-11-28T14:47:02Z',
      url: 'https://covenantcycling.ca/news/winter-trainer-nights',
    }),
  ];
}

/** The last run, which finished at 6:04 AM, and the run in progress since 9:46 AM. */
export const LAST_FEED_RUN = { id: 'run_2418', started_at: '2026-11-28T11:00:00Z', running: false };
export const RUNNING_FEED_RUN = {
  id: 'run_2419',
  started_at: '2026-11-28T14:46:00Z',
  running: true,
};

/** A live feed card's data: its run (none before any run) and its items, newest first. */
export function liveFeedData(
  cardId: string,
  run: Record<string, unknown> | null = LAST_FEED_RUN,
  items: Record<string, unknown>[] = lastRunFeed(),
) {
  return {
    card_id: cardId,
    type: 'live_feed',
    state: items.length ? 'ready' : 'empty',
    read_at: DASHBOARDS_NOW.toISOString(),
    run,
    items,
  };
}

/** "Sunday checks" (pages/dashboards/lists.html): the list cards the default dashboard lacks. */
export function listCards(): FixtureCard[] {
  return [
    {
      id: 'crd_l4t3st4rt001',
      type: 'latest_articles',
      title: null,
      settings: { category: 'any', count: 5, region: 'any', status: 'any' },
      size: 'tall',
    },
    {
      id: 'crd_gr4c3f33d002',
      type: 'source_feed',
      title: null,
      settings: { count: 5, source: 'src_gr4c3b4rb3l1' },
      size: 'tall',
      source_name: 'Grace Barbell Club',
    },
    {
      id: 'crd_r3v13w4rt003',
      type: 'latest_articles',
      title: null,
      settings: { category: 'any', count: 5, region: 'any', status: 'needs_review' },
      size: 'wide',
    },
    {
      id: 'crd_c0v3n4ntf004',
      type: 'source_feed',
      title: null,
      settings: { count: 5, source: 'src_c0v3n4ntcyc' },
      size: 'wide',
      source_name: 'Covenant Cycling Collective',
    },
  ];
}

/** One article of a latest-articles card, listed 44 minutes before the fixture's now. */
export function cardArticle(fields: Record<string, unknown> = {}) {
  return {
    id: 'art_gr4c3b4rb3l1',
    title: 'Grace Barbell Club opens Saturday morning lifting for beginners',
    organization: 'Grace Barbell Club',
    region: 'Toronto',
    status: 'published',
    listed_at: '2026-11-28T14:02:00Z',
    url: 'https://gracebarbell.ca/news/saturday',
    ...fields,
  };
}

/** The mock's five newest articles, one of each status. */
export function latestArticles() {
  return [
    cardArticle({
      id: 'art_p4st0rs100k',
      title: 'Toronto youth pastors challenge congregations to 100 km in March',
      organization: null,
      status: 'needs_review',
      listed_at: '2026-11-28T14:34:00Z',
      url: 'https://news.example.org/100km',
    }),
    cardArticle(),
    cardArticle({
      id: 'art_f41thfu1fu3',
      title: 'Faithful Fuel: a dietitian on fasting and training in Advent',
      organization: 'Faithful Fuel Nutrition',
      region: 'Mississauga',
      listed_at: '2026-11-28T12:46:00Z',
      url: 'https://faithfulfuel.ca/advent',
    }),
    cardArticle({
      id: 'art_c0v3n4ntr1d',
      title: 'Covenant Cycling Collective plans a spring charity ride',
      organization: 'Covenant Cycling Collective',
      region: 'Oakville',
      status: 'hidden',
      listed_at: '2026-11-28T09:46:00Z',
      url: 'https://covenantcycling.ca/spring',
    }),
    cardArticle({
      id: 'art_t3mp13f1tb2',
      title: 'Temple Fit adds a second women’s bootcamp in Markham',
      organization: 'Temple Fit',
      region: 'Markham',
      listed_at: '2026-11-27T13:00:00Z',
      url: 'https://templefit.ca/bootcamp',
    }),
  ];
}

/** A latest-articles card's data: its articles (none, and the state `empty`). */
export function latestArticlesData(
  cardId: string,
  articles: Record<string, unknown>[] = latestArticles(),
) {
  return {
    card_id: cardId,
    type: 'latest_articles',
    state: articles.length ? 'ready' : 'empty',
    read_at: DASHBOARDS_NOW.toISOString(),
    articles,
  };
}

/** The mock's four Grace Barbell Club articles, newest first: 44 minutes to 8 days old. */
export function graceFeed() {
  return [
    {
      id: 'art_gr4c3b4rb3l1',
      title: 'Grace Barbell Club opens Saturday morning lifting for beginners',
      listed_at: '2026-11-28T14:02:00Z',
      url: 'https://gracebarbell.ca/news/saturday',
    },
    {
      id: 'art_gr4c34dv3nt',
      title: 'Our Advent strength and scripture series starts Dec 1',
      listed_at: '2026-11-27T14:46:00Z',
      url: 'https://gracebarbell.ca/news/advent',
    },
    {
      id: 'art_gr4c3f1v3l1',
      title: 'Coach Sam’s five lifts for beginners over forty',
      listed_at: '2026-11-23T14:46:00Z',
      url: 'https://gracebarbell.ca/news/five-lifts',
    },
    {
      id: 'art_gr4c3d34d11',
      title: 'Members raised $4,200 for the food bank deadlift-a-thon',
      listed_at: '2026-11-20T14:46:00Z',
      url: 'https://gracebarbell.ca/news/deadlift-a-thon',
    },
  ];
}

/** A source feed card's data: its source and items; `removed` for a source that was removed. */
export function sourceFeedData(
  cardId: string,
  source: { id: string; name: string | null } = {
    id: 'src_gr4c3b4rb3l1',
    name: 'Grace Barbell Club',
  },
  items: Record<string, unknown>[] = graceFeed(),
  removed = false,
) {
  return {
    card_id: cardId,
    type: 'source_feed',
    state: removed ? 'source_removed' : items.length ? 'ready' : 'empty',
    read_at: DASHBOARDS_NOW.toISOString(),
    source,
    items: removed ? [] : items,
  };
}

/** The data of "Sunday checks"' cards, by card id. */
export function listCardData(): Record<string, unknown> {
  return {
    crd_l4t3st4rt001: latestArticlesData('crd_l4t3st4rt001'),
    crd_gr4c3f33d002: sourceFeedData('crd_gr4c3f33d002'),
    crd_r3v13w4rt003: latestArticlesData('crd_r3v13w4rt003', []),
    crd_c0v3n4ntf004: sourceFeedData(
      'crd_c0v3n4ntf004',
      { id: 'src_c0v3n4ntcyc', name: 'Covenant Cycling Collective' },
      [],
      true,
    ),
  };
}

/**
 * Answers "Sunday checks", the person's second dashboard, holding the list cards, with its cards'
 * data from `data` and its cards from `cards` (by default the mock's).
 */
export function answerListCards(
  api: ApiHandlers,
  data: Record<string, unknown> = listCardData(),
  cards: FixtureCard[] = listCards(),
): void {
  answerDashboards(api);
  api.on('GET', `/admin/v1/dashboards/${SUNDAY_CHECKS_ID}`, () => ({
    json: dashboard({ id: SUNDAY_CHECKS_ID, name: 'Sunday checks', is_default: false, cards }),
  }));
  api.on('GET', CARD_DATA, (request) => {
    const card = cardIdOf(request.url());
    return { json: data[card] ?? defaultCardData()[card] };
  });
}

/** The data of the default dashboard's cards, by card id: the mocks' numbers. */
export function defaultCardData(): Record<string, unknown> {
  return {
    crd_n3xt3v3nt001: eventData('crd_n3xt3v3nt001'),
    crd_n3wart1cl002: metricData('crd_n3wart1cl002', 'new_articles', 59, 47, '24h'),
    crd_r3v13wcnt003: metricData('crd_r3v13wcnt003', 'needs_review', 6, null, null),
    crd_upc0m1ng7d05: eventsListData('crd_upc0m1ng7d05'),
    crd_c0ll3ct10n04: runStatusData('crd_c0ll3ct10n04'),
    crd_fa1l1ngsrc07: sourceHealthData('crd_fa1l1ngsrc07'),
    crd_l1v3f33d0006: liveFeedData('crd_l1v3f33d0006'),
    crd_upc0m1ng3008: metricData('crd_upc0m1ng3008', 'upcoming_events', 23, 19, '30d'),
    crd_ap1r3qu3st09: metricData('crd_ap1r3qu3st09', 'api_requests', 18_240, 19_452, '24h'),
  };
}

/** The path of one card's data, as a pattern capturing the card id. */
export const CARD_DATA = /^\/admin\/v1\/dashboards\/[^/]+\/cards\/([^/]+)\/data$/;

/** The card id a card-data request names. */
export function cardIdOf(url: string): string {
  return CARD_DATA.exec(new URL(url).pathname)?.[1] ?? '';
}

/**
 * Answers the Dashboards reads: the list, "My dashboard" by its id and its cards' data; any
 * other id is not found, as the API answers another person's dashboard. A spec overrides any of
 * them after.
 */
export function answerDashboards(api: ApiHandlers): void {
  api.on('GET', '/admin/v1/dashboards', () => ({ json: dashboardList() }));
  // A live card naming run_2419 in progress hands it to the shell's watcher, which reads it.
  api.on('GET', '/admin/v1/runs/run_2419', () => ({ json: runningDetail() }));
  api.on('GET', /^\/admin\/v1\/dashboards\/[^/]+$/, (request) =>
    new URL(request.url()).pathname.endsWith(`/${MY_DASHBOARD_ID}`)
      ? { json: dashboard(), headers: { etag: '"1"' } }
      : DASHBOARD_NOT_FOUND,
  );
  api.on('GET', CARD_DATA, (request) => {
    const data = defaultCardData()[cardIdOf(request.url())];
    return data
      ? { json: data }
      : { status: 404, json: { status: 404, code: 'card_not_found', trace_id: 'req_0c4d5e6f' } };
  });
}

/** A third dashboard of the person's, made from the default layout. */
export const EVENTS_DESK_ID = 'dsh_e7v3n7sd3sk2';

/**
 * The person's three dashboards, oldest first: "My dashboard" (the default, nine cards), "Events
 * desk" (nine cards) and "Sunday checks" (none), each readable by its id with its cards' data.
 */
export function threeDashboards() {
  return dashboardList([
    dashboardSummary(),
    dashboardSummary({
      id: EVENTS_DESK_ID,
      name: 'Events desk',
      is_default: false,
      created_at: '2026-11-28T14:50:00Z',
    }),
    dashboardSummary({
      id: SUNDAY_CHECKS_ID,
      name: 'Sunday checks',
      is_default: false,
      card_count: 0,
      sizes: [],
      created_at: '2026-11-28T15:10:00Z',
    }),
  ]);
}

/** Answers the reads of the three dashboards of `threeDashboards`. */
export function answerThreeDashboards(api: ApiHandlers): void {
  answerDashboards(api);
  api.on('GET', '/admin/v1/dashboards', () => ({ json: threeDashboards() }));
  api.on('GET', `/admin/v1/dashboards/${EVENTS_DESK_ID}`, () => ({
    json: dashboard({ id: EVENTS_DESK_ID, name: 'Events desk', is_default: false, version: 4 }),
    headers: { etag: '"4"' },
  }));
  api.on('GET', `/admin/v1/dashboards/${SUNDAY_CHECKS_ID}`, () => ({
    json: dashboard({ id: SUNDAY_CHECKS_ID, name: 'Sunday checks', is_default: false, cards: [] }),
    headers: { etag: '"1"' },
  }));
}
