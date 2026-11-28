/** The calendar day of a moment in a zone, as YYYY-MM-DD, to compare days. */
export function dayKey(at: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(at);
}

/** "Today", "Tomorrow", or "Sat, Dec 5" with the year when it is not this one. */
export function dayName(at: Date, now: Date, timeZone: string): string {
  const day = dayKey(at, timeZone);
  const today = dayKey(now, timeZone);
  if (day === today) return 'Today';
  const tomorrow = dayKey(new Date(Date.parse(`${today}T12:00:00Z`) + 24 * 60 * 60 * 1000), 'UTC');
  if (day === tomorrow) return 'Tomorrow';
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    ...(day.slice(0, 4) === today.slice(0, 4) ? {} : { year: 'numeric' }),
  }).format(at);
}

export function timeOfDay(at: Date, timeZone: string, zoneName = false): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    ...(zoneName ? { timeZoneName: 'short' } : {}),
  }).format(at);
}

/**
 * When an event starts, in its own zone with the zone's name, and until when: "Tomorrow · 7:00
 * AM EST" and "until 8:30 AM"; an end on another day names that day ("until Sun, Dec 6 · 4:00
 * PM"); no end, no "until".
 */
export function formatEventStart(
  startsAt: string,
  endsAt: string | null,
  timeZone: string,
  now: Date,
): { start: string; until: string | null } {
  const start = new Date(startsAt);
  const words = `${dayName(start, now, timeZone)} · ${timeOfDay(start, timeZone, true)}`;
  if (endsAt === null) return { start: words, until: null };
  const end = new Date(endsAt);
  return {
    start: words,
    until:
      dayKey(end, timeZone) === dayKey(start, timeZone)
        ? `until ${timeOfDay(end, timeZone)}`
        : `until ${dayName(end, now, timeZone)} · ${timeOfDay(end, timeZone)}`,
  };
}

/** What a latest-event card with nothing to show says, by its order (L2-106 AC4). */
export function emptyEventCard(order: string): { title: string; text: string } {
  return {
    title: order === 'newest_collected' ? 'No events collected yet' : 'No upcoming events',
    text: 'Events show here as Keryx collects them from its sources.',
  };
}

/** A link's site as its words read: the host, without "www." or a port. */
export function linkHost(url: string): string {
  return new URL(url).hostname.replace(/^www\./, '');
}
