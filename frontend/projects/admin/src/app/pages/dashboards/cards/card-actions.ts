import type { CardSize } from '@kx/api';

/**
 * The ids a card's menu and its state's action are chosen by (Arrange cards design): "Configure…",
 * the five sizes and "Remove" in the menu, and a removed source's "Configure card", which opens
 * the dialog with no source chosen so staff pick another.
 */
export const CARD_ACTIONS = {
  configure: 'configure',
  configureSource: 'configure-source',
  remove: 'remove',
  moveEarlier: 'move-earlier',
  moveLater: 'move-later',
} as const;

const SIZE = 'size-';

/** The id of a size's choice in the card menu. */
export function sizeAction(size: CardSize): string {
  return `${SIZE}${size}`;
}

/** The size a menu id chooses, or null for another action. */
export function chosenSize(id: string): CardSize | null {
  return id.startsWith(SIZE) ? (id.slice(SIZE.length) as CardSize) : null;
}
