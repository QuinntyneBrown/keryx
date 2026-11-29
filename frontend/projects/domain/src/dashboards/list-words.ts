import type { OverviewStatus } from '@kx/api';
import { formatCollectedAt } from '../articles/article-words';
import { issueSeverityWord, issueTitle, issueWhen } from '../overview/issue-words';
import {
  formatClockTime,
  formatCountdown,
  formatDuration,
  runHeadline,
  runTone,
} from '../overview/run-words';
import { dayKey, dayName, timeOfDay } from './event-words';
import { sourceSiteLink } from '../sources/source-words';

/** The zone runs and their issues read in, Keryx's schedule's (as on Overview and Runs). */
const RUN_ZONE = 'America/Toronto';

const DAY = 24 * 60 * 60 * 1000;

/** A window or range as the words of an empty card read it. */
const RANGES: Readonly<Record<string, string>> = {
  '7d': '7 days',
  '30d': '30 days',
  '90d': '90 days',
};

/**
 * When an events-list item starts, in the event's own zone, as the mock reads it: "Today · 6:00
 * PM", "Tomorrow · 7:00 AM", the weekday alone two to six days ahead ("Mon · 6:30 PM"), and the
 * date from a week on ("Sat, Dec 5 · 8:30 AM"), when the weekday alone would read as this week.
 */
export function formatListStart(startsAt: string, timeZone: string, now: Date): string {
  const start = new Date(startsAt);
  const ahead = Math.round(
    (Date.parse(`${dayKey(start, timeZone)}T12:00:00Z`) -
      Date.parse(`${dayKey(now, timeZone)}T12:00:00Z`)) /
      DAY,
  );
  const day =
    ahead >= 2 && ahead <= 6
      ? new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short' }).format(start)
      : dayName(start, now, timeZone);
  return `${day} · ${timeOfDay(start, timeZone)}`;
}

/**
 * What an events-list card with nothing to show says (L2-106 AC4): its range, and its one region
 * when it is narrowed to one ("No upcoming events in Toronto in the next 7 days").
 */
export function emptyEventsList(
  range: string,
  region: string | null,
): { title: string; text: string } {
  const where = region ? ` in ${region}` : '';
  return {
    title: `No upcoming events${where} in the next ${RANGES[range] ?? RANGES['7d']}`,
    text: 'Events show here as Keryx collects them from its sources.',
  };
}

/** A latest-articles card's empty title, by its status. */
const EMPTY_ARTICLES: Readonly<Record<string, string>> = {
  any: 'No articles yet',
  needs_review: 'No articles need review',
  published: 'No published articles yet',
  hidden: 'No hidden articles',
};

/** What a latest-articles card with nothing to show says, by its status (L2-106 AC4). */
export function emptyArticlesList(status: string): { title: string; text: string } {
  return {
    title: EMPTY_ARTICLES[status] ?? EMPTY_ARTICLES['any'],
    text: 'Articles show here as Keryx collects them from its sources.',
  };
}

/** What a failing-sources card with none failing says (L2-106 AC4). */
export function emptySourceHealth(): { title: string; text: string } {
  return { title: 'No failing sources', text: 'Every source responded in the last run.' };
}

/** A failing source's worst open issue, as a failing-sources card receives it. */
export interface FailingSourceIssue {
  readonly run_id: string;
  readonly severity: 'error' | 'warning';
  readonly kind: string;
  readonly consecutive_runs: number;
  readonly since: string;
}

/**
 * A failing source as its issue card reads it (L2-045 AC2, AC3): its issue's severity in words,
 * title and when, leading to the run it last occurred in; a source whose issue is muted reads
 * "Issue muted" / "Still failing" and leads nowhere. Times read in Toronto, as runs do.
 */
export function failingSourceIssue(
  issue: FailingSourceIssue | null,
  now: Date,
): {
  severity: 'error' | 'warning';
  severityWord: string;
  title: string;
  meta: string;
  href: string | null;
} {
  if (issue === null) {
    return {
      severity: 'warning',
      severityWord: issueSeverityWord('warning'),
      title: 'Issue muted',
      meta: 'Still failing',
      href: null,
    };
  }
  return {
    severity: issue.severity,
    severityWord: issueSeverityWord(issue.severity),
    title: issueTitle(issue.kind),
    meta: issueWhen(issue.since, issue.consecutive_runs, now, RUN_ZONE),
    href: issue.run_id ? `/runs?run=${encodeURIComponent(issue.run_id)}` : null,
  };
}

/**
 * A failing source's own link, beside its run (L2-112 AC2, AC4, decision 27): "Open
 * redeemedrun.ca" to its site in a new tab, named by its host as the Sources row menu names it;
 * a source with no site (a news query), or whose site is not http(s), is "Find in Sources", the
 * Sources screen showing its kind, where failing sources come first. `detail` is what a screen
 * reader hears after the words, so each such link names its source.
 */
export function failingSourceSite(source: {
  readonly source_name: string;
  readonly source_kind: string;
  readonly site_url: string | null;
}): { text: string; detail: string | null; href: string; external: boolean } {
  const site = source.site_url === null ? null : sourceSiteLink(source.site_url);
  if (site) return { text: `Open ${site.host}`, detail: null, href: site.url, external: true };
  return {
    text: 'Find in Sources',
    detail: `: ${source.source_name}`,
    href: `/sources?kind=${encodeURIComponent(source.source_kind)}`,
    external: false,
  };
}

/** A collection card before any run (L2-106 AC4): the next run is still due. */
export function emptyCollection(
  nextRunAt: string,
  timeZone: string,
): { title: string; text: string } {
  return {
    title: `No collection is running · next at ${formatClockTime(nextRunAt, timeZone)}`,
    text: 'Runs show here once the first collection has run.',
  };
}

/**
 * A collection card's run in Overview's words (L2-043 AC1–AC4): the run in progress when there
 * is one, with how far it has got, otherwise the last run with its time, length and id; and the
 * next run with its countdown. Null before any run.
 */
export function collectionRun(
  status: OverviewStatus,
  now: Date,
): {
  tone: 'success' | 'warning' | 'danger' | 'info';
  eyebrow: string;
  headline: string;
  meta: string;
  reference: string | null;
  progress: { label: string; value: number; max: number } | null;
  next: { time: string; countdown: string };
} | null {
  const zone = status.time_zone;
  const next = {
    time: formatClockTime(status.next_run_at, zone),
    countdown: formatCountdown(now, status.next_run_at),
  };
  const current = status.current_run;
  if (current) {
    return {
      tone: runTone(current.outcome),
      eyebrow: 'Current run',
      headline: runHeadline(current),
      meta: `Started ${formatClockTime(current.started_at, zone)} · ${current.sources_checked} of ${current.sources_total} sources checked`,
      reference: null,
      progress: {
        label: 'Sources checked',
        value: current.sources_checked,
        max: current.sources_total,
      },
      next,
    };
  }
  const last = status.last_run;
  if (!last) return null;
  return {
    tone: runTone(last.outcome),
    eyebrow: 'Last run',
    headline: runHeadline(last),
    meta: `${formatCollectedAt(last.started_at, now, zone)} · took ${formatDuration(last.duration_ms ?? 0)}`,
    reference: last.id,
    progress: null,
    next,
  };
}

/** A source feed card whose source has collected nothing yet (L2-106 AC4). */
export function emptySourceFeed(source: string): { title: string; text: string } {
  return {
    title: `No items from ${source} yet`,
    text: 'Its articles show here as Keryx collects them.',
  };
}

/** A source feed card whose source was removed (L2-102 AC6). */
export function sourceRemoved(): { title: string; text: string } {
  return {
    title: 'This card’s source was removed',
    text: 'Pick another source, or remove the card.',
  };
}
