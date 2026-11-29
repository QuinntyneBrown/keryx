# Dashboard states, access and memory

## Overview

The Keryx Dashboards screen is opened on phones and wide monitors, by pointer, touch and
keyboard, and it may stay open for an hour while a collection runs. This feature fixes how the
screen looks while it waits, when it is empty, when it fails and when a dashboard is not the
viewer's; how its grid and header behave at each viewport class; how assistive technology reads
it; and how it stays light in the initial bundle and in memory.

**viewport class** — width band the requirements test at: XS from 360 px, SM from 576 px, MD from
768 px, LG from 992 px, XL from 1200 px (decision 13 of [L2.md](../../../specs/L2.md))

**page state** — what the screen shows in place of a dashboard: `loading`, `empty`, `error` or
`not_found`; a conflict is not a page state but a warning shown over the dashboard (Arrange
cards design)

**initial bundle** — JavaScript and CSS the browser downloads before the first screen renders,
held to the budget of `L2-088`

**lazy chunk** — bundle downloaded only when its content is first needed

**heap sweep** — on-request Playwright spec that opens and leaves a screen repeatedly, collects
garbage and compares heap sizes (`L2-089`)

The screen's states follow the shared page states of `L2-073`: a dashboard slower than 300 ms
shows the header and card skeletons in the dashboard's saved sizes; a dashboard with no cards
says so with "Add card"; a failed request shows "Dashboards didn't load" with "Try again"; and a
dashboard id that is not the viewer's shows "Dashboard not found", exactly as one that does not
exist. Card-level states belong to the Card catalogue and data design.

The grid's columns come from CSS alone, so the saved order is the order of the DOM, of Tab and of
the screen reader at every width. The screen, its dialogs, each card type and the drag-and-drop
code are lazy chunks, and everything a card acquires is released with it.

## Description

**States — `Dashboards` page and `DashboardsStore`**

- **Loading** (`L2-109` AC1) — `open(id)` sends the list and the dashboard requests in parallel
  and starts `skeletonDelay()` (300 ms). If the dashboard has not arrived by then, the page body
  carries `aria-busy="true"`, the header shows the name from the list, and the grid shows one
  `DashCard` skeleton per card in the sizes the list's `DashboardSummary.sizes` gives, so nothing
  shifts when the cards arrive. A requirement gap follows: before any answer the saved sizes are
  unknown. When the list has not answered either, the skeleton is the nine sizes of the default
  layout, and the page may shift for a dashboard of another shape (`pages/dashboards/loading`).
  Journey 26 confirmed this answer: the list answers first on every visit (`/dashboards` reads it
  to find the default), so the fallback is used only when the dashboard is opened by its address
  and the list is the slower of the two.
- **Empty** (`L2-109` AC2) — a dashboard with no cards renders `Empty` with "This dashboard has
  no cards yet", "Add cards for the events, numbers and feeds you watch." and "Add card"
  (`pages/dashboards/empty`). "Add card" arrives with the Add card dialog in journey 28 (ADR 0021).
- **Error** (`L2-109` AC3) — when the dashboard request fails, `Empty` with `tone="error"` reads
  "Dashboards didn't load", "Keryx couldn't reach its API just now. Collection keeps running on
  schedule; only this screen is affected. Try again, and if it keeps failing, send the reference
  below to whoever runs Keryx.", "Reference req_…", "Try again" and "Go to overview"; "Add card"
  is `aria-disabled="true"` once it exists (`pages/dashboards/error`, `L2-073`). "Try again" repeats both
  requests, and the error stays until both answers are in (Overview design's rule).
- **Not found** (`L2-109` AC4, `L2-100` AC5) — on `404` `dashboard_not_found` the page shows the
  caption "Dashboards", "Dashboard not found", "This dashboard doesn’t exist, or isn’t yours",
  "Dashboards belong to the staff member who made them. Yours are listed in the switcher." (the
  second sentence from journey 30, with the switcher; [ADR 0021](../../../adr/0021-dashboards-arrive-across-six-journeys.md))
  and "Open my default dashboard", which calls `openDefault()` (`pages/dashboards/not-found`). The
  document title stays "Dashboards · Keryx", so the address reveals nothing more than the page.

**Viewports, touch and keyboard** (`L2-110`)

- **Grid** — `Bento` takes 1 column below 768 px, 2 from 768 px and 4 from 1280 px, with the
  spans of `L2-104` from `data-size`, and `grid-auto-flow: row dense` (AC1). The design system's
  switch points (768 and 1280 px) stay where the mocks put them; at the five classes and at 1024
  and 1280 px the expected columns are XS 1, SM 1, MD 2, LG 2, 1024 px 2, XL (1200 px) 2 and
  1280 px 4. The page never scrolls horizontally; card text wraps, and an event title wraps to
  three lines and then ends in an ellipsis, its full title being the link's accessible name.
- **Header** — at XS and SM the switcher is full width above "Add card", "Edit layout" and "More",
  which wrap within the viewport (AC2). `PageHeader`'s actions slot takes the switcher first.
- **Semantics** — each card is a `section` with `aria-labelledby` its `h2` title, so it is a
  region named by its title; its menu button is "Options for <title>"; the grid is labelled
  "<dashboard name> cards" (AC3). Tab follows the DOM, which is the saved order.
- **Touch** — on a coarse pointer the card menu button, grip, resize corner and card links are at
  least 44 × 44 px, from the design system's `@media (pointer: coarse)` rule (AC4).
- **Motion** — with reduced motion preferred, moving, resizing and new feed items have no
  transition or animation, from the design system's `prefers-reduced-motion` rule; the drag
  itself has no animation (AC5, ADR 0024).
- **Dark theme** — every card type reads tokens by role, never hex, so text, numbers, statuses
  and the focus ring meet `L2-092` in both themes (AC6); the accessibility sweep checks each card
  type in the dark theme.
- **Live status** — the page keeps one visually hidden polite `role="status"` region for
  announcements (size changes, live summaries), and the header's "Saving…" / "Saved" is its own
  `role="status"` text.

**Lazy chunks and the initial bundle** (`L2-111` AC1)

- The route loads `pages/dashboards/dashboards` with `loadComponent`; each dialog
  (`NewDashboardDialog`, `RenameDashboardDialog`, `DeleteDashboardDialog`, `AddCardDialog`,
  `ConfigureCardDialog`) is imported with `@angular/cdk/dialog` when first opened, as Sources
  does; each card type's view module is imported by `CardHost` when the card is first seen; and
  the edit-layout module (`startEditLayout`), Pointer Events with no CDK or RxJS, is imported
  when edit mode first starts and attaches to the grid shown ([ADR 0024](../../../adr/0024-edit-layout-attaches-drag-and-drop-to-the-grid-shown.md)).
- No `@defer`, no style binding and no `[class.name]` binding is used: each grew `main` when first
  used in this workspace ([ADR 0018](../../../adr/0018-dashboard-cards-load-on-view-without-defer.md),
  [ADR 0013](../../../adr/0013-the-row-menu-uses-the-cdk-overlay-without-the-cdk-menu.md)). Sizes
  are `[attr.data-size]`; modifiers are `[attr.class]`.
- Each slice reads the initial total after its build and diffs `--stats-json` against the base;
  the total stays no larger than before the feature and within `L2-088`'s budget. The only shell
  change is one `kx-nav-link` and one icon.

**Memory** (`L2-111` AC2, AC3)

- Everything is provided on the routed `Dashboards` component: `DashboardsStore`,
  `DashboardSaveQueue`, `CardDataPool`, `LiveCardScheduler` and `FeedAnnouncer`. None is
  `providedIn: 'root'`, so leaving the screen releases them with their signals.
- Every acquisition is released by its owner through `DestroyRef.onDestroy`: each
  `AbortController` (store, pool, save queue), each timer (skeleton delay, polls, announcement),
  each `IntersectionObserver` (one per `CardHost`), the `visibilitychange` and Escape `keydown`
  listeners, the edit-layout module's drag refs and resize-corner pointer listeners, the `CollectionWatcher` subscriptions (removed
  through the `destroyRef` it takes), and each CDK Dialog ref, closed before navigating.
- What grows is bounded: at most 20 dashboards in the switcher, 24 cards, 10 items per list, 50 in
  a live feed buffer, 6 data requests in flight and one save in flight per dashboard.
- The heap sweep (`e2e/admin/dashboards-heap.spec.ts`, run only on request) opens and leaves the
  default dashboard 20 times, and keeps it open for an hour of fake-clock time with a running
  collection in the fixture (journey 31, with the live feed); after garbage collection the heap
  stays within 10 % of its size after the second visit or the first minute. It reads a heap
  snapshot through the DevTools protocol on `ng serve` (class names kept) and checks three things:
  no instance of the screen's `RequestPool` survives leaving, no DOM node is detached, and the
  JavaScript object heap (everything but compiled code and native records) stays within 10 %.
  V8's raw used size is recorded but not held to 10 %: it grows about 12 % over 20 visits of any
  screen, Runs included, as V8 compiles and optimises code and DevTools logs the fixture's
  requests, none of which is an object the app keeps.

**Acceptance tests** — page objects `DashboardsPage`, `AddCardDialogPage`,
`ConfigureCardDialogPage`, `NewDashboardDialogPage`, `RenameDashboardDialogPage` and
`DeleteDashboardDialogPage` in `frontend/e2e/page-objects/admin/` own every selector, using the
mocks' classes (`bento`, `dash-card`, `dash-card__title`). The shared fixture answers the
Dashboards endpoints; a new default or shared call means running the whole suite. One critical
path (`@critical`) runs in CI: open Dashboards, see the default dashboard (journey 26), add a
card (journey 28).

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a
level-1 (L1) requirement, cited by identifier. Their acceptance criteria are in
[L2.md](../../../specs/L2.md).

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-109` | `L1-025` | Dashboards loading, empty and error — The Dashboards screen has designed loading, empty, error and not-found states. |
| `L2-110` | `L1-025` | Dashboards on every viewport, by touch and keyboard — The Dashboards screen and its cards work at every viewport class, by touch and keyboard, in both themes. |
| `L2-111` | `L1-025` | Dashboards stay light — Dashboards add nothing to the initial bundle and hold a steady heap however long they are open. |

## Diagrams

### System context

Staff open their dashboards in Keryx on any device; the screen reads only the Keryx API.

![C4 system context for dashboard states, access and memory](diagrams/c4-context.png)

### Containers

The browser downloads the initial bundle once and each Dashboards chunk when it is needed; the
Keryx API answers the list and the dashboard.

![C4 container view for dashboard states, access and memory](diagrams/c4-container.png)

### Components

The route, the dialogs, the card view modules and the edit grid are separate chunks. The page
provides the store and its services, which are released with it.

![C4 component view for dashboard states, access and memory](diagrams/c4-component.png)

### Class structure

The page owns the services it provides; each one releases what it acquired on destroy.

![Class diagram for dashboard states, access and memory](diagrams/class-structure.png)

### Behaviour — open a dashboard and reach its state

The list and the dashboard are read in parallel; the page shows skeletons after 300 ms, then the
grid, the empty state, the page error or the not-found state.

![Sequence diagram for opening a dashboard and reaching its state](diagrams/sequence-open-states.png)

### Behaviour — leave the screen

Leaving the screen destroys the page, which releases every timer, request, observer and listener
of its cards and its services.

![Sequence diagram for leaving the screen](diagrams/sequence-leave-screen.png)
