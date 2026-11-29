/**
 * The ids a card's menu and its state's action are chosen by (Arrange cards design): "Configure…"
 * and "Remove" in the menu, and a removed source's "Configure card", which opens the dialog with no source
 * chosen so staff pick another.
 */
export const CARD_ACTIONS = {
  configure: 'configure',
  configureSource: 'configure-source',
  remove: 'remove',
} as const;
