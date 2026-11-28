import { emptyArticlesList, emptyEventsList, formatListStart } from '../public-api';

const ZONE = 'America/Toronto';
const NOW = new Date('2026-11-28T14:46:00Z'); // Saturday 9:46 AM in Toronto

// An events-list item's start in the event's own zone, as the mock reads it (decision 22).
describe('formatListStart', () => {
  it.each([
    ['2026-11-28T23:00:00Z', ZONE, 'Today · 6:00 PM'],
    ['2026-11-29T12:00:00Z', ZONE, 'Tomorrow · 7:00 AM'],
    // Two to six days ahead: the weekday alone.
    ['2026-11-30T23:30:00Z', ZONE, 'Mon · 6:30 PM'],
    ['2026-12-04T15:00:00Z', ZONE, 'Fri · 10:00 AM'],
    // A week ahead is the same weekday again: it names its date.
    ['2026-12-05T13:30:00Z', ZONE, 'Sat, Dec 5 · 8:30 AM'],
    ['2027-01-09T15:00:00Z', ZONE, 'Sat, Jan 9, 2027 · 10:00 AM'],
    // In another zone, read in that zone: 6:00 PM in London is 1:00 PM in Toronto.
    ['2026-11-29T18:00:00Z', 'Europe/London', 'Tomorrow · 6:00 PM'],
  ] as const)('%s in %s reads %s', (startsAt, zone, words) => {
    expect(formatListStart(startsAt, zone, NOW)).toBe(words);
  });
});

// What an events-list card with nothing to show says (L2-106 AC4, decision 22).
describe('emptyEventsList', () => {
  it.each([
    ['7d', 'Toronto', 'No upcoming events in Toronto in the next 7 days'],
    ['30d', null, 'No upcoming events in the next 30 days'],
    [
      '90d',
      'Greater Toronto Area',
      'No upcoming events in Greater Toronto Area in the next 90 days',
    ],
  ] as const)('%s in %s reads %s', (range, region, title) => {
    expect(emptyEventsList(range, region)).toEqual({
      title,
      text: 'Events show here as Keryx collects them from its sources.',
    });
  });
});

// What a latest-articles card with nothing to show says, by its status (decision 22).
describe('emptyArticlesList', () => {
  it.each([
    ['any', 'No articles yet'],
    ['needs_review', 'No articles need review'],
    ['published', 'No published articles yet'],
    ['hidden', 'No hidden articles'],
  ] as const)('%s reads %s', (status, title) => {
    expect(emptyArticlesList(status)).toEqual({
      title,
      text: 'Articles show here as Keryx collects them from its sources.',
    });
  });
});
