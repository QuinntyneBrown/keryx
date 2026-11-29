# Live cards

## Overview

Some Keryx dashboard cards watch something that changes while staff look at them: the
collection storing articles and events as it runs, the run itself, and numbers such as new
articles in the last 24 hours. This feature keeps those cards current without a reload, lets
staff pause them, and makes them cost nothing when no one is looking.

**live card** — card whose data changes while it is shown: `live_feed`, `run_status` and `metric`
update on a schedule; `latest_event`, `events_list`, `latest_articles`, `source_feed` and
`source_health` are read again when a run ends

**live feed** — the `live_feed` card: each article or event the collection stores, newest first,
with its source and time; when no run is in progress, the last run's newest items

**staged item** — article or event a running collection has stored for its publish stage, held
as a `StagedArticle` row until the run publishes (Run the collection pipeline design)

**poll** — one read of a card's data on a timer, armed only after the previous answer

**suspended** — state of a live card that makes no request: paused by staff, scrolled out of
view, or in a hidden browser tab

**feed buffer** — the live feed's held items, at most 50, newest first

Updates arrive by polling the card-data endpoint of the Card catalogue and data design, not by a
push channel ([ADR 0016](../../../adr/0016-live-dashboard-cards-poll-the-card-data-endpoint.md)):
the collection runs in the Keryx Worker, which shares only the database with the Keryx API, and
the 5-second limit of `L2-107` leaves room for a 3-second poll. While a run is in progress, the
shell's `CollectionWatcher` already reads it every 3 seconds; a `run_status` card shows those
reads rather than making its own.

A live card that is updating has a "Pause live updates" control. Paused, it makes no update
request and the control reads "Resume live updates" (WCAG 2.2.2). New feed items are announced to
assistive technology as one polite summary at most every 30 seconds, not one announcement per
item.

## Description

**Frontend — `frontend/projects/admin`**

- **`LiveCardScheduler`** (`dashboards/live-card-scheduler.ts`) — provided on the `Dashboards`
  page; it wraps the domain's `LiveSchedule`, tells it when the tab is hidden or shown (one
  `visibilitychange` listener) and when `CollectionWatcher.onEnd` reports a run's end. Each
  `CardHost` adds its card after its first answer, giving its id, `cadenceOf(type)`, a `read()`
  callback and whether its `IntersectionObserver` sees it, and then reports each change of view
  and of pause. For each card the schedule keeps one timer and a `paused`, `inView`, `inFlight`
  and `stale` flag, and arms the timer only after the previous answer, so requests never stack.
  Every read goes through `CardDataPool` (at most 6 in flight); a failed later read keeps what
  the card shows and is tried again at the next interval.
  - `live_feed` and `run_status`: read again `LIVE_POLL_MS` (3000 ms) after the last answer
    (`L2-107` AC1, AC3), and at once when a run ends.
  - `metric`: read again `METRIC_POLL_MS` (60 000 ms) after the last answer (AC4).
  - The five other types: read once when `CollectionWatcher.onEnd` reports a run's end (AC4).
  - Each type's view module turns data into the card's body, and may also `merge` a later
    answer into the data shown, name the run in progress it shows (`running`), and take a
    watcher's read of that run (`advance`).
  - Suspension: a card is read only while `!paused && inView && !document.hidden`. One
    `visibilitychange` listener on `document`, added by the scheduler and removed on destroy,
    suspends every card when the tab is hidden; when it is visible again each card in view is
    read once and its schedule resumes (AC6). A card scrolled out of view clears its timer; when
    it comes back into view it is read once and resumes.
  - Destroy releases every timer, the listener, the watcher subscriptions and the in-flight
    requests (`L2-111` AC3).
- **`run_status` and the watcher** — when a `run_status` read returns a current run, the
  scheduler calls `CollectionWatcher.track(run)`, so the shell follows the run and raises its
  outcome notification once (`L2-076`). While `CollectionWatcher.active()` is set, a `run_status`
  card renders each read the watcher hands out (`onRead`) and makes no request of its own; the
  run is read by one poll at a time (`L2-058` AC2). When the watcher reports the end, the card is
  read once and returns to "Last run", as the Overview status card does (`L2-043`). The watcher
  does not follow again a run it has seen end, so a card's late answer that still names it
  running ends no run twice.
- **Live feed** — each answer's items are merged into the card's buffer with
  `mergeFeed(held, incoming, 50)`: new items by `key` go first, the buffer is cut to the 50
  newest, and the rest are released (`L2-107` AC2). The list is `aria-live="off"`; new items
  appear at the top with no animation, so reduced motion needs no exception (`L2-110` AC5). The card
  reads "run_2419 · storing as it collects" with a `dash-card__live` "Live" marker while a run is
  in progress, and "No collection running · last run today, 6:00 AM" otherwise.
  Each item's title (`dash-card__item-title`) is a link to its `url` in a new tab with
  `rel="noopener noreferrer"` and the visually hidden "(opens in a new tab)", named by its title
  ("Untitled post" for an untitled item); an item whose `url` is not `http(s)` shows its title as
  text (`L2-112` AC1, AC4). The link is the same element the list cards use, so the feed adds no
  style of its own beyond its time column.
- **Announcing new items** — a live feed's later read counts the items it did not show and its
  `CardHost` emits `arrived`; the `Dashboards` page hands the count, with the card's title, to
  its `FeedAnnouncer` (domain), which says the summary through the page's one polite
  `role="status"` region (visually hidden, shared with layout announcements): "3 new items in
  Live collection", the first arrivals at once and then at most once every `ANNOUNCE_MS`
  (30 000 ms), summing what arrived meanwhile (`L2-107` AC7). Its timer is released on destroy.
- **Pause control** — a `Btn` (`btn--sm btn--ghost`) at the foot of each live card while it
  shows its data, reading "Pause live updates" or "Resume live updates", with no `aria-pressed`
  (`L2-107` AC5). Resuming reads the card once. `L2-107` AC5 gives it to every live card, and the
  running mock now draws it on each.

**Frontend — `frontend/projects/domain`**

- **`LiveSchedule`** and **`cadenceOf(type)`** (`dashboards/live-schedule.ts`) — the timers,
  flags and rules of the scheduler above, unit-tested with fake timers.
- **`mergeFeed(held, incoming, max)`** — pure: dedupes by `key`, newest `at` first, at most
  `max`; one case per row of its table, including 70 items arriving every minute for an hour.
- **`FeedAnnouncer`** and **`newItemsSummary(counts)`** (`dashboards/feed-announcer.ts`) — "1 new
  item in Live collection", "3 new items in Live collection"; at most one summary per
  `ANNOUNCE_MS`.
- **`feedCaption`**, **`feedItemWords`**, **`emptyFeed`** (`dashboards/feed-words.ts`) — the
  live feed's words: its caption, each item's time, title, "Article · <source>" and `href`, its
  `url` through `safeHttpUrl` (a title links only to an `http(s)` address, `L2-112` AC1, AC4),
  and why it is empty.
- **`LIVE_POLL_MS`**, **`METRIC_POLL_MS`**, **`ANNOUNCE_MS`**, **`FEED_MAX`** (50) — the
  constants, read by the tests.

**Admin API and Application**

- **`LiveFeedReader`** (`Keryx.Application/Dashboards/Cards/LiveFeed.cs`, with the query
  `LiveFeed.FindAsync`) — an `ICardDataReader` (Card catalogue and data design).
  - With a collection run in progress: the run's `StagedArticle` rows whose action is `Add`,
    newest `StagedAt` first, filtered by `show` (`events` are rows with an event start, `articles`
    the rest), at most 50 (`FEED_MAX`, ADR 0026).
  - With none: the articles and events first collected by the last finished run (`Article
    .CollectedAt` within that run's start and finish; an article with a linked event is an
    event), newest first, at most 50.
  - Answer of type `live_feed`, state `ready` or `empty`: `run` (`id`, `started_at`, `running`), `items` of `key` (the item's canonical link,
    hashed, so it is stable across the staged and published forms), `kind`
    (`article` or `event`), `title`, `source_name`, `at` and `url` (`L2-112` AC3).
  - **`url`** is the item's provenance: the absolute `http(s)` link the collection fetched it
    from. A staged item carries the `StagedArticle.Url` the store stage wrote, so an item has its
    link from the moment it is stored, before it is published (ADR 0026); once published, the
    same item carries its `Article.Url`, the same canonical link, so its `key` and `url` do not
    change across the run's end. A row whose stored link does not start `http://` or `https://`
    is left out of the query, before the 50 are taken, so the feed never serves an item without
    a link; ingestion already refuses such links (`L2-023` AC5), so with stored data nothing is
    left out. Each item adds one link of at most 2,048 characters to the answer ADR 0026 sized at
    about 12 KB; a typical link is under 100 characters, so a full answer stays near 17 KB.
  - Titles and source names are served as stored: already bounded and sanitized by ingestion,
    and rendered as text by the client.
- **`StagedArticle.StagedAt`** — new column: the time the store stage staged the row, from
  `TimeProvider`. The migration `StagedArticleStagedAt` adds it; existing rows of a run in
  progress take the run's start. The Run the collection pipeline design's store stage writes it,
  and its publish stage gives each record it creates or sees that time.
- **`RunStatusReader`** — unchanged by this feature; it serves the Overview status read.

**Time and tests** — every schedule reads time through the browser's timers and the server
through `TimeProvider`. The unit tests advance `vi.useFakeTimers()` to 2999 and 3000 ms, 59 999 and
60 000 ms, and 29 999 and 30 000 ms. The Playwright spec pins the clock in UTC, fast-forwards it,
and steps frames with `toPass({ intervals: [0], timeout })`; the backend test runs the reader
directly with a fake run and `FakeTimeProvider` (AGENTS.md).

**Decisions settled in journey 31** (decision 26 in `L2.md`,
[ADR 0026](../../../adr/0026-the-live-feed-reads-its-50-newest-items-at-their-staged-time.md))

- **No item is missed between reads.** A `live_feed` read returns the feed's 50 newest items
  (`FEED_MAX`), as many as the card holds, so whatever was stored since the last read is in it;
  anything older is what the buffer releases anyway. The request still carries no query
  (`L2-106` AC1); `L2-106` AC5 names the live feed's bound.
- **Each item keeps its own time.** The publish stage creates and sees each record at its staged
  row's `StagedAt`, not the run's start, so after the run the feed reads the same times it read
  while the run was storing (6:01 to 6:03 AM in the default mock).
- **The live cards are `live_feed`, `run_status` and `metric`.** Each shows "Pause live updates"
  at its foot whenever it shows its data (ready or empty), not only on the live feed: the running
  mock was corrected. The control's name changes ("Resume live updates" when paused) and it
  carries no `aria-pressed`, since a toggle whose name changes must not also report a pressed
  state.
- **A run started anywhere is noticed.** `live_feed` and `run_status` are read every 3 seconds
  whether or not a run is in progress; a read that names a run in progress hands it to
  `CollectionWatcher.track`, which then serves the collection card its reads, so the run is
  still read by one poll at a time.
- **The collection card's countdown ticks** with the shell's `ScheduleStore.now`, as the
  sidebar's does: each card's body is drawn again from its last data when the clock moves.
- **A card that missed a run's end** (paused, hidden or out of view) is read once when it is
  visible and unpaused again.
- **The schedule is a domain class.** `LiveSchedule` in `frontend/projects/domain` holds the
  timers, flags and the rules above, unit-tested with fake timers; `LiveCardScheduler` in the
  admin app wires it to the page's visibility, the watcher and `DestroyRef`.

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a
level-1 (L1) requirement, cited by identifier. Their acceptance criteria are in
[L2.md](../../../specs/L2.md).

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-107` | `L1-025` | Live cards — Cards that watch something changing (the live feed, the run status, metrics) update without a reload, can be paused, and cost nothing when no one is looking. |
| `L2-112` | `L1-025` | Every card item links to its source — Every item a dashboard card lists links to the page its information came from, on every card type that lists items, always. |

## Diagrams

### System context

Staff watch a collection run on their dashboards while Keryx collects from the sources.

![C4 system context for live cards](diagrams/c4-context.png)

### Containers

The Keryx Worker stages each source's items as it goes; Keryx Admin polls the Keryx API, which
reads those staged rows from the Keryx database.

![C4 container view for live cards](diagrams/c4-container.png)

### Components

`LiveCardScheduler` arms one timer per visible, unpaused live card and reads through
`CardDataPool`; `CollectionWatcher` follows a run and reports its end. `FeedAnnouncer` speaks at
most every 30 seconds.

![C4 component view for live cards](diagrams/c4-component.png)

### Class structure

The admin scheduler wraps the domain's `LiveSchedule`, which holds one entry per card; the live
feed's data is cut by `mergeFeed`, and the page's `FeedAnnouncer` speaks its new items. On the server, `LiveFeedReader` reads staged rows during a run and published records
after it.

![Class diagram for live cards](diagrams/class-structure.png)

### Behaviour — follow a running collection on a dashboard

The run status card hands its run to the watcher; the live feed polls every 3 seconds; new items
go to the top, the buffer stays at 50, and one summary is announced per 30 seconds. When the run
ends, the other cards are read once.

![Sequence diagram for following a running collection](diagrams/sequence-follow-run.png)

### Behaviour — pause, hide and scroll away

Pause, a hidden tab and a card scrolled out of view each stop a card's requests; resuming,
showing the tab or scrolling back reads the card once and resumes its schedule.

![Sequence diagram for suspending and resuming a live card](diagrams/sequence-suspend-resume.png)
