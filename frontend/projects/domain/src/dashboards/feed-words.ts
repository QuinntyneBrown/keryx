import type { LiveFeedItem, LiveFeedRun } from '@kx/api';
import { dayAndTime, safeHttpUrl, titleLabel } from '../articles/article-words';
import { formatClockTime } from '../overview/run-words';

/** The zone runs read in, Keryx's schedule's (as on Overview and Runs). */
const RUN_ZONE = 'America/Toronto';

/**
 * A live feed's caption (L2-102 AC2): the run in progress by its id, "run_2419 · storing as it
 * collects", or the last run's start, "No collection running · last run today, 6:00 AM"; none
 * before any run.
 */
export function feedCaption(
  run: LiveFeedRun | null,
  now: Date,
): { run: string | null; text: string } | null {
  if (!run) return null;
  if (run.running) return { run: run.id, text: 'storing as it collects' };
  const { day, time } = dayAndTime(run.started_at, now, RUN_ZONE);
  const when = day === 'Today' || day === 'Yesterday' ? day.toLowerCase() : day;
  return { run: null, text: `No collection running · last run ${when}, ${time}` };
}

/**
 * One live feed item as the card reads it: "9:49 AM", its title, "Article · <source>", and the
 * page it was found on, only when that is http(s) (L2-112 AC1, AC4).
 */
export function feedItemWords(item: LiveFeedItem): {
  time: string;
  title: string;
  meta: string;
  href: string | null;
} {
  return {
    time: formatClockTime(item.at, RUN_ZONE),
    title: titleLabel(item.title),
    meta: `${item.kind === 'event' ? 'Event' : 'Article'} · ${item.source_name}`,
    href: safeHttpUrl(item.url),
  };
}

/** Why a live feed is empty (L2-106 AC4): no run yet, a run storing nothing so far, or nothing new. */
export function emptyFeed(run: LiveFeedRun | null): { title: string; text: string } {
  if (!run)
    return {
      title: 'No collection has run yet',
      text: 'Each article and event shows here as the collection stores it.',
    };
  if (run.running)
    return {
      title: 'Nothing stored yet',
      text: `Each article and event shows here as ${run.id} stores it.`,
    };
  return {
    title: 'The last run stored nothing new',
    text: 'Each article and event shows here as the next collection stores it.',
  };
}
