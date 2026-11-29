# Card catalogue and data

## Overview

A card on a Keryx dashboard shows one kind of Keryx's own data: the next event, upcoming events,
a number, the latest articles, the collection run, the live collection, one source's newest items
or the failing sources. Staff choose what a card shows from a fixed catalogue and narrow it with
settings from fixed lists of values. They never write a query (decision 18 of
[L2.md](../../../specs/L2.md)): the server reads a card's saved settings and returns only what
staff may already see on other screens. Events are shown to staff here for the first time.

**card type** — one of the eight kinds of card: `latest_event`, `events_list`, `metric`,
`latest_articles`, `run_status`, `live_feed`, `source_feed`, `source_health`

**card catalogue** — table of the eight types, the settings each takes, each setting's values and
its default

**setting** — named choice that narrows a card's data, such as `range` or `region`, whose value
is one of a fixed list

**made title** — title a card takes from its type and settings, such as "Upcoming events ·
7 days", used when staff give no title of their own

**card data** — answer to one card's data request: the card's state and the bounded content its
type shows

**card state** — what a card shows: `loading`, `ready`, `empty`, `source_removed` or `error`

Each card loads its own data, bounded, and has its own loading, empty and error states, so one
card failing leaves the rest of the dashboard usable. A card below the visible area loads neither
its code nor its data until it comes into view, and a dashboard of 24 cards keeps at most 6 data
requests in flight.

The feature sits in the `dashboards` subsystem. It owns the catalogue, the Add card and Configure
card dialogs' settings form, the card-data endpoint and its readers, and the card states. The
Arrange cards design saves what the dialogs produce; the Live cards design reads card data again
as it changes.

## Description

**The catalogue** (`CardCatalogue` in `Keryx.Domain/Dashboards`, `CARD_CATALOGUE` in
`frontend/projects/domain/src/dashboards/card-catalogue.ts`, one inline table shared by both
stacks' tests, [ADR 0017](../../../adr/0017-card-settings-are-a-validated-json-document.md))

| Type | Settings: wire name and values (default first) | Made title |
|---|---|---|
| `latest_event` | `order`: `next_to_start`, `newest_collected` · `region`: `any` or a region slug · `category`: `any` or a category slug · `status`: `published`, `any` | "Next event"; for `newest_collected` "Newest event" |
| `events_list` | `range`: `7d`, `30d`, `90d` · `count`: 5, or 3 to 10 · `region` · `category` · `status` | "Upcoming events · 7 days" |
| `metric` | `metric`: `new_articles`, `articles_published`, `needs_review`, `failing_sources`, `upcoming_events`, `api_requests`, `failed_runs` · `window`: `24h`, `7d`, `30d` (not taken by `needs_review` and `failing_sources`) | "<metric name> · <window>": "New articles · 24 hours", "Articles published · 7 days", "Upcoming events · 30 days", "API requests · 24 hours", "Failed runs · 30 days"; the two counts without a window are "Needs review" and "Failing sources" |
| `latest_articles` | `count`: 5, or 3 to 10 · `status`: `any`, `needs_review`, `published`, `hidden` · `region` · `category` | "Latest articles"; for one status "Latest articles · Needs review", "· Published" or "· Hidden" |
| `run_status` | none | "Collection" |
| `live_feed` | `show`: `all`, `articles`, `events` | "Live collection" |
| `source_feed` | `source`: a source id (required, no default) · `count`: 5, or 3 to 10 | the source's name, which the dashboard read gives with the card as `source_name`; "Source feed" when the source no longer exists at all |
| `source_health` | `count`: 5, or 3 to 10 | "Failing sources" |

`L2-102` names the made titles only through `L2-100` AC2 and AC5. The metric names are "New
articles", "Articles published", "Needs review", "Failing sources", "Upcoming events", "API
requests" and "Failed runs"; the windows read "24 hours", "7 days" and "30 days". Journey 27
settled the titles of `latest_articles` and `source_feed` (decision 22 of L2.md). A removed
source keeps its name (removal is a mark, `RemovedAt`), so a `source_feed` card whose source
was removed keeps its title.

The region of the default "Next event" is `any` (journey 26). "Toronto & GTA" was not a seeded
region: the seed has the municipalities and `gta` ("Greater Toronto Area"), and an event in
Toronto carries `toronto`, so a card filtered on `gta` would almost never show one. A region
setting matches one region's slug exactly; `L2-100` AC2 was corrected to "any region".

**Frontend — `frontend/projects/admin`**

- **`AddCardDialog`** (`pages/dashboards/add-card-dialog/`) — CDK Dialog in two steps. Step 1,
  "Add a card" / "Choose what the card shows on <dashboard>.", lists the eight types as a
  `ChoiceGrid` of `ChoiceCard`s, each with its name and one line ("Latest event — One event: the
  next to start, or the newest collected.", …, "Failing sources — Sources that are failing, with
  the open issue on each."), and "Cancel" / "Next" (`L2-103` AC1). Step 2, "Add a card · <type
  name>" with the type's line as lead, shows `CardSettingsForm` with the defaults and the size
  `small`, and "Back" / "Add card". "Add card" enqueues the card through the Arrange cards
  design's `DashboardSaveQueue` and waits, busy ("Adding card…", every field disabled), closing
  once it is saved ([ADR 0023](../../../adr/0023-card-dialogs-save-before-they-close.md)). It
  shows the danger alert "This dashboard is full" / "A dashboard holds up to 24 cards. Remove a
  card, or add this one to another dashboard." on `card_limit`, and on any other failure the
  Configure card dialog's "The card wasn’t saved" / "Keryx couldn’t save it just now. Your
  settings are still here; try again."; a `412` closes it and the page shows the conflict.
- **`ConfigureCardDialog`** (`pages/dashboards/configure-card-dialog/`) — "Configure
  “<title>”", lead "Changes apply to this card only; only its data is read again.", the same
  form holding the card's values, and "Cancel" / "Save card" ("Saving card…" while busy). It
  opens from "Configure…" in the card's menu and from a removed source's "Configure card", and
  sends its `configure` change as Add card does, waiting for the answer. On another failure: "The
  card wasn’t saved" / "Keryx couldn’t save it just now. Your settings are still here; try
  again."
- **`CardSettingsForm`** (`pages/dashboards/card-settings-form/`) — built from `CARD_CATALOGUE`
  for one type: "Title" (`Field` and `Input`, hint "Optional. Left blank, the card is called
  “<made title>”.", following the settings as they change); each setting as a `Select`, as the
  mocks draw every one, in the catalogue's order with its default first; region options from
  `DASHBOARDS_API.regions()` after "Any region", category options from `ARTICLE_CATEGORIES` by
  their names after "Any category", source options from `DASHBOARDS_API.sources()` (the first 100 the
  catalogue lists, the most one page holds; a larger catalogue needs a searchable picker, which
  no mock shows, and waits for one); and "Size" as `ChoiceCard`s "Small 1 × 1" … "Full width
  4 × 1". The labels are "Order", "Range", "Number of events" (of articles, of items, of
  sources, by type), "Region", "Category", "Status", "Metric", "Window", "Show" and "Source"; a
  metric counted now offers no Window.
  It validates with `cardSettingsValidation` before sending: an invalid title shows the alert
  "Check one field" with a link to the field and the message "Enter a title of 1 to 60
  characters, or leave it blank."; a source feed with no source "Choose a source."; a
  `card_config_invalid` answer marks the setting it names with "This choice is no longer
  available. Choose another." and the dialog stays open (`L2-103` AC6). The Add card and
  Configure card mocks show the "Status" setting `L2-102` gives `events_list` (journey 28 added
  it).
  Both dialogs keep the form's values in one `CardFormState` (`card-settings-form/
  card-form-state.ts`, signals for type, title, settings and size, the errors and the summary),
  and read the choices through `CardChoices`, provided on the dialog: the regions and sources
  come from `DASHBOARDS_API`, so the dashboards screen loads no Sources client and the initial
  bundle does not grow (journey 28).
- **`CardHost`** (`pages/dashboards/card-host/`) — one per card, in its saved order. It renders
  `DashCard` with the card's title, `data-size`, `aria-labelledby` its heading and the menu
  "Options for <title>" (from journey 28, [ADR 0021](../../../adr/0021-dashboards-arrive-across-six-journeys.md)),
  so the grid's shape is final before any data arrives (`L2-106` AC2). It watches its element
  with an `IntersectionObserver`; the first time the card is in view it imports the type's view
  module and asks `CardDataPool` for the data
  ([ADR 0018](../../../adr/0018-dashboard-cards-load-on-view-without-defer.md), `L2-106` AC6). It
  starts a 300 ms timer with `skeletonDelay()` and shows the type's skeleton, with
  `aria-busy="true"` on the card, only if no answer has come by then. It disconnects the observer,
  clears the timer and aborts its request on destroy. When a saved `configure` change gives its
  card other settings, the host reads its data again (once it has been in view): the page keys
  each grid cell by the card's id and settings, so that card's host is drawn afresh, and an answer
  to the earlier settings is dropped; a change of title or size alone reads nothing, and the
  other cards, whose settings did not change, read nothing either (`L2-103` AC4). Every type has
  a view module since journey 31, so the "Not available yet" state of ADR 0021 is gone.
- **Card view modules** (`pages/dashboards/cards/latest-event.ts`, `events-list.ts`,
  `metric.ts`, `latest-articles.ts`, `run-status.ts`, `live-feed.ts`, `source-feed.ts`,
  `source-health.ts`) — each exports `view(data, now, card): DashCardBody` (the card for its
  settings, such as the latest-event card's order in its empty words), turning the card data into
  the body `DashCard` renders, with the domain library's words. Each is imported dynamically, so
  each card type is its own lazy chunk (`L2-111` AC1). They are modules rather than components
  because the body's elements belong to the `dash-card` block, whose stylesheet is `DashCard`'s
  alone.
- **`CardDataPool`** (`dashboards/card-data-pool.ts`) — provided on the page. It runs at most 6
  card-data requests at once and queues the rest first in, first out (`L2-106` AC7). Each task
  carries its card's `AbortSignal`; a task whose card is destroyed before it starts is dropped.
  Live polls go through the same pool. The queue itself is `RequestPool` in the domain library,
  pure and unit-tested; the service only gives it the page's lifetime.
- **`DashboardsStore.cardData`** (from journey 29, which first re-creates the hosts; until then
  each `CardHost` holds its own body, `retry` is the card's own, and a configured card's host
  reads it again itself) — a map of card id to `CardView` (`state`, `body`, `reference`,
  `readAt`), so leaving and re-entering edit mode, which re-creates the hosts, reads nothing
  again. `retry(cardId)` reads one card again, and a saved `configure` change reads only that
  card (`L2-103` AC4).

**Frontend — `frontend/projects/domain`**

- **`CARD_CATALOGUE`**, **`madeCardTitle(type, settings, names)`** and
  **`cardSettingsValidation(type, values)`** — the catalogue table and its rules.
- **`formatEventStart(startsAt, endsAt, timeZone, now)`** — the start in the event's own zone:
  "Tomorrow · 7:00 AM EST" with "until 8:30 AM", "Sat, Dec 5 · 9:00 AM EST" (`L2-102`).
- **`metricChangeText(metric, value, previous, window)`** — "Up 12 on the previous 24 hours",
  "Down 3 on the previous 7 days", "No change on the previous 30 days"; the change is a signed
  number in words, and the icon is decorative (`L2-102` AC4).
- **`metricWindowLabel(metric, window)`** — "Last 24 hours", "Next 30 days" (for upcoming events),
  "Now" (for the two counts).
- **`emptyCardText(type, settings, names, nextRunAt)`** — "No upcoming events in Toronto in the
  next 7 days", "No failing sources" / "Every source responded in the last run.", "No
  collection is running · next at 12:00 PM" (`L2-106` AC4). `latest_event` reads "No upcoming
  events" (ordered next to start) or "No events collected yet" (newest collected), with
  "Events show here as Keryx collects them from its sources." A metric is never empty: zero is
  a number. `events_list` reads "No upcoming events in <region> in the next <range>" ("in <region>"
  only for one region, by the name the answer gives) with the latest-event card's sentence;
  `latest_articles` "No articles yet", "No articles need review", "No published articles yet" or
  "No hidden articles", by its status, with "Articles show here as Keryx collects them from its
  sources."; `source_feed` "No items from <source> yet" with "Its articles show here as Keryx
  collects them."; `run_status`, before any run, "No collection is running · next at <time>"
  with "Runs show here once the first collection has run."; `source_health` "No failing
  sources" with "Every source responded in the last run." (decision 22). A removed source reads
  "This card's source was removed" / "Pick another source, or remove the card.", with "Configure
  card", which opens the Configure card dialog on that card (journey 28).
- **`formatListStart(startsAt, timeZone, now)`** — an events-list item's start in the event's own
  zone, as the mock reads it: "Tomorrow · 7:00 AM", "Sat · 10:00 AM" within the next six days,
  then "Sat, Dec 12 · 10:00 AM".
- **`collectionRun(status, now)`** and **`emptyCollection(nextRunAt, timeZone)`** — the
  collection card's words, Overview's (`L2-043` AC1–AC4): the run in progress ("Current run",
  "Started 9:43 AM · 38 of 64 sources checked", with its progress) over the last one ("Last
  run", "Today, 6:00 AM · took 4m 12s" and its id), and "Next run" with its time and countdown,
  in the zone the status names. The countdown is worked out when the card is read and does not
  tick, unlike the sidebar's; a ticking card countdown, and Overview's own status card reading
  this helper, are left for a later change.
- **`failingSourceIssue(issue, now)`** — a failing source as its issue card reads it: the
  severity in words ("Error:"), the issue's title by its kind (`issueTitle`, Overview's), its
  when (`issueWhen`, in Toronto, as runs read), and `/runs?run=<id>` (`L2-045` AC2, AC3). A
  source whose issue is muted reads "Issue muted" / "Still failing" as a warning, and is not a
  link to a run.
- **`failingSourceSite(source)`** (`dashboards/list-words.ts`) — a failing source's own link
  (`L2-112` AC2, AC4): for a `site_url` that `safeHttpUrl` accepts, "Open <host>" (the host
  without `www.`, as the Sources row menu's `sourceSiteLink` reads it) opening that address in a
  new tab; otherwise, for a news query or any other address, "Find in Sources" opening
  `/sources?kind=<source_kind>` in the app, where failing sources are listed first (`L2-062`
  AC1, AC4). It returns `{ text, detail, href, external }`; `detail` is what a screen reader hears
  after "Find in Sources" (": Toronto church fitness"), so each such link names its source. **`emptySourceHealth()`**, **`emptySourceFeed(source)`** and **`sourceRemoved()`** give
  the words above.
- **`safeHttpUrl(url)`** — reused: a source link renders only for `http` or `https`
  (`L2-102` AC7).

**Frontend — `frontend/projects/components`**

- **`DashCard`** (`dash-card`) — renders, from a `DashCardBody` union, each type's body with the
  mock's elements: `__event-title` (three lines, then an ellipsis, with the whole title as the
  link's name), `__facts`, `__fact`, `__foot`, `__value`, `__change`, `__items`, `__item`,
  `__item-title`, `__item-meta`, `__feed-item`, `__time`, `__run`, `__run-next`, `__live`; and the
  states `__state`, `__state-title` (error with Reference and "Try again"; empty; source removed
  with "Configure card") and `__skeleton`. Source text is bound as text, never as HTML, and an
  external link opens in a new tab with `rel="noopener noreferrer"` and the visually hidden
  "(opens in a new tab)" (`L2-102` AC7). The `run_status` body is the Overview status card's words in the card's own
  parts (`__run`, `__run-icon` with `data-tone`, `__eyebrow`, the headline, the meta with the
  run's id in mono, and `__run-next`; a run in progress adds `Progress`), since another block's
  classes are not the card's to style; and `source_health` composes `IssueCard`, whose link to
  the issue's run is emitted as `navigate` for the app's router, and gives each card its source's
  own link as the issue card's `site` ([ADR 0027](../../../adr/0027-an-issue-card-can-carry-a-second-link.md)).
  The live feed's item title is a link as a list item's is (`L2-112` AC1).
- **`IssueCard`** (`issue-card`) — gains an optional `site` input (`IssueCardSite`: `{ text,
  detail, href, external }`).
  Without it the card is unchanged: one `<a class="issue-card">` to its run, or a `<div>`.
  With it, the card is a `<div class="issue-card">` holding the run link `__main` and, after it,
  the footer `__foot` with the source link `__site`; the two are siblings, never nested. The run
  link stretches over the whole card through its `::after`, so a click anywhere but the source
  link still opens the run, and `__site` sits above it. An external `site` opens in a new tab with
  `rel="noopener noreferrer"` and the visually hidden "(opens in a new tab)"; an internal one is
  emitted as `navigate`, as the run link is. Both targets are at least 44 × 44 px by a coarse
  pointer (`L2-110` AC4). A list item (`__items`,
  `__item`, `__item-title` clamped to two lines, `__item-meta`) links its title to its http(s)
  URL in a new tab, and a latest article shows its status as a `Badge` in words. The event's source link is `__link`, the card's own link style (the mocks first
  borrowed `section-head__link`, another block's class).
- **`ChoiceCard`**, **`ChoiceGrid`**, **`Segmented`**, **`Select`**, **`Field`**, **`Input`**,
  **`Alert`**, **`Badge`**, **`Skeleton`**, **`Btn`** — reused.

**Frontend — `frontend/projects/api`**

- **`DashboardsApi.cardData(id, cardId, signal)`** resolving to `CardData`, a union on `type`
  with `card_id`, `state` (`ready`, `empty` or `source_removed`) and `read_at`, and one field per
  type: `event`, `events` (with `region`), `metric`, `articles`, `run`, `feed`, `items` (with
  `source`) or `sources`. `DashboardCard.source_name` is the name of a `source_feed` card's
  source, given by the dashboard read for that type alone.

**Admin API — `Keryx.Api`**

- **`AdminDashboardCardsController.GetData(id, cardId)`** — `GET
  /admin/v1/dashboards/{id}/cards/{cardId}/data`. It takes no query parameter (`L2-106` AC1) and
  sends one `GetCardData`. Its route is recorded as its template, and no log, metric or span
  carries the card's settings, its data or the staff member's name (`L2-108` AC5), which the
  existing `TelemetryRedactionProcessor` and ASP.NET Core instrumentation already ensure for
  admin routes.

**Application — `Keryx.Application/Dashboards`**

- **`CardSettingsRules`** — used by the `AddCard` and `UpdateCard` validators: an unknown type is
  `400` `card_type_unknown`; a value outside its list, a setting the type does not take, a region
  or category that does not exist, or a source that does not exist or is removed, is `400`
  `card_config_invalid` with the extension `setting` naming the catalogue's setting (for a setting
  the type does not take, `settings`), never echoing a value the caller sent (`L2-102` AC1).
- **`GetCardData(id, cardId)`** / **`GetCardDataHandler`** — loads the caller's dashboard and card
  (`404` `dashboard_not_found` or `card_not_found`), picks the reader for the card's type from
  `ICardDataReader` registrations, and returns `CardDataDto` with `read_at` from `TimeProvider`.
  Each list is bounded by the card's count, never more than 10 items, and a metric is one number
  and its previous value (`L2-106` AC5).
- **Readers** (`Keryx.Application/Dashboards/Cards/`, one `ICardDataReader` each):

| Reader | Reads | Answer |
|---|---|---|
| `LatestEventReader` | `Events` in the region and category; `published` (the linked article published, `L2-016`) or any status. `next_to_start`: earliest start whose end, or start when it has no end, is not past; `newest_collected`: latest first-seen provenance (`L2-102` AC3) | `event`: `id`, `title`, `starts_at`, `ends_at`, `time_zone`, `place`, `region` (the region's name), `category` (its article's category name, or `null`), `organization` (a name, or `null`), `source_name`, `source_url` and `first_seen_at` (where and when it was first seen); `null` and state `empty` when none matches |
| `EventsListReader` | `Events` starting from now to now plus the range, soonest first, at most `count`, by the region, category and status as `LatestEventReader` reads them | `events`: `id`, `title`, `starts_at`, `time_zone`, `place`, `source_url`; `region`: the region's name, or `null` for `any` |
| `MetricReader` | One count for the window ending now and one for the window before (see below) | `metric`: `name`, `value`, `previous` and `window` (both `null` for the two counts now) |
| `LatestArticlesReader` | `Articles` by status, region and category, newest `ListedAt` first, at most `count` | `articles`: `id`, `title`, `organization`, `region`, `status`, `listed_at`, `url` |
| `RunStatusReader` | Sends `GetOverviewStatus`, the read Overview uses (L2-043), so both screens agree | `run`: the `OverviewStatusDto`; state `empty` when it has no last and no current run |
| `LiveFeedReader` | Live cards design | `feed` |
| `SourceFeedReader` | The source's `Articles` by `ListedAt`, newest first, at most `count`; a removed or missing source gives `source_removed` (`L2-102` AC6) | `source`: `id`, `name` (`null` once missing); `items`: `id`, `title`, `listed_at`, `url` |
| `SourceHealthReader` | `Sources` not removed whose health is `Failing` (those the `failing_sources` metric counts), each with its most severe open `RunIssue` (muted and closed ones are not open), ordered as `ListOpenIssues` orders, sources with no open issue last by name, at most `count` | `sources`: `source_id`, `source_name`, `source_kind` (`rss`, `website`, …, `news_query`), `site_url` (the source's address when it is an absolute `http(s)` URL, `null` for a `news_query`, which has no site), `issue` (`id`, `run_id`, `severity`, `kind`, `consecutive_runs`, `since`, or `null` when its issue is muted, shown as "Issue muted") |

- **Item links** (`L2-112`, decision 27 of L2.md) — every item a card lists carries the address
  its information came from, so staff can open the original page. Nothing is invented: each link
  is stored provenance (`L2-010`).

| Card | Field | Where it comes from |
|---|---|---|
| `latest_event`, `events_list` | `source_url` | the event's first provenance entry (`EventProvenance.Url`), the page the collection first found it on |
| `latest_articles`, `source_feed` | `url` | the article's canonical link (`Article.Url`), the page it was fetched from |
| `live_feed` | `url` | during a run, the staged row's `StagedArticle.Url`; after it, the published article's `Article.Url`, the same canonical link (Live cards design, ADR 0026) |
| `source_health` | `site_url` | the source's `Address` when it is an absolute `http(s)` URL; `null` for a `news_query`, whose address is query text |

  Each reader keeps only records whose link starts `http://` or `https://` (`WebLinks.Http` and
  `WebLinks.Https` in `Keryx.Application/Dashboards/Cards/`, tested with `StartsWith`, a `LIKE`
  on PostgreSQL), in the query and before its count is taken, so a
  card's data never carries an item without a link (`L2-112` AC3). Ingestion already refuses any
  other link (`L2-023` AC5), and canonical links have a lower-case scheme, so with stored data
  nothing is left out; the filter makes the guarantee hold for any data. A source whose address
  is not an absolute `http(s)` URL (`WebLinks.IsWeb`) gets `site_url: null`, as a news query does. The fields are added to the admin
  API only, documented in OpenAPI; nothing is renamed or removed, and the consumer API (`/v1`)
  is unchanged (`L2-108` AC6).

- **Metrics** — `new_articles`: articles first collected in the window. `api_requests`: the sum
  of `ApiUsageHours.Requests` in the window. `failed_runs`: collection runs that ended `failed` in
  the window. `failing_sources`: sources failing now. `upcoming_events`: events starting in the
  next window, against those that started in the window before ("Up 4 on the previous 30
  days"); like every event a card shows, only served events count (`ServedRecordFilters`).
  `articles_published`: articles first collected in the window that are published now, which
  needs no history of decisions. `needs_review`: articles needing review now. The two counts
  take no window and have no previous value: the card reads "Now" and shows no change
  (`L2-102` AC4, corrected; the mock's "Up 2 since this morning" would need a history of
  statuses Keryx does not keep). The answer's `previous` and `window` are then `null`.
- **`GetDashboard`** — gives each `source_feed` card its source's name (`source_name`, one query
  for the dashboard's sources), so the card's made title is known before its data is read; the
  field is written for that type alone.
- **Every type has a reader** since journey 31 (`LiveFeedReader`, Live cards design), so
  `501` `card_type_unavailable` (ADR 0021) is no longer answered or documented.
- **States** — `empty` when the reader finds nothing; `source_removed` when a `source_feed`
  card's source is removed; any other answer is `ready`. An error is the ProblemDetails of the
  request, and the client shows "This card didn’t load" / "The rest of the dashboard is
  unaffected." with "Reference req_…" and "Try again" (`L2-106` AC3).

**Endpoint**

| Endpoint | Request | Success | Errors (`code`) |
|---|---|---|---|
| `GET /admin/v1/dashboards/{id}/cards/{cardId}/data` | — | `200` `CardDataDto` | `404` `dashboard_not_found`, `card_not_found` |

**Performance** — every reader is one or two indexed queries bounded by 10 rows (50 for the
live feed, ADR 0026) or one count;
the nine default cards answer within `L2-086`'s limits against the fixture (`L2-111` AC4). The
indexes on `Events (StartsAtUtc)` and `Articles (ListedAt)` the readers need are checked when
the readers are built; any missing index is added by the readers' migration.

**Screen states taken from the mocks** — `pages/dashboards/default`, `card-states`, `loading`;
`dialogs/add-card/default`, `settings`, `invalid`, `busy`, `failed`; `dialogs/configure-card/*`.
The mocks' category options were first not the six categories of `L2-015`, nor their regions the
seeded ones; journey 28 aligned both with the catalogue.

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a
level-1 (L1) requirement, cited by identifier. Their acceptance criteria are in
[L2.md](../../../specs/L2.md).

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-102` | `L1-025` | Card types and their settings — A card shows one kind of data, chosen from a fixed catalogue, narrowed by settings from a fixed list of values. Staff configure; they never write a query. |
| `L2-106` | `L1-025` | Card data and card states — Each card loads its own data, bounded, and shows its own loading, empty and error states, so one card failing leaves the rest of the dashboard working. |
| `L2-108` | `L1-025` | Dashboards admin API — Dashboards are served by the admin API, under the staff policy, documented and bounded like every other admin endpoint. |
| `L2-112` | `L1-025` | Every card item links to its source — Every item a dashboard card lists links to the page its information came from, on every card type that lists items, always. |

## Diagrams

### System context

Staff read their cards in Keryx. Every card shows data Keryx already holds; a card never
fetches from a source (decision 19 of L2.md).

![C4 system context for card data](diagrams/c4-context.png)

### Containers

Keryx Admin asks the admin API for each card's data by its ids alone. The Keryx API reads the
card's saved settings and the records from the Keryx database, which the Keryx Worker fills.

![C4 container view for card data](diagrams/c4-container.png)

### Components

`CardHost` loads its card's view module and data when the card is first seen, through
`CardDataPool`. On the server, `GetCardDataHandler` picks one reader per card type.

![C4 component view for card data](diagrams/c4-component.png)

### Class structure

`CardCatalogue` validates settings into `CardSettings`; each `ICardDataReader` turns a card into
`CardDataDto`. On the client, a view module turns `CardData` into the `DashCardBody` that
`DashCard` renders.

![Class diagram for card data](diagrams/class-structure.png)

### Behaviour — load the cards of a dashboard

Cards in view load first, at most 6 at a time; a slow card shows its skeleton after 300 ms; a
failed card shows its own error; a card below the fold loads when scrolled into view.

![Sequence diagram for loading the cards of a dashboard](diagrams/sequence-load-cards.png)

### Behaviour — add a card through the catalogue

The dialog offers the eight types and their settings; the server validates the settings against
the catalogue, refusing anything else, and the new card loads its data.

![Sequence diagram for adding a card](diagrams/sequence-add-card.png)
