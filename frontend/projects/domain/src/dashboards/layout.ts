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

/** A card given another size. */
export interface ResizeChange {
  kind: 'resize';
  cardId: string;
  size: CardSize;
}

/** One change to a dashboard's layout (Arrange cards design). */
export type LayoutChange = ResizeChange;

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
  return cards.map((card) => (card.id === change.cardId ? { ...card, size: change.size } : card));
}
