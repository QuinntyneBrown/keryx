import type { IssueCardSite } from '../issue-card/issue-card';

/**
 * What a dashboard card shows in its body, one shape per state and per card type. The admin app
 * turns a card's data into this value; the card draws it.
 *
 * - `waiting`: its data is on its way, under 300 ms so far: nothing is drawn yet.
 * - `loading`: a skeleton of `lines` text lines under a title line.
 * - `metric`: a number, its window, and its change on the window before in words, if it has one.
 * - `event`: one event: its labels, its title (a link only when `href` is http(s)), when and
 *   where, who published it, when it was first seen, and the link to where it was found.
 * - `items`: a list, in order: each title (a link only when `href` is http(s)), its leading words
 *   in bold ("Tomorrow · 7:00 AM"), its badge in words ("Needs review"), and its meta line.
 * - `run`: the collection's last or current run in Overview's words, and the next run.
 * - `feed`: what the collection stores, newest first: its caption (the run in progress by its
 *   id, or the last run), whether it is live (a run in progress: the head's "Live" mark), and
 *   each item's time, title (a link only when `href` is http(s)) and "Article · <source>".
 * - `issues`: failing sources as issue cards: each issue's severity in words, title, source and
 *   when, leading to its run (`href`, followed through `navigate`) or nowhere, and its source's
 *   own link in the card's foot (`site`, L2-112 AC2).
 * - `empty`: nothing to show, and why, with its decorative icon (a calendar by default).
 * - `error`: its data did not load: the reference to quote, and "Try again" (`retry`).
 */
export type DashCardBody =
  | { readonly kind: 'waiting' }
  | { readonly kind: 'loading'; readonly lines: number }
  | {
      readonly kind: 'metric';
      readonly value: string;
      readonly window: string;
      readonly change: { readonly direction: 'up' | 'down' | 'none'; readonly text: string } | null;
    }
  | {
      readonly kind: 'event';
      readonly category: string | null;
      readonly region: string;
      readonly title: string;
      readonly href: string | null;
      readonly start: string;
      readonly until: string | null;
      readonly place: string;
      readonly publisher: string;
      readonly firstSeen: string;
      readonly host: string | null;
    }
  | { readonly kind: 'items'; readonly items: readonly DashCardItem[] }
  | { readonly kind: 'issues'; readonly issues: readonly DashCardIssue[] }
  | ({ readonly kind: 'run' } & DashCardRun)
  | {
      readonly kind: 'feed';
      readonly live: boolean;
      readonly caption: { readonly run: string | null; readonly text: string } | null;
      readonly items: readonly DashCardFeedItem[];
    }
  | {
      readonly kind: 'empty';
      readonly title: string;
      readonly text: string;
      /** Its decorative icon; `success` and `warning` take their tone (a removed source warns). */
      readonly icon?: 'calendar' | 'info' | 'success' | 'warning';
      /** What staff can do about it, emitted by id as the card's `chosen`: "Configure card". */
      readonly action?: { readonly id: string; readonly label: string };
    }
  | { readonly kind: 'error'; readonly reference: string | null };

/** One item of a list card. */
export interface DashCardItem {
  readonly id: string;
  readonly title: string;
  readonly href: string | null;
  readonly lead: string | null;
  readonly badge: {
    readonly text: string;
    readonly tone: 'success' | 'warning' | 'neutral';
  } | null;
  readonly meta: string;
}

/** One item of a live feed, keyed so a new answer keeps the items already drawn. */
export interface DashCardFeedItem {
  readonly key: string;
  readonly time: string;
  readonly title: string;
  readonly href: string | null;
  readonly meta: string;
}

/** One failing source of a failing-sources card, as an issue card shows it, with its own link. */
export interface DashCardIssue {
  readonly id: string;
  readonly severity: 'error' | 'warning';
  readonly severityWord: string;
  readonly title: string;
  readonly source: string;
  readonly meta: string;
  readonly href: string | null;
  readonly site: IssueCardSite;
}

/** A collection card's run, as Overview's status card words it. */
export interface DashCardRun {
  readonly tone: 'success' | 'warning' | 'danger' | 'info';
  readonly eyebrow: string;
  readonly headline: string;
  readonly meta: string;
  readonly reference: string | null;
  readonly progress: {
    readonly label: string;
    readonly value: number;
    readonly max: number;
  } | null;
  readonly next: { readonly time: string; readonly countdown: string };
}
