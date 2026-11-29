import {
  CARD_CATALOGUE,
  cardSettingDefaults,
  cardSettingsToSend,
  cardSettingsValidation,
  shownSettings,
} from '../public-api';

// The card catalogue's form rules (Card catalogue and data design, L2-102 AC1, L2-103 AC6), one
// case per row: the title of 1 to 60 characters once trimmed, or blank, and a source feed's source.
describe('cardSettingsValidation', () => {
  it.each([
    ['events_list', '', {}, {}],
    ['events_list', '   ', {}, {}],
    ['events_list', 'a'.repeat(60), {}, {}],
    ['events_list', ` ${'a'.repeat(60)} `, {}, {}],
    [
      'events_list',
      'a'.repeat(61),
      {},
      { title: 'Enter a title of 1 to 60 characters, or leave it blank.' },
    ],
    ['source_feed', '', {}, { source: 'Choose a source.' }],
    ['source_feed', '', { source: '' }, { source: 'Choose a source.' }],
    ['source_feed', '', { source: 'src_gr4c3b4rb3ll' }, {}],
    [
      'source_feed',
      'b'.repeat(61),
      {},
      {
        title: 'Enter a title of 1 to 60 characters, or leave it blank.',
        source: 'Choose a source.',
      },
    ],
  ] as const)('%s titled %j with %j is %j', (type, title, settings, errors) => {
    expect(cardSettingsValidation(type, { title, settings })).toEqual(errors);
  });
});

describe('the card catalogue', () => {
  it('lists the eight types in the dialog’s order', () => {
    expect(CARD_CATALOGUE.map((entry) => entry.type)).toEqual([
      'latest_event',
      'events_list',
      'metric',
      'latest_articles',
      'run_status',
      'live_feed',
      'source_feed',
      'source_health',
    ]);
  });

  // The defaults of each type, as the API fills them (Card catalogue and data design).
  it.each([
    [
      'latest_event',
      { order: 'next_to_start', region: 'any', category: 'any', status: 'published' },
    ],
    ['events_list', { range: '7d', count: 5, region: 'any', category: 'any', status: 'published' }],
    ['metric', { metric: 'new_articles', window: '24h' }],
    ['latest_articles', { count: 5, status: 'any', region: 'any', category: 'any' }],
    ['run_status', {}],
    ['live_feed', { show: 'all' }],
    ['source_feed', { count: 5 }],
    ['source_health', { count: 5 }],
  ] as const)('%s defaults to %j', (type, defaults) => {
    expect(cardSettingDefaults(type)).toEqual(defaults);
  });

  // A metric counted now takes no window, so none is shown or sent (L2-102 AC4).
  it.each([
    ['new_articles', ['metric', 'window'], { metric: 'new_articles', window: '7d' }],
    ['needs_review', ['metric'], { metric: 'needs_review' }],
    ['failing_sources', ['metric'], { metric: 'failing_sources' }],
  ])('a %s metric shows %j and sends %j', (metric, shown, sent) => {
    const values = { metric, window: '7d' };
    expect(shownSettings('metric', values).map((setting) => setting.name)).toEqual(shown);
    expect(cardSettingsToSend('metric', values)).toEqual(sent);
  });

  it('sends a count as a number and leaves out a source not chosen', () => {
    expect(cardSettingsToSend('source_feed', { source: '', count: '7' })).toEqual({ count: 7 });
    expect(cardSettingsToSend('events_list', { range: '30d', count: '3' })).toEqual({
      range: '30d',
      count: 3,
    });
  });
});
