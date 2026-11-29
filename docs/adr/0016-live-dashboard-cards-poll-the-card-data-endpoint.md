# 0016. Live dashboard cards poll the card-data endpoint

## Status

Accepted, 28 November 2026 (Dashboards detailed designs, L2-107); built in journey 31.
Amended by [ADR 0026](0026-the-live-feed-reads-its-50-newest-items-at-their-staged-time.md):
a live feed reads its 50 newest items, not 10, so none it should hold is missed between reads.

## Context

L2-107 asks that a `live_feed` card show each article or event a running collection stores within
5 seconds, that a `run_status` card show a run start, progress and end within 5 seconds, that a
`metric` card be read again every 60 seconds, and that the other cards be read again when a run
ends. A live card can be paused, and it makes no update request while its tab is hidden or it
is scrolled out of view.

Three transports were weighed: polling the card-data endpoint of L2-106, Server-Sent Events
(SSE) from the Keryx API, and a WebSocket.

- The collection runs in the Keryx Worker; the admin app talks only to the Keryx API. The two
  processes share nothing but the database. A push channel from the API would itself have to
  learn of each stored item by polling the database, or by a broker (PostgreSQL
  `LISTEN`/`NOTIFY`, a message bus) that Keryx does not have.
- Overview and Runs already follow a run by polling, no more often than every 3 seconds, through
  the shell's `CollectionWatcher` (L2-043, L2-058). The 5-second limit of L2-107 leaves room for
  a 3-second interval and the request's own time.
- A browser keeps at most 6 HTTP/1.1 connections per origin. One long-lived SSE stream per live
  card would hold connections that the 6 card-data requests of L2-106 AC7 need.
- The test rules forbid real time and real networks: a fake clock drives every schedule. A poll
  is a timer and a request, which `FakeTimeProvider` on the server and a fake clock in the
  browser drive deterministically. A stream adds reconnection and back-pressure cases to every
  suite.
- L2-106 AC1 fixes the data request: the card's ids, with no query of its own. Polling it keeps
  one read path for first load, retry and update.

## Decision

- A live card is read again by `GET /admin/v1/dashboards/{id}/cards/{cardId}/data`, the same
  endpoint that loads it. There is no SSE or WebSocket endpoint.
- `live_feed` and `run_status` cards are read no sooner than 3 seconds (`LIVE_POLL_MS`) after
  their last answer, while visible, in a visible tab and not paused. While the shell's
  `CollectionWatcher` follows a run, a `run_status` card renders the watcher's reads of that run
  and makes no request of its own, so the run is read by one poll at a time.
- A `metric` card is read every 60 seconds (`METRIC_POLL_MS`). The other five types are read once
  when `CollectionWatcher` reports that a run has ended.
- Each poll waits for the previous answer before arming its timer, so a slow API never stacks
  requests, and every poll goes through the dashboard's pool of at most 6 requests in flight.

## Consequences

- A dashboard with one visible `live_feed` and one visible `run_status` card makes at most two
  requests every 3 seconds while staff watch it, and none while the tab is hidden.
- The worker needs no change of transport. The store stage already saves once per source, so a
  stored item is readable within one poll of its source finishing. The time each item was staged
  is added to `StagedArticle` for the feed (Live cards design).
- A `live_feed` read returns its 50 newest items, as many as the card holds (ADR 0026), so the
  items stored between two reads all reach the card; the summary announcement counts the items
  new to the card.
- If Keryx later gains a broker, or many staff watch dashboards at once, SSE from the API becomes
  the better choice; this ADR is then superseded and the 6-connection budget measured again.
