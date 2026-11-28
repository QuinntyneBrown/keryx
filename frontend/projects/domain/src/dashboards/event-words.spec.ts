import { emptyEventCard, formatEventStart, linkHost } from '../public-api';

const ZONE = 'America/Toronto';
const NOW = new Date('2026-11-28T14:46:00Z'); // Saturday 9:46 AM in Toronto

// An event's start in its own zone, as a latest-event card reads it (Card catalogue and data design).
describe('formatEventStart', () => {
  it.each([
    // Tomorrow morning, ending the same day.
    [
      '2026-11-29T12:00:00Z',
      '2026-11-29T13:30:00Z',
      ZONE,
      'Tomorrow · 7:00 AM EST',
      'until 8:30 AM',
    ],
    // Later today, with no end.
    ['2026-11-28T23:00:00Z', null, ZONE, 'Today · 6:00 PM EST', null],
    // Under way: it started this morning.
    ['2026-11-28T13:00:00Z', '2026-11-28T19:00:00Z', ZONE, 'Today · 8:00 AM EST', 'until 2:00 PM'],
    // Next Saturday, over two days.
    [
      '2026-12-05T14:00:00Z',
      '2026-12-06T21:00:00Z',
      ZONE,
      'Sat, Dec 5 · 9:00 AM EST',
      'until Sun, Dec 6 · 4:00 PM',
    ],
    // Next year.
    ['2027-01-09T15:00:00Z', null, ZONE, 'Sat, Jan 9, 2027 · 10:00 AM EST', null],
    // In another zone, read in that zone.
    ['2026-11-29T18:00:00Z', null, 'Europe/London', 'Tomorrow · 6:00 PM GMT', null],
  ] as const)('%s to %s in %s reads %s, %s', (startsAt, endsAt, zone, start, until) => {
    expect(formatEventStart(startsAt, endsAt, zone, NOW)).toEqual({ start, until });
  });
});

describe('emptyEventCard', () => {
  it.each([
    ['next_to_start', 'No upcoming events'],
    ['newest_collected', 'No events collected yet'],
  ] as const)('%s reads %s', (order, title) => {
    expect(emptyEventCard(order)).toEqual({
      title,
      text: 'Events show here as Keryx collects them from its sources.',
    });
  });
});

describe('linkHost', () => {
  it.each([
    ['https://harbourfrontprayerwalk.ca/advent', 'harbourfrontprayerwalk.ca'],
    ['https://www.redeemedrun.ca/events?id=4', 'redeemedrun.ca'],
    ['http://example.org:8080/a', 'example.org'],
  ])('%s reads %s', (url, host) => {
    expect(linkHost(url)).toBe(host);
  });
});
