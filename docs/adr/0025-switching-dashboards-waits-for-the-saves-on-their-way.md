# 0025. Switching dashboards waits for the saves on their way, and nothing warns

## Status

Accepted, 29 November 2026 (journey 30, staff keeps named dashboards). Settles the open question
of the Keep named dashboards design: whether to warn when the screen is left with saves pending.

## Context

Every change to a dashboard is saved as it is made, one request at a time, through the screen's
save queue (Arrange cards design, L2-105 AC1, AC4). Each request is sent with the version of the
dashboard as last saved, which the queue reads from the store when the change's turn comes. The
Arrange cards design already decided that leaving the screen does not warn: the queue holds more
than the change in flight only for the length of a request, no mock shows a warning, and a change
still waiting when the screen is destroyed is sent no further.

Journey 30 adds the switcher (L2-100 AC7) and New dashboard, Delete and Back between
dashboards. `dashboards/:id` is one route, so the Angular router keeps the same routed
`Dashboards` component, and the same store and queue, when only the id changes. A change made on
"My dashboard" and still waiting when "Events desk" opens would then be sent with Events desk's
id and version: the wrong dashboard would change, or the save would fail as a conflict on a
dashboard the person never touched.

Two other ways were weighed. A confirmation dialog ("Your changes are still saving") would ask a
question the person cannot usefully answer, since the save finishes on its own within a request's
time, and no mock or requirement draws it. Tagging each change with its dashboard and keeping
each dashboard's last saved version would let the queue finish saves for a dashboard no longer
shown, but it doubles the queue's state for a window of one request and would show its failure
notice over another dashboard.

## Decision

- **Nothing warns.** Leaving the screen, or switching dashboards, with saves on their way shows
  no confirmation. This keeps the Arrange cards design's rule and needs no new mock.
- **Switching waits for the saves on their way.** The `dashboards/:id` route has a
  `canDeactivate` guard that asks the screen, and the screen answers once its save queue is
  empty: the header reads "Saving…" until then, and the other dashboard opens as soon as it reads
  "Saved". The router runs a reused route's `canDeactivate` when its parameters change, so the
  guard covers the switcher, New dashboard, Delete and the browser's Back and Forward alike. A
  save that fails meanwhile still shows its danger notice before the other dashboard opens.
- **Leaving the screen waits the same way.** The same guard runs when Dashboards is left for
  another screen, so a change already made is saved rather than dropped. The admin app sets no
  timeout of its own on a request (`readJson`); a save that never answers is ended by the
  browser's network timeout, fails as any request that never reached the API does, and the guard
  then lets the navigation go.
- **Deleting waits too.** "Delete dashboard" in its dialog waits for the same queue before it
  sends the delete, so a save on its way is never sent to a dashboard that is gone.
- **Edit mode ends when another dashboard opens**, so the drag of one dashboard is never
  attached to another's grid (ADR 0024).

## Consequences

- No change is sent to the wrong dashboard, and the save queue keeps one dashboard's state.
- A person who switches while a save is on its way waits for that one request; the switcher's
  choice is not lost, and the address changes once the other dashboard opens.
- The guard is a small inline function in the lazy shell routes, which `main` does not load; the
  initial total does not change.
- The Arrange cards design's "a change still pending when the screen is left is sent no further"
  becomes "the screen is left once its pending changes are saved".
