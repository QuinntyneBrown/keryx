import { formatCount } from '../articles/article-words';

/** A window as a metric reads it. */
const SPANS: Readonly<Record<string, string>> = {
  '24h': '24 hours',
  '7d': '7 days',
  '30d': '30 days',
};

/** Which way a metric moved on the window before; the words carry it, the icon only repeats it. */
export type MetricDirection = 'up' | 'down' | 'none';

/** A metric's change on the window before: its direction and its sentence. */
export interface MetricChange {
  direction: MetricDirection;
  text: string;
}

/**
 * The window a metric counts: "Last 24 hours", "Next 30 days" for upcoming events, and "Now" for
 * the two counts with no window (needs review, failing sources).
 */
export function metricWindowLabel(name: string, window: string | null): string {
  if (window === null) return 'Now';
  const span = SPANS[window] ?? SPANS['24h'];
  return name === 'upcoming_events' ? `Next ${span}` : `Last ${span}`;
}

/**
 * The change on the window before, in words: "Up 12 on the previous 24 hours", "Down 1,212 on
 * the previous 24 hours", "No change on the previous 7 days"; none for a count now.
 */
export function metricChange(
  value: number,
  previous: number | null,
  window: string | null,
): MetricChange | null {
  if (previous === null || window === null) return null;
  const span = SPANS[window] ?? SPANS['24h'];
  const difference = value - previous;
  if (difference === 0) return { direction: 'none', text: `No change on the previous ${span}` };
  return difference > 0
    ? { direction: 'up', text: `Up ${formatCount(difference)} on the previous ${span}` }
    : { direction: 'down', text: `Down ${formatCount(-difference)} on the previous ${span}` };
}
