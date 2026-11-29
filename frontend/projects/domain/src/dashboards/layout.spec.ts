import type { CardSize } from '@kx/api';
import {
  arrangeCards,
  cardSizeName,
  moveAnnouncement,
  nearestCardSize,
  sizeAnnouncement,
} from '../public-api';

const CARDS = [
  { id: 'a', size: 'large' as CardSize },
  { id: 'b', size: 'small' as CardSize },
  { id: 'c', size: 'wide' as CardSize },
];

// The five sizes in the menu's order, with their names (L2-104 AC2).
describe('card sizes', () => {
  it.each([
    ['small', 'Small'],
    ['wide', 'Wide'],
    ['tall', 'Tall'],
    ['large', 'Large'],
    ['full', 'Full width'],
  ] as const)('names %s "%s"', (size, name) => {
    expect(cardSizeName(size)).toBe(name);
  });

  it.each([
    ['small', 'Next event is now small'],
    ['full', 'Next event is now full width'],
  ] as const)('announces %s as "%s"', (size, words) => {
    expect(sizeAnnouncement('Next event', size)).toBe(words);
  });
});

// A move's announcement names the card's new place (L2-104 AC5).
// The resize corner snaps to the nearest size (L2-104 AC4): one case per row, as columns and rows
// dragged at a grid's columns, ties going to the earlier size.
describe('nearestCardSize', () => {
  it.each([
    [1, 1, 4, 'small'],
    [2, 1, 4, 'wide'],
    [1, 2, 4, 'tall'],
    [2, 2, 4, 'large'],
    [4, 1, 4, 'full'],
    [3, 1, 4, 'wide'],
    [4, 2, 4, 'full'],
    [3, 2, 4, 'large'],
    [2, 1, 2, 'wide'],
    [1, 1, 1, 'small'],
    [1, 2, 1, 'tall'],
  ] as const)('snaps %i × %i at %i columns to %s', (columns, rows, gridColumns, expected) => {
    expect(nearestCardSize(columns, rows, gridColumns)).toBe(expected);
  });
});

describe('moveAnnouncement', () => {
  it('reads "Next event moved to place 2 of 9"', () => {
    expect(moveAnnouncement('Next event', 2, 9)).toBe('Next event moved to place 2 of 9');
  });
});

// A layout change laid onto the cards (Arrange cards design), one case per row.
describe('arrangeCards', () => {
  it.each([
    [
      'resizes one card, the others as they were',
      { kind: 'resize', cardId: 'b', size: 'tall' },
      [
        ['a', 'large'],
        ['b', 'tall'],
        ['c', 'wide'],
      ],
    ],
    [
      'changes nothing for a card no longer there',
      { kind: 'resize', cardId: 'z', size: 'tall' },
      [
        ['a', 'large'],
        ['b', 'small'],
        ['c', 'wide'],
      ],
    ],
    [
      'moves a card to the start',
      { kind: 'move', cardId: 'c', to: 0 },
      [
        ['c', 'wide'],
        ['a', 'large'],
        ['b', 'small'],
      ],
    ],
    [
      'moves a card to the end',
      { kind: 'move', cardId: 'a', to: 2 },
      [
        ['b', 'small'],
        ['c', 'wide'],
        ['a', 'large'],
      ],
    ],
    [
      'moves a card one place on',
      { kind: 'move', cardId: 'a', to: 1 },
      [
        ['b', 'small'],
        ['a', 'large'],
        ['c', 'wide'],
      ],
    ],
    [
      'keeps a card moved to its own place',
      { kind: 'move', cardId: 'b', to: 1 },
      [
        ['a', 'large'],
        ['b', 'small'],
        ['c', 'wide'],
      ],
    ],
    [
      'keeps a move past the end at the end',
      { kind: 'move', cardId: 'a', to: 9 },
      [
        ['b', 'small'],
        ['c', 'wide'],
        ['a', 'large'],
      ],
    ],
    [
      'moves nothing for a card no longer there',
      { kind: 'move', cardId: 'z', to: 0 },
      [
        ['a', 'large'],
        ['b', 'small'],
        ['c', 'wide'],
      ],
    ],
  ] as const)('%s', (_, change, expected) => {
    expect(arrangeCards(CARDS, change).map((card) => [card.id, card.size])).toEqual(expected);
  });

  it('leaves the cards it was given as they were', () => {
    arrangeCards(CARDS, { kind: 'resize', cardId: 'a', size: 'small' });
    expect(CARDS[0].size).toBe('large');
  });
});
