# 0018. Dashboard cards load when seen, through an IntersectionObserver, not `@defer`

## Status

Accepted, 28 November 2026 (journey 26 built loading on view and the pool). Proposed in the Dashboards detailed designs (L2-106, L2-111). Amended 29 November 2026 by [ADR 0024](0024-edit-layout-attaches-drag-and-drop-to-the-grid-shown.md) (journey 29).

## Context

L2-106 AC6 asks that a card below the visible area load its code and data when it comes into
view, naming `@defer (on viewport)`. L2-111 AC1 asks that the Dashboards screen, each card type
and the drag-and-drop code be lazy chunks, and that the initial total be no larger than before
the feature.

`@defer` is Angular's established way to do this, and AGENTS.md prefers it. It has been measured
three times in this workspace (`docs/lessons-learned.md`, journeys 11 and 13; Overview design):
the first `@defer` anywhere in the app moves its runtime into `main` and grew the initial total
by 6.6 kB, 8.6 kB and from 254.19 kB to 262.75 kB, past the budget. Every screen so far has kept
its deferred content eager for that reason. L2-111 AC1 forbids that growth outright.

The behaviour L2-106 asks for, not the syntax, is the requirement: a card's code and its data are
fetched only when it is first seen.

## Decision

- `CardHost`, the admin-app component that holds one card, watches its own element with one
  `IntersectionObserver` (threshold 0, no root margin). The first time the card intersects the
  viewport, it imports the card type's view module (the code that turns that type's data into
  what the card shows) with a dynamic `import()`, so each type is its own chunk; then it asks the
  store for the card's data. The card's markup stays in the library's `DashCard`, whose
  stylesheet owns every `dash-card` element.
- The same observer reports when the card leaves and re-enters view, which the live-card
  schedule uses to suspend and resume polling (L2-107 AC6). The observer is disconnected in
  `DestroyRef.onDestroy`.
- Until it is seen, a card renders its frame (`dash-card` with its heading, menu and saved size)
  and an empty body, so the grid neither shifts nor changes its reading order.
- The edit-layout module, which carries the CDK drag-and-drop code, is imported the same way when
  "Edit layout" is first pressed, and attaches to the grid already shown (ADR 0024).
- The first slice that builds `CardHost` reads the initial total against the base with
  `--stats-json`. If the observer wrapper or the dynamic imports grow `main`, the growth is
  recorded and removed before the slice merges.

## Consequences

- L2-106 AC6 is met in behaviour without the `@defer` runtime; its parenthetical
  "`@defer (on viewport)`" is a means, and the requirement should name the behaviour only. The
  correction is proposed to the requirement's owner.
- The acceptance test proves the behaviour, not the syntax: with a 360 px viewport, the request
  for a card below the fold is absent until it is scrolled into view, and the card type's chunk
  is requested only then.
- When a slice pays for `@defer` for another reason, `CardHost` should move to
  `@defer (on viewport)` and this ADR is superseded.
