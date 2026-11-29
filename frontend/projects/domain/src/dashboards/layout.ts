import type { CardSize } from '@kx/api';
import { CARD_SIZES } from './card-catalogue';

/** A size's name in the card menu: "Full width". */
export function cardSizeName(size: CardSize): string {
  return CARD_SIZES.find((each) => each.size === size)?.name ?? size;
}

/** The polite announcement of a new size (L2-104 AC2): "Next event is now large". */
export function sizeAnnouncement(title: string, size: CardSize): string {
  return `${title} is now ${cardSizeName(size).toLowerCase()}`;
}

/** The columns and rows each size spans at 4 columns (L2-104's table). */
const SPANS: Readonly<Record<CardSize, readonly [number, number]>> = {
  small: [1, 1],
  wide: [2, 1],
  tall: [1, 2],
  large: [2, 2],
  full: [4, 1],
};

/**
 * The size a resize corner snaps to (L2-104 AC4): the one whose span at `gridColumns` is nearest
 * the dragged `columns` × `rows` (the sum of the column and row differences), ties going to the
 * earlier of small, wide, tall, large, full.
 */
export function nearestCardSize(columns: number, rows: number, gridColumns: number): CardSize {
  let nearest: CardSize = 'small';
  let best = Number.POSITIVE_INFINITY;
  for (const { size } of CARD_SIZES) {
    const [spanColumns, spanRows] = SPANS[size];
    const distance =
      Math.abs(Math.min(spanColumns, gridColumns) - columns) + Math.abs(spanRows - rows);
    if (distance < best) {
      best = distance;
      nearest = size;
    }
  }
  return nearest;
}

/** A card given another size. */
export interface ResizeChange {
  kind: 'resize';
  cardId: string;
  size: CardSize;
}

/** A card moved to another place in the order, by its index from 0; the others keep theirs. */
export interface MoveChange {
  kind: 'move';
  cardId: string;
  to: number;
}

/** One change to a dashboard's layout (Arrange cards design). */
export type LayoutChange = ResizeChange | MoveChange;

/** The polite announcement of a move (L2-104 AC5): "Next event moved to place 2 of 9". */
export function moveAnnouncement(title: string, place: number, count: number): string {
  return `${title} moved to place ${place} of ${count}`;
}

/** What a layout change needs of a card: its id and its size. */
export interface PlacedCard {
  readonly id: string;
  readonly size: CardSize;
}

/**
 * The cards after one layout change, as a new list; a card no longer there changes nothing. The
 * save queue lays each pending change onto the saved cards in the order made.
 */
export function arrangeCards<T extends PlacedCard>(cards: readonly T[], change: LayoutChange): T[] {
  if (change.kind === 'resize') {
    return cards.map((card) => (card.id === change.cardId ? { ...card, size: change.size } : card));
  }
  const moved = cards.find((card) => card.id === change.cardId);
  if (!moved) return [...cards];
  const others = cards.filter((card) => card !== moved);
  const to = Math.min(Math.max(change.to, 0), others.length);
  return [...others.slice(0, to), moved, ...others.slice(to)];
}
