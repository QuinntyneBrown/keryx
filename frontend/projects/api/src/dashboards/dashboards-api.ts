import type { OverviewStatus } from '../overview/overview-api';
import type { Region } from '../sources/sources-api';
import { InjectionToken } from '@angular/core';

/** A card's place in the bento: its span at 4, 2 and 1 columns (L2-104). */
export type CardSize = 'small' | 'wide' | 'tall' | 'large' | 'full';

/** The eight kinds of card of the card catalogue (L2-102). */
export type CardType =
  | 'latest_event'
  | 'events_list'
  | 'metric'
  | 'latest_articles'
  | 'run_status'
  | 'live_feed'
  | 'source_feed'
  | 'source_health';

/** One card of a dashboard: its type, the settings that narrow it, and its size, in order. */
export interface DashboardCard {
  id: string;
  type: CardType;
  /** The title staff gave it, or null for the title made from its type and settings. */
  title: string | null;
  settings: Readonly<Record<string, string | number>>;
  size: CardSize;
  /** A source feed card's source's name, its made title; absent once the source no longer exists. */
  source_name?: string;
}

/**
 * A card to add (L2-103 AC2): its type, its settings by wire name (a count as a number), a title
 * of its own (none for the made title), its size, and its place (the end when none).
 */
export interface NewCard {
  type: CardType;
  settings: Readonly<Record<string, string | number>>;
  title?: string;
  size: CardSize;
  position?: number;
}

/**
 * A card's changes (L2-103 AC4): any of its title (`null` for its made title), its settings, which
 * replace the card's, and its size.
 */
export interface CardChanges {
  title?: string | null;
  settings?: Readonly<Record<string, string | number>>;
  size?: CardSize;
}

/** One card's place in a layout: its id and its size, in the dashboard's order (L2-104). */
export interface LayoutEntry {
  id: string;
  size: CardSize;
}

/** A source a source feed card can follow. */
export interface CardSource {
  id: string;
  name: string;
}

/** One dashboard with its cards in their saved order, at most 24 (L2-108 AC3). */
export interface Dashboard {
  id: string;
  name: string;
  is_default: boolean;
  version: number;
  cards: readonly DashboardCard[];
}

/** A dashboard in the person's list, with its cards' sizes for the loading skeleton (L2-109 AC1). */
export interface DashboardSummary {
  id: string;
  name: string;
  is_default: boolean;
  card_count: number;
  sizes: readonly CardSize[];
  created_at: string;
}

/** A dashboard to create (L2-101 AC1): its name, and whether it starts empty or from the default layout. */
export interface NewDashboard {
  name: string;
  start: 'empty' | 'default_layout';
}

/** The person's dashboards, oldest first, and which one is the default. */
export interface DashboardPage {
  items: readonly DashboardSummary[];
  total: number;
  page: number;
  page_size: number;
  default_id: string;
}

/** A metric: its count for the window ending now, the window before's, and the window (L2-102 AC4). */
export interface CardMetric {
  name: string;
  value: number;
  /** Null for a count now (needs review, failing sources), which has no window. */
  previous: number | null;
  window: string | null;
}

/** What every card's data carries: its card, its state and when it was read. */
interface CardDataBase {
  card_id: string;
  /** `source_removed` only for a source feed whose source is removed or gone (L2-102 AC6). */
  state: 'ready' | 'empty' | 'source_removed';
  read_at: string;
}

/** A metric card's data: never empty, since zero is a number. */
export interface MetricCardData extends CardDataBase {
  type: 'metric';
  metric: CardMetric;
}

/**
 * The event a latest-event card shows (L2-102 AC2): its facts in its own zone, the names of its
 * region, category and organization, and where and when Keryx first saw it. Every string came from
 * a source and is shown as text.
 */
export interface CardEvent {
  id: string;
  title: string;
  starts_at: string;
  ends_at: string | null;
  time_zone: string;
  place: string;
  region: string;
  category: string | null;
  organization: string | null;
  source_name: string;
  source_url: string;
  first_seen_at: string;
}

/** A latest-event card's data: its event, or `null` with the state `empty`. */
export interface LatestEventCardData extends CardDataBase {
  type: 'latest_event';
  event: CardEvent | null;
}

/** One upcoming event of an events-list card: its start in its own zone, its place and its link. */
export interface CardListEvent {
  id: string;
  title: string;
  starts_at: string;
  time_zone: string;
  place: string;
  source_url: string;
}

/** An events-list card's data: its events soonest first, and the name of its one region or `null`. */
export interface EventsListCardData extends CardDataBase {
  type: 'events_list';
  events: readonly CardListEvent[];
  region: string | null;
}

/**
 * One article of a latest-articles card: its title (`null` when the source gave none), its
 * organization's and region's names, its status, when it was listed and its link.
 */
export interface CardArticle {
  id: string;
  title: string | null;
  organization: string | null;
  region: string;
  status: 'published' | 'needs_review' | 'hidden';
  listed_at: string;
  url: string;
}

/** A latest-articles card's data: its articles newest first. */
export interface LatestArticlesCardData extends CardDataBase {
  type: 'latest_articles';
  articles: readonly CardArticle[];
}

/** A failing source's most severe open issue and the run it last occurred in. */
export interface CardIssue {
  id: string;
  run_id: string;
  severity: 'error' | 'warning';
  kind: string;
  consecutive_runs: number;
  since: string;
}

/** A failing source and its most severe open issue, or `null` when its issue is muted. */
export interface CardFailingSource {
  source_id: string;
  source_name: string;
  /** Its kind's word (`rss`, …, `news_query`), which Sources is shown by when it has no site. */
  source_kind: string;
  /** Its site, an absolute http(s) address; `null` for a news query, which has none (L2-112 AC3). */
  site_url: string | null;
  issue: CardIssue | null;
}

/** A failing-sources card's data: its failing sources, worst first. */
export interface SourceHealthCardData extends CardDataBase {
  type: 'source_health';
  sources: readonly CardFailingSource[];
}

/** A collection card's data: Overview's status, the state `empty` before any run. */
export interface RunStatusCardData extends CardDataBase {
  type: 'run_status';
  run: OverviewStatus;
}

/** One of a source's articles, as its feed card shows it. */
export interface CardFeedItem {
  id: string;
  title: string | null;
  listed_at: string;
  url: string;
}

/** A source feed card's data: its source (no name once it is gone) and its newest articles. */
export interface SourceFeedCardData extends CardDataBase {
  type: 'source_feed';
  source: { id: string; name: string | null };
  items: readonly CardFeedItem[];
}

/** The run a live feed follows: the run in progress, else the last that finished. */
export interface LiveFeedRun {
  id: string;
  started_at: string;
  running: boolean;
}

/**
 * One item of a live feed: its key (the same staged and published), its kind, its title (`null`
 * when the source gave none), its source's name and when the run stored it (ADR 0026). Every
 * string came from a source and is shown as text.
 */
export interface LiveFeedItem {
  key: string;
  kind: 'article' | 'event';
  title: string | null;
  source_name: string;
  at: string;
  /** The link it was fetched from, its provenance: absolute http(s) from the API (L2-112 AC3). */
  url: string;
}

/** A live collection card's data: its run (`null` before any run) and its 50 newest items. */
export interface LiveFeedCardData extends CardDataBase {
  type: 'live_feed';
  run: LiveFeedRun | null;
  items: readonly LiveFeedItem[];
}

/** One card's data, by its type (L2-106). */
export type CardData =
  | MetricCardData
  | LatestEventCardData
  | EventsListCardData
  | LatestArticlesCardData
  | SourceHealthCardData
  | RunStatusCardData
  | SourceFeedCardData
  | LiveFeedCardData;

/**
 * Dashboards in the admin API (L2-100, L2-108). Every call takes the screen's `AbortSignal`; a
 * refusal rejects with `ApiProblem` and its `code` (`dashboard_not_found`, `card_not_found`).
 */
export interface DashboardsApi {
  /** The first page of 20, which holds every dashboard a person may keep; reading it creates the default (ADR 0020). */
  list(signal: AbortSignal): Promise<DashboardPage>;
  get(id: string, signal: AbortSignal): Promise<Dashboard>;
  /**
   * Creates a dashboard of the person's, not their default, and resolves to it. It refuses
   * `validation_failed`, `dashboard_name_taken` and `dashboard_limit` (L2-101 AC1 to AC4).
   */
  create(dashboard: NewDashboard, signal: AbortSignal): Promise<Dashboard>;
  /**
   * Renames a dashboard, made from it at `version` (sent as `If-Match`), and resolves to it as
   * saved. It refuses `validation_failed`, `dashboard_name_taken` and `dashboard_conflict`
   * (L2-101 AC5, L2-105 AC2).
   */
  rename(id: string, name: string, version: number, signal: AbortSignal): Promise<Dashboard>;
  /**
   * Makes a dashboard the person's default and resolves to it (L2-101 AC6); the default itself is
   * answered unchanged. It refuses `dashboard_not_found`.
   */
  setDefault(id: string, signal: AbortSignal): Promise<Dashboard>;
  /**
   * Deletes a dashboard with its cards and resolves to the person's default's id, to open in its
   * place (L2-101 AC7, AC8). It refuses `last_dashboard` and `dashboard_not_found`.
   */
  remove(id: string, signal: AbortSignal): Promise<string>;
  /** One card's data, read from its saved settings; the request carries none (L2-106 AC1). */
  cardData(id: string, cardId: string, signal: AbortSignal): Promise<CardData>;
  /**
   * Adds a card, made from the dashboard at `version` (sent as `If-Match`), and resolves to the
   * dashboard as saved. It refuses `card_type_unknown`, `card_config_invalid` (naming its
   * `setting`), `card_limit` and `dashboard_conflict` (L2-103, L2-105 AC2).
   */
  addCard(id: string, card: NewCard, version: number, signal: AbortSignal): Promise<Dashboard>;
  /**
   * Configures one card, made from the dashboard at `version`, and resolves to the dashboard as
   * saved. It refuses `card_not_found`, `card_config_invalid` (naming its `setting`) and
   * `dashboard_conflict`.
   */
  updateCard(
    id: string,
    cardId: string,
    changes: CardChanges,
    version: number,
    signal: AbortSignal,
  ): Promise<Dashboard>;
  /**
   * Removes one card, made from the dashboard at `version`, and resolves to the dashboard as
   * saved. It refuses `card_not_found` and `dashboard_conflict` (L2-103 AC5).
   */
  removeCard(id: string, cardId: string, version: number, signal: AbortSignal): Promise<Dashboard>;
  /**
   * Saves the order and sizes of every card, made from the dashboard at `version`, and resolves to
   * the dashboard as saved. It refuses `layout_invalid` and `dashboard_conflict` (L2-104 AC4).
   */
  saveLayout(
    id: string,
    layout: readonly LayoutEntry[],
    version: number,
    signal: AbortSignal,
  ): Promise<Dashboard>;
  /** The regions a card can be narrowed to, in rank order. */
  regions(signal: AbortSignal): Promise<Region[]>;
  /** The first 100 sources of the catalogue a source feed can follow: each id and name. */
  sources(signal: AbortSignal): Promise<CardSource[]>;
}

export const DASHBOARDS_API = new InjectionToken<DashboardsApi>('Keryx dashboards');
