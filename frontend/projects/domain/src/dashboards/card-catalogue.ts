import type { CardSize, CardType } from '@kx/api';

/** One value a setting offers, and its words in the form. */
export interface CardSettingOption {
  readonly value: string;
  readonly label: string;
}

/**
 * One setting of a card type (Card catalogue and data design): its wire name, its label, where its
 * values come from, and its default (`null` for a source, which has none). A `choice` or `count`
 * lists its values here; a `region`, `category` or `source` reads them from the catalogue.
 */
export interface CardSettingDefinition {
  readonly name: string;
  readonly label: string;
  readonly kind: 'choice' | 'count' | 'region' | 'category' | 'source';
  readonly options: readonly CardSettingOption[];
  readonly default: string | number | null;
}

/** One type of the catalogue: its name and line, as the Add card dialog lists them, and its settings. */
export interface CardTypeDefinition {
  readonly type: CardType;
  readonly name: string;
  readonly line: string;
  readonly settings: readonly CardSettingDefinition[];
}

const SPAN_WORDS: Readonly<Record<string, string>> = {
  '24h': '24 hours',
  '7d': '7 days',
  '30d': '30 days',
  '90d': '90 days',
};

const spans = (...values: string[]): CardSettingOption[] =>
  values.map((value) => ({ value, label: SPAN_WORDS[value] }));

/** A count of 3 to 10, 5 by default, named for what it counts. */
const count = (things: string): CardSettingDefinition => ({
  name: 'count',
  label: `Number of ${things}`,
  kind: 'count',
  options: Array.from({ length: 8 }, (_, index) => ({
    value: String(index + 3),
    label: String(index + 3),
  })),
  default: 5,
});

const region: CardSettingDefinition = {
  name: 'region',
  label: 'Region',
  kind: 'region',
  options: [{ value: 'any', label: 'Any region' }],
  default: 'any',
};

const category: CardSettingDefinition = {
  name: 'category',
  label: 'Category',
  kind: 'category',
  options: [{ value: 'any', label: 'Any category' }],
  default: 'any',
};

const publishedOrAny: CardSettingDefinition = {
  name: 'status',
  label: 'Status',
  kind: 'choice',
  options: [
    { value: 'published', label: 'Published' },
    { value: 'any', label: 'Any status' },
  ],
  default: 'published',
};

/** The metrics counted now, which take no window (L2-102 AC4). */
export const METRICS_COUNTED_NOW: ReadonlySet<string> = new Set([
  'needs_review',
  'failing_sources',
]);

/**
 * The card catalogue (L2-102, ADR 0017): the eight types in the order the Add card dialog lists
 * them, each setting in its wire order with its default first. The API holds the same table and
 * refuses anything outside it.
 */
export const CARD_CATALOGUE: readonly CardTypeDefinition[] = [
  {
    type: 'latest_event',
    name: 'Latest event',
    line: 'One event: the next to start, or the newest collected.',
    settings: [
      {
        name: 'order',
        label: 'Order',
        kind: 'choice',
        options: [
          { value: 'next_to_start', label: 'Next to start' },
          { value: 'newest_collected', label: 'Newest collected' },
        ],
        default: 'next_to_start',
      },
      region,
      category,
      publishedOrAny,
    ],
  },
  {
    type: 'events_list',
    name: 'Upcoming events',
    line: 'Events in the next 7, 30 or 90 days, soonest first.',
    settings: [
      {
        name: 'range',
        label: 'Range',
        kind: 'choice',
        options: spans('7d', '30d', '90d'),
        default: '7d',
      },
      count('events'),
      region,
      category,
      publishedOrAny,
    ],
  },
  {
    type: 'metric',
    name: 'Metric',
    line: 'One number for a window, and its change on the window before.',
    settings: [
      {
        name: 'metric',
        label: 'Metric',
        kind: 'choice',
        options: [
          { value: 'new_articles', label: 'New articles' },
          { value: 'articles_published', label: 'Articles published' },
          { value: 'needs_review', label: 'Needs review' },
          { value: 'failing_sources', label: 'Failing sources' },
          { value: 'upcoming_events', label: 'Upcoming events' },
          { value: 'api_requests', label: 'API requests' },
          { value: 'failed_runs', label: 'Failed runs' },
        ],
        default: 'new_articles',
      },
      {
        name: 'window',
        label: 'Window',
        kind: 'choice',
        options: spans('24h', '7d', '30d'),
        default: '24h',
      },
    ],
  },
  {
    type: 'latest_articles',
    name: 'Latest articles',
    line: 'The newest articles, by status, region or category.',
    settings: [
      count('articles'),
      {
        name: 'status',
        label: 'Status',
        kind: 'choice',
        options: [
          { value: 'any', label: 'Any status' },
          { value: 'needs_review', label: 'Needs review' },
          { value: 'published', label: 'Published' },
          { value: 'hidden', label: 'Hidden' },
        ],
        default: 'any',
      },
      region,
      category,
    ],
  },
  {
    type: 'run_status',
    name: 'Collection',
    line: 'The last collection run, or the one running now.',
    settings: [],
  },
  {
    type: 'live_feed',
    name: 'Live collection',
    line: 'Each article and event as a running collection stores it.',
    settings: [
      {
        name: 'show',
        label: 'Show',
        kind: 'choice',
        options: [
          { value: 'all', label: 'Articles and events' },
          { value: 'articles', label: 'Articles' },
          { value: 'events', label: 'Events' },
        ],
        default: 'all',
      },
    ],
  },
  {
    type: 'source_feed',
    name: 'Source feed',
    line: 'One source’s newest items.',
    settings: [
      { name: 'source', label: 'Source', kind: 'source', options: [], default: null },
      count('items'),
    ],
  },
  {
    type: 'source_health',
    name: 'Failing sources',
    line: 'Sources that are failing, with the open issue on each.',
    settings: [count('sources')],
  },
];

/** The catalogue's entry for a type. */
export function cardType(type: CardType): CardTypeDefinition {
  return CARD_CATALOGUE.find((entry) => entry.type === type) ?? CARD_CATALOGUE[0];
}

/** A card's settings by wire name: a count as a number, every other value a string. */
export type CardSettingValues = Readonly<Record<string, string | number>>;

/**
 * The settings a type shows for these values: a metric counted now has no window (L2-102 AC4).
 */
export function shownSettings(
  type: CardType,
  values: CardSettingValues,
): readonly CardSettingDefinition[] {
  return cardType(type).settings.filter(
    (setting) =>
      !(
        type === 'metric' &&
        setting.name === 'window' &&
        METRICS_COUNTED_NOW.has(String(values['metric']))
      ),
  );
}

/** Every setting of a type at its default, or at the value given; a source has none until chosen. */
export function cardSettingDefaults(
  type: CardType,
  given: CardSettingValues = {},
): Record<string, string | number> {
  const values: Record<string, string | number> = {};
  for (const setting of cardType(type).settings) {
    const value = given[setting.name] ?? setting.default;
    if (value !== null && value !== undefined) values[setting.name] = value;
  }
  return values;
}

/** The values the API is sent: those the type shows, a count as a number (ADR 0017). */
export function cardSettingsToSend(
  type: CardType,
  values: CardSettingValues,
): Record<string, string | number> {
  const sent: Record<string, string | number> = {};
  for (const setting of shownSettings(type, values)) {
    const value = values[setting.name];
    if (value === undefined || value === '') continue;
    sent[setting.name] = setting.kind === 'count' ? Number(value) : String(value);
  }
  return sent;
}

/** The fields of the settings form, as staff entered them. */
export interface CardForm {
  readonly title: string;
  readonly settings: CardSettingValues;
}

/** Each wrong field's message, by `title` or a setting's wire name. */
export type CardFormErrors = Readonly<Record<string, string>>;

export const CARD_TITLE_MESSAGE = 'Enter a title of 1 to 60 characters, or leave it blank.';
export const CARD_SOURCE_MESSAGE = 'Choose a source.';
/** A setting the API refused with `card_config_invalid`: its value is no longer in the catalogue. */
export const CARD_CHOICE_GONE_MESSAGE = 'This choice is no longer available. Choose another.';

/** The most cards a dashboard holds (L2-103 AC3). */
export const MAX_DASHBOARD_CARDS = 24;

/** The longest title a card is given (L2-102 AC5). */
export const CARD_TITLE_MAX = 60;

/**
 * The settings form's rules before anything is sent (L2-103 AC6): a title is blank (the made one)
 * or 1 to 60 characters once trimmed, and a source feed names its source. Every other setting is
 * a choice of the catalogue's values, so it cannot be wrong.
 */
export function cardSettingsValidation(type: CardType, form: CardForm): CardFormErrors {
  const errors: Record<string, string> = {};
  if (form.title.trim().length > CARD_TITLE_MAX) errors['title'] = CARD_TITLE_MESSAGE;
  if (type === 'source_feed' && !form.settings['source']) errors['source'] = CARD_SOURCE_MESSAGE;
  return errors;
}

/** A size's name and span, as the size choices read: "Small" and "1 × 1". */
export const CARD_SIZES: readonly {
  readonly size: CardSize;
  readonly name: string;
  readonly span: string;
}[] = [
  { size: 'small', name: 'Small', span: '1 × 1' },
  { size: 'wide', name: 'Wide', span: '2 × 1' },
  { size: 'tall', name: 'Tall', span: '1 × 2' },
  { size: 'large', name: 'Large', span: '2 × 2' },
  { size: 'full', name: 'Full width', span: '4 × 1' },
];
