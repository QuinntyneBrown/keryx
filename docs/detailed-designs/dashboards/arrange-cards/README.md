# Arrange cards

## Overview

A Keryx dashboard is a bento grid of cards that its owner shapes to what they watch (Keep named
dashboards design). This feature is how staff shape it: they add a card, configure it, remove it
with an Undo, resize it, and move it earlier or later, and every change is saved as it is made.

**bento grid** — dense CSS grid of cards in their saved order, 4 columns from 1280 px, 2 from
768 px, 1 below; later cards fill earlier gaps without changing the order read by keyboard and
screen reader

**card size** — one of `small` (1 × 1), `wide` (2 × 1), `tall` (1 × 2), `large` (2 × 2) and
`full` (4 × 1) at 4 columns, narrowed at 2 and 1 columns by the table of `L2-104`

**layout** — order and size of every card of a dashboard

**edit mode** — state of the screen, entered by "Edit layout", in which each card shows a drag
handle (grip) and a resize handle (corner), and the card menu adds "Move earlier" and "Move later"

**version** — whole number stored with a dashboard that every saved change increments; served as
the strong `ETag` `"7"` and sent back as `If-Match`

**save queue** — client-side list of changes made on screen and not yet confirmed by the API,
sent one at a time in the order they were made

There is no save button. A change shows on screen at once, the header's status reads "Saving…",
one request saves it, and the status reads "Saved". A change made from a version that is no
longer the stored one, because another tab changed the dashboard, is refused with `412`
`dashboard_conflict` and applied nowhere; the screen says "This dashboard changed in another
tab" with "Reload dashboard". Any other failure undoes that change on screen and offers "Try
again", and the other changes stay.

Each drag has a single-pointer alternative in the card menu (WCAG 2.5.7): "Size" sets any of the
five sizes, and "Move earlier" and "Move later" reorder. The drag-and-drop code (Pointer Events,
ADR 0024) arrives only when "Edit layout" is first pressed.

The feature sits in the `dashboards` subsystem between Keep named dashboards, which owns the
dashboard records, and Card catalogue and data, which owns what a card shows and the settings
form both dialogs use.

## Description

**Frontend — `frontend/projects/admin`**

- **`DashboardSaveQueue`** (`dashboards/save-queue.ts`) — provided on the `Dashboards` page with
  the store. The store's `dashboard` is the dashboard as the API last answered, with its
  `version`; the queue chains each `DashboardChange` on the one before (a promise tail) and
  counts the changes sent or waiting. A change applied at once is held beside it: `removing`, the
  ids of the cards taken off and not yet saved, which the page leaves out of the grid, and
  `arranging`, the moves and resizes not yet saved, which `cards` lays onto the saved cards in the
  order made (`arrangeCards`), so the grid shows every layout change at once. It sends the first pending change with `If-Match: "<saved.version>"` and sends the next
  only when that answer is in, so no two saves of one dashboard are ever in flight and no older
  request can land after a newer one (`L2-105` AC4). Each answer carries the whole dashboard and
  its new version, which the store shows (`saved(dashboard)`); the next change is sent with it.
  - On `412` `dashboard_conflict` it drops every pending change and sets the store's `conflict`
    flag, which the page shows as the warning alert with "Reload dashboard"; the dashboard stays
    in view behind it, and a successful `open` clears the flag (`L2-105` AC2).
  - On any other failure it drops only the failed change, so the screen shows the dashboard as
    saved with the rest, and the page notifies danger "Your change wasn't saved" with the sentence of the change ("Keryx
    couldn’t save the new size of Next event. It is back as it was.") and "Try again", which
    enqueues the same change again (`L2-105` AC3).
  - `status` is `saving` while `pending` is not empty and `saved` once it empties; the header
    renders it as text, "Saving…" or "Saved", in a `role="status"` element (`L2-105` AC1).
  - A change made in a dialog (`add`, `configure`) is not applied on screen: the dialog waits for
    its answer, busy, and shows any refusal itself; only `remove` (and journey 29's `layout`) is
    applied at once and put back on failure ([ADR 0023](../../../adr/0023-card-dialogs-save-before-they-close.md)).
    A `412` still drops every pending change and shows the conflict, and the dialog closes.
  - Its `AbortController` is aborted on destroy. Leaving does not warn: each change is sent the
    moment it is made, so the queue holds more than the one in flight only for the length of a
    request, and no mock shows a warning. Since journey 30 the route's `canDeactivate` guard
    waits until the queue is empty before the screen is left or another dashboard opens, so a
    change is never sent with another dashboard's id or version
    ([ADR 0025](../../../adr/0025-switching-dashboards-waits-for-the-saves-on-their-way.md)).
- **`DashboardChange`** — `add` (type, settings, title, size, position), `configure` (card id,
  title, settings, size), `remove` (card id), `layout` (one card moved to an index, or resized)
  and `rename` (name). Each maps to one request of the table below. A `layout` change is sent as
  every card's id and size in order, worked out when its turn comes by laying that one move or
  resize onto the dashboard as last saved, so a failed layout change is dropped without undoing
  the ones before or after it, and five quick resizes end with the last one saved (`L2-105` AC4).
  Journey 28 builds `add`, `configure` and `remove`; journey 29 `layout`; `rename` arrives with
  journey 30.
- **`Dashboards` page actions**
  - "Add card", in the header while a dashboard is shown and in its empty state, opens
    `AddCardDialog` (Card catalogue and data design). When the dashboard holds 24 cards the
    button is `aria-disabled="true"`, still focusable, described by the visible caption "A
    dashboard holds up to 24 cards", and pressing it opens nothing (`L2-103` AC3, mock
    `pages/dashboards/full`). The dialog enqueues the new card as `add` at the end and waits;
    when the answer arrives it closes, focus moves to the new card's heading (`h2` with
    `tabindex="-1"`) and the card loads its data (AC2).
  - The card menu (`Menu` "Options for <title>") holds "Configure…", the size group "Small",
    "Wide", "Tall", "Large", "Full width" as `menuitemradio` with the current one checked, and
    "Remove" (danger), each group between dividers. In edit mode it adds "Move earlier" and
    "Move later" before "Remove", `aria-disabled` on the first and the last card, still focusable,
    choosing it doing nothing (`L2-104` AC3, AC5; mock `pages/dashboards/editing-menu`). Journey
    28 gave it "Configure…" and "Remove"; journey 29 the sizes and moves ([ADR 0021](../../../adr/0021-dashboards-arrive-across-six-journeys.md)).
    `DashCard` draws the button and the menu from a `menu` input and emits the chosen item's id,
    so the library card knows no app action.
  - "Configure…" opens `ConfigureCardDialog`, whose save is a `configure` change carrying only
    that card. When it is saved the card's data alone is read again, without a page reload
    (`L2-103` AC4). The dialog stays open on `card_config_invalid`, marking the field the
    answer names (AC6).
  - A size choice enqueues a `layout` change and announces politely "Next event is now large"
    through the page's live status, a visually hidden `role="status"` (`L2-104` AC2). "Move
    earlier" and "Move later" enqueue a `layout` change with the card one place on, return focus
    to the card's options button once the grid has moved it, and announce "Next event moved to
    place 2 of 9" (AC5). A layout change that fails for another reason than a conflict is gone
    from the screen at once and notifies danger "Your change wasn’t saved" with "Keryx couldn’t
    save the new size of Next event. It is back as it was." (or "the new place of") and "Try
    again", which enqueues it again (`L2-105` AC3).
  - "Remove" enqueues `remove`, takes the card off the grid at once, moves focus to the next
    card's heading (the card before when it was the last), or, when none is left, to "Add card", and notifies "Card removed" with "Next
    event was removed from My dashboard." and "Undo". Undo, within the notification's 8 seconds
    (`L2-075`), enqueues `add` with the removed card's type, settings, title, size and former
    position, so it returns at its place once the answer gives it its new id (`L2-103` AC5,
    ADR 0023). A removal whose save fails puts the card back and notifies danger "Your change
    wasn’t saved" / "Keryx couldn’t remove Next event. It is back as it was." with "Try again".
- **Edit mode** — "Edit layout" toggles the page's `editing` signal. The button reads "Done" with
  `aria-pressed="true"` while it is on; Escape, handled by one `keydown` listener added on entry
  and removed on exit, also ends it, unless it was already used to close a card's menu
  (`L2-104` AC3). Each `CardHost` takes `editing`, which adds the moves to its menu at once, and
  `handles`, true once `startEditLayout` is attached, which it passes to `DashCard`'s `editing` so
  the grip and corner show only when they work. A notice reads "Drag a card by its grip to
  move it and by its corner to resize it, or use each card’s menu: Size, Move earlier, Move
  later. Changes save as you make them."
- **`startEditLayout(root, handlers)`** (`dashboards/edit-layout.ts`) — imported the first time
  edit mode starts ([ADR 0018](../../../adr/0018-dashboard-cards-load-on-view-without-defer.md),
  [ADR 0024](../../../adr/0024-edit-layout-attaches-drag-and-drop-to-the-grid-shown.md)), so the
  drag-and-drop code is its own chunk (`L2-111` AC1). It attaches to the grid already shown, so
  no card is drawn again and none reads its data again. It is Pointer Events, not the CDK's drag
  and drop, which grew `main` by 2.04 kB of RxJS even when imported lazily (ADR 0024). One
  `pointerdown` listener on the page's element handles both gestures, each capturing its
  pointer: a grip moved 4 px lifts its card (`data-dragging`, following the pointer by
  `--drag-x` and `--drag-y`), outlines the card under the pointer (`data-drop-target`) and,
  released there, asks the page to move the card to that place (`moved(from, to)`), which
  enqueues a `layout` change (`L2-104` AC4); a resize corner measures the grid's columns, column
  width and row height, shows the nearest size on the card while it moves
  (`nearestCardSize(columns, rows, gridColumns)`), and on release puts the card back as it was
  and asks the page for the size when it differs (`resized(index, size)`). The cards draw their
  grips and corners once it is attached, so a handle works from the moment it shows; if the
  import fails, the menus still size and move every card. Leaving edit mode or the screen
  disposes the listener and puts back a card in mid-gesture. The drag has no animation, so
  reduced motion needs no case.

**Frontend — `frontend/projects/domain`**

- **`arrangeCards(cards, change)`** — pure: the cards after one move (the card at an index, the
  others keeping their order) or one resize; a card no longer there changes nothing. The case
  table covers moving to the start, the end and the same place, resizing, and an unknown card.
- **`nearestCardSize(columns, rows, gridColumns)`** — the size whose span at `gridColumns` is
  nearest the dragged span (the sum of the column and row differences), ties going to the earlier
  of small, wide, tall, large, full.
- **`CARD_SIZES`**, **`cardSizeName(size)`**, **`sizeAnnouncement(title, size)`** and
  **`moveAnnouncement(title, place, count)`** — the sizes in order, "Full width", "Next event is
  now large", "Next event moved to place 2 of 9".

**Frontend — `frontend/projects/components`**

- **`Bento`** (`bento`, modifier `bento--editing` from its `editing` input) and **`DashCard`**
  (`dash-card`, elements `dash-card__head`, `__title`, `__grip`, `__resize`, `__body`,
  `__notice`) — the grid and the card frame. `DashCard`'s `editing` input draws the grip and the
  resize corner, pointer affordances hidden from assistive technology (their keyboard
  equivalents are the menu's items), and marks the section `data-editing`, since its
  encapsulated stylesheet cannot read the bento's modifier. A card's size is its `data-size` attribute, bound with `[attr.data-size]`; the
  column and row spans are pure CSS from the design system's stylesheet, so no style binding
  reaches the initial bundle. The design-system pages
  [`components/bento.html`](../../../design-system/components/bento.html) and
  [`components/dash-card.html`](../../../design-system/components/dash-card.html) document both
  (`L2-098` AC5).
- **`Menu`** — reused; journey 29 gives `MenuItem` a `radio` kind with `checked`
  (`menuitemradio`, `aria-checked`), `disabled` (`aria-disabled`) and a `divider` before an item,
  and makes `icon` optional (the size choices have none).
- **`Alert`** (`alert--warning` for the conflict; `alert--neutral` for the edit-layout notice),
  **`Toast`**, **`Btn`** (its `pressed` input gives "Done" `aria-pressed="true"`) — reused.

**Frontend — `frontend/projects/api`**

- **`DashboardsApi`** gains `addCard(id, card, version, signal)`, `updateCard(id, cardId,
  changes, version, signal)`, `removeCard(id, cardId, version, signal)` and `saveLayout(id,
  layout, version, signal)`, each resolving to the saved `Dashboard`. Types `NewCard`,
  `CardChanges`, `LayoutEntry` (`id`, `size`) and `CardSize`.

**Admin API — `Keryx.Api`**

- **`AdminDashboardCardsController`** (`Dashboards/AdminDashboardCardsController.cs`) — routes
  under `admin/v1/dashboards/{id}`, with the same policy, anti-forgery check, 16 KB request limit,
  `If-Match` pass-through and `ETag` answer as `AdminDashboardsController`. Bodies refuse unknown
  fields (`JsonUnmappedMemberHandling.Disallow`), answered `400` `validation_failed`, where other
  admin endpoints ignore them (`L2-083` AC5). The reason is the settings document: its keys are
  the catalogue's, and a misspelt or stale field (`titel`, a setting renamed) dropped in silence
  would save a card other than the one staff configured and answer as if it had worked. Refusing
  it is what lets the answer name what was wrong. Over-posting, `L2-083` AC5's concern, cannot
  happen either way, because no body type has a field the endpoint does not expose; the other
  admin endpoints are unchanged.

**Application — `Keryx.Application/Dashboards`**

- **`DashboardAccess.LoadForChangeAsync(id, ifMatch)`** — loads the caller's dashboard with its
  cards (`404` `dashboard_not_found` otherwise). A missing `If-Match` throws
  `IfMatchRequiredException` (`428` `if_match_required`); a value other than the stored version
  throws `DashboardConflictException` (`412` `dashboard_conflict`) before anything changes. The
  handler then changes the dashboard and calls `Dashboard.Touch(now)`, which increments
  `Version`, a concurrency token, so a change saved between the check and the save also ends in
  `DbUpdateConcurrencyException`, mapped to the same `412`.
- **`AddCard(id, ifMatch, type, settings, title, size, position)`** / **`AddCardValidator`** /
  **`AddCardHandler`** — the catalogue rules of the Card catalogue and data design; a title of 1
  to 60 characters once trimmed, or none; a known size (default `small`); a position from 0 to the
  card count (default the end). A 25th card throws `CardLimitException` (`409` `card_limit`). The
  card's id is `crd_` and 12 random characters.
- **`UpdateCard(id, cardId, ifMatch, title, settings, size)`** — changes only the fields sent;
  `title: null` returns the card to its made title. An unknown card id throws
  `CardNotFoundException` (`404` `card_not_found`).
- **`RemoveCard(id, cardId, ifMatch)`** — deletes the card and closes the gap in positions.
- **`SaveLayout(id, ifMatch, cards)`** / **`SaveLayoutValidator`** — the list names every card of
  the dashboard exactly once, each with a known size; otherwise `400` `layout_invalid` and
  nothing changes (`L2-108` AC4). Positions are written in the list's order.
- **Audit** — each handler records, just before its save, `card_added`, `card_configured`,
  `card_removed` or `layout_saved`, with the dashboard's public id as target and no card
  settings or data (`L2-105` AC5). A rename records `dashboard_renamed` (Keep named dashboards
  design). A layout identical to the stored one saves nothing, records nothing and answers the
  dashboard unchanged.

**Domain — `Keryx.Domain/Dashboards`**

- **`Dashboard`** gains `Add(type, settings, size, title, position)`, `Remove(card)`,
  `Arrange(order)` (journey 29) and `Touch(now)`, which counts the version; each keeps `Position`
  dense from 0. **`DashboardCard`** gains `Rename(title)`, `Configure(settings)` and
  `Resize(size)`, which `UpdateCard` calls for each field sent.
- **`CardSize`** — `Small`, `Wide`, `Tall`, `Large`, `Full`; written in snake_case on the wire.

**Endpoints** (all under `StaffPolicy`; each answers `200` or `201` with the saved `DashboardDto`
and its new `ETag`; each refuses `404` `dashboard_not_found`, `412` `dashboard_conflict`, `428`
`if_match_required` and `400` `validation_failed`)

| Endpoint | Request | Further errors (`code`) |
|---|---|---|
| `POST /admin/v1/dashboards/{id}/cards` | `type`, `settings`, `title` (optional), `size` (default `small`), `position` (optional); `If-Match` | `400` `card_type_unknown`, `card_config_invalid`; `409` `card_limit` |
| `PATCH /admin/v1/dashboards/{id}/cards/{cardId}` | any of `title`, `settings`, `size`; `If-Match` | `400` `card_config_invalid`; `404` `card_not_found` |
| `DELETE /admin/v1/dashboards/{id}/cards/{cardId}` | `If-Match` | `404` `card_not_found` |
| `PUT /admin/v1/dashboards/{id}/layout` | `cards`: every card's `id` and `size`, in order; `If-Match` | `400` `layout_invalid` |

**Request size** — the API answers an oversized admin body with `413` (`AdminBodyLimit`,
`L2-083` AC2), which is what RFC 9110 defines for it. The Dashboards endpoints lower the limit to
16 KB: a declared length over it is refused before the body is read with `413` ProblemDetails,
code `request_too_large` (`DashboardBodyLimit`, a resource filter, so it runs before model
binding reads the body), and the same filter lowers the server's own limit to that size for a
body of unknown length (`IHttpMaxRequestBodySizeFeature`). `L2-108` AC4
first asked for `400`; journey 28 corrected it to `413`.

**Screen states taken from the mocks** — `pages/dashboards/editing`, `editing-menu`, `card-menu`, `saving`,
`conflict`, `full`; `dialogs/add-card/*` and `dialogs/configure-card/*` (Card catalogue and data
design); `notifications/dashboard-toast/with-action` (Card removed, Undo) and `danger` (a
failed save). `L2-103` first named `notifications/card-removed/*`, which does not exist; journey
28 corrected it to the `dashboard-toast` mocks, and added `full` for the 24-card limit.

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a
level-1 (L1) requirement, cited by identifier. Their acceptance criteria are in
[L2.md](../../../specs/L2.md).

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-103` | `L1-025` | Adding, configuring and removing cards — Cards are added and configured in dialogs and removed with an undo. |
| `L2-104` | `L1-025` | The bento layout, resizing and reordering — Cards sit in a bento grid: each takes one of five sizes, and the grid packs them densely in their order. |
| `L2-105` | `L1-025` | Saving dashboards — Every change to a dashboard is saved as it is made; a change made elsewhere since the dashboard was read is never silently overwritten. |
| `L2-108` | `L1-025` | Dashboards admin API — Dashboards are served by the admin API, under the staff policy, documented and bounded like every other admin endpoint. |

## Diagrams

### System context

A staff member arranges the cards of their own dashboards in Keryx; every change is recorded for
audit.

![C4 system context for arranging cards](diagrams/c4-context.png)

### Containers

Keryx Admin sends each change to the admin API with the version it was made from. The Keryx API
saves the change and its audit entry together in the Keryx database.

![C4 container view for arranging cards](diagrams/c4-container.png)

### Components

`DashboardSaveQueue` sends one change at a time through `DASHBOARDS_API`.
`startEditLayout`, with the drag-and-drop code, loads only in edit mode. On the server, each
card handler checks the version through `DashboardAccess` and records through `IAuditTrail`.

![C4 component view for arranging cards](diagrams/c4-component.png)

### Class structure

The save queue holds the saved dashboard and the pending changes, and derives the screen with
`applyChange`. On the server, `Dashboard` keeps its cards' positions dense and increments its
version on each change.

![Class diagram for arranging cards](diagrams/class-structure.png)

### Behaviour — five quick resizes

Each resize shows at once and is saved in order, each request carrying the version the last
answer gave; the saved state ends equal to the screen.

![Sequence diagram for five quick resizes](diagrams/sequence-quick-resizes.png)

### Behaviour — a change made in another tab

The second tab's save carries an old version; the API refuses it with `412`, changes nothing,
and the screen offers "Reload dashboard".

![Sequence diagram for a conflicting change](diagrams/sequence-conflict.png)

### Behaviour — remove a card and undo

The card leaves at once, focus moves on, and Undo adds it back at its former position with its
settings and size.

![Sequence diagram for removing a card and undoing](diagrams/sequence-remove-and-undo.png)

## Decisions taken in journey 29

- **A latest event at one row** (small, wide, full) shows its category, region, title in two lines
  and start; its place, organization and source link need two rows (`L2-104` AC7, decision 24).
  Every type keeps all five sizes, so the menu and the resize snap need no exceptions.
- **One grid in both modes** ([ADR 0024](../../../adr/0024-edit-layout-attaches-drag-and-drop-to-the-grid-shown.md)):
  the drag attaches to the cards already drawn, so entering and leaving edit mode reads nothing
  again.
- **The drag is Pointer Events, not the CDK** (ADR 0024): the CDK's drag, imported only by the
  lazy module, still grew `main` from 232,355 to 234,399 bytes with RxJS's `interval`, `merge`
  and `animationFrame`; the Pointer Events module is a 2.4 kB chunk and `main` is unchanged.
- **The grips and corners show once the drag is attached**, so a handle never shows before it
  works; "Edit layout", the notice and the menu's moves show at once.
- **A layout change is a move or a resize**, turned into the whole layout when it is sent, so the
  order the screen shows is always the saved dashboard with the pending changes laid on in order.
- **Moves are announced** with the card's new place, as sizes are; focus returns to the card's
  options button.
