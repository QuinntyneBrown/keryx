/**
 * The Delete dashboard confirmation's body (L2-101 AC7, AC8): the cards deleted with it, then
 * that the other dashboards stay, naming `nextDefault` when the default is the one deleted.
 */
export function deleteDashboardText(cards: number, nextDefault: string | null): string {
  const lead =
    cards === 0
      ? 'It has no cards.'
      : `Its ${cards} ${cards === 1 ? 'card is' : 'cards are'} deleted with it.`;
  const rest = nextDefault
    ? `Your other dashboards stay as they are, and ${nextDefault} becomes your default.`
    : 'Your other dashboards stay as they are.';
  return `${lead} ${rest}`;
}
