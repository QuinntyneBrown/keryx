import { deleteDashboardText } from '../public-api';

// The Delete dashboard confirmation's body (L2-101 AC7, AC8): the cards deleted with it, and
// the dashboard that becomes the default when the default is deleted.
describe('deleteDashboardText', () => {
  it.each([
    [9, null, 'Its 9 cards are deleted with it. Your other dashboards stay as they are.'],
    [1, null, 'Its 1 card is deleted with it. Your other dashboards stay as they are.'],
    [0, null, 'It has no cards. Your other dashboards stay as they are.'],
    [
      9,
      'Events desk',
      'Its 9 cards are deleted with it. Your other dashboards stay as they are, and Events desk becomes your default.',
    ],
    [
      0,
      'Events desk',
      'It has no cards. Your other dashboards stay as they are, and Events desk becomes your default.',
    ],
  ] as const)('%i cards, next default %j, reads %s', (cards, next, words) => {
    expect(deleteDashboardText(cards, next)).toBe(words);
  });
});
