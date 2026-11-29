# Keep named dashboards

## Overview

Keryx collects Christian and fitness news, events and organizations, first in Toronto and the
Greater Toronto Area. Staff watch that collection through Keryx Admin. Overview gives every staff
member the same at-a-glance answer; Dashboards let each staff member keep views of their own, so
the events desk and the person who checks sources on Sunday each see what they watch.

**dashboard** — named, personal page of cards in a bento grid, owned by one staff member

**card** — one tile of a dashboard that shows one kind of data, chosen from the card catalogue
(Card catalogue and data design)

**owner** — staff member a dashboard belongs to, identified by the identity provider's subject id
(`sub` claim)

**default dashboard** — the one dashboard of an owner that `/dashboards` opens; each owner has
exactly one

**staff dashboards record** — stored record of one owner's dashboards: the owner's subject id,
which dashboard is the default, and a version that changes with every create, delete or default
change

**switcher** — header control that lists the owner's dashboards by name and opens one

This feature is the frame of Dashboards: the screen at `/dashboards` and `/dashboards/{id}`, the
navigation link, the switcher, the More menu, and the dashboards themselves as records. Staff
create, rename, set as default and delete their own dashboards, each through a dialog or a menu
action. A staff member who opens the screen with no dashboard is given "My dashboard", the
default layout of nine cards, on that first visit; reading the list creates it once and never
twice ([ADR 0020](../../../adr/0020-reading-the-dashboards-list-creates-the-default-dashboard.md)).

Dashboards are personal (decision 17 of [L2.md](../../../specs/L2.md)). No staff member can
read, change or learn of another's dashboard: an id that is not the caller's answers exactly as
an id that does not exist, `404` `dashboard_not_found`. Sharing is not in this version.

The feature sits first in the `dashboards` subsystem. The Arrange cards design adds, configures,
removes, resizes and reorders cards, and owns the save rules every change follows (`If-Match`,
"Saving…", conflict). The Card catalogue and data design owns the eight card types and each
card's data. The Live cards design keeps cards current. The Dashboard states, access and memory
design owns the screen's loading, empty, error and not-found states, its layout at each viewport
and its memory rules.

## Description

The slice runs from the routed Dashboards page through the admin API to the relational database
(PostgreSQL, [ADR 0001](../../../adr/0001-postgresql-and-the-backend-packages.md)) via EF Core.

**Frontend — `frontend/projects/admin`**

- **`shell/shell.routes.ts`** — gains two children of the shell, `dashboards` and
  `dashboards/:id`, each with `title: 'Dashboards · Keryx'` and
  `loadComponent: () => import('../pages/dashboards/dashboards')`, placed after the Overview
  route. Both load the same lazy chunk.
- **`shell/app-shell.html`** — gains the `kx-nav-link` "Dashboards" with `href="/dashboards"`
  directly after "Overview", marked current by `isCurrent('/dashboards')`, which also matches
  `/dashboards/{id}` (`L2-100` AC1). Its icon is the four-square grid of the mocks, added to the
  `Icon` set as `dashboards`.
- **`Dashboards`** — routed page (`pages/dashboards/dashboards.ts`, `.html`, `.scss`, selector
  `kx-dashboards`). Its `providers` bind `DASHBOARDS_API` to `HttpDashboardsApi` and provide
  `DashboardsStore`, so the store, its requests and its timers end with the visit (`L2-089`,
  `L2-111` AC3). It reads the `id` route parameter as a signal. With no id it asks the store for
  the default and replaces the address with `/dashboards/{id}` (`replaceUrl`), so Back does not
  return to the bare path (`L2-100` AC4). It composes `PageHeader`, the switcher, "Add card",
  "Edit layout", the More menu, the save status and the grid. It closes any open CDK Dialog by
  its ref before navigating (`L2-074`). The switcher leads the header's actions whenever the list
  has been read, also while a dashboard loads, after the page error and on the not-found state;
  "Add card", "Edit layout" and More only while a dashboard is shown
  ([ADR 0021](../../../adr/0021-dashboards-arrive-across-six-journeys.md)). The
  `dashboards/:id` route's `canDeactivate` guard asks the page, which answers once its save
  queue is empty, so the switcher, New dashboard, Delete, Back and leaving the screen each wait
  for the saves on their way, with no warning; edit mode ends when another dashboard opens
  ([ADR 0025](../../../adr/0025-switching-dashboards-waits-for-the-saves-on-their-way.md)).
- **`DashboardsStore`** — screen store in signals (`dashboards/dashboards-store.ts`). It holds
  `list` (the owner's `DashboardSummary` values, the default first-marked by `is_default`),
  `dashboard` (the `Dashboard` shown, with its `version`), `state`: `loading`, `ready`,
  `not_found` or `error`, and `conflict`, a flag the save queue sets on a `412` while the
  dashboard stays shown (Arrange cards design). `open(id)` reads the list and the dashboard in parallel
  with one `AbortController` per screen, aborted on destroy. `openDefault()` reads the list, which
  creates the default when there is none, and resolves its `default_id`. `create`, `setDefault`
  and `remove` call the contract and update `list` and `dashboard` from each answer. A rename is
  a dashboard change sent through the save queue (Arrange cards design), and `saved(dashboard)`
  also gives the list's entry its new name.
- **Switcher** — a `Menu` in its labelled-button form: the button reads the dashboard's name and
  "· 3 dashboards" ("Your dashboards" on the not-found state), and the menu "Your dashboards"
  lists each dashboard by name as a `menuitemradio`, oldest first, the shown one checked, the
  default followed by the badge "Default" in words (`L2-100` AC6), then a divider and "New
  dashboard". Choosing a dashboard navigates to `/dashboards/{id}` with a history entry, so Back
  returns to the one before (AC7); choosing the one shown changes nothing. The mock drew a
  `listbox` holding a "New dashboard" option; a listbox cannot hold an action, so the switcher
  follows the WAI-ARIA menu button pattern the library's `Menu` already implements
  ([ADR 0013](../../../adr/0013-the-row-menu-uses-the-cdk-overlay-without-the-cdk-menu.md)), and
  journey 30 corrected the mocks to it. The menu scrolls within the viewport when 20 dashboards
  do not fit.
- **More menu** — the `Menu` icon button "More actions for <name>" with "New dashboard",
  "Rename", "Set as default" and "Delete dashboard" (danger, after a divider). "Set as default"
  is not offered on the default dashboard (`L2-101` AC6; the mock showed it disabled, and was
  corrected to the requirement's words). Chosen, it marks the dashboard "Default", the previous
  default loses the mark in the switcher, and the change is announced politely ("Events desk is
  now your default dashboard") in the screen's status region, with no notification; a failure
  changes no mark and notifies "Your change wasn’t saved" / "Keryx couldn’t make <name> your
  default." with "Try again" (`L2-105` AC3). On the
  owner's only dashboard "Delete dashboard" is disabled (`aria-disabled="true"`, still
  focusable, choosing it does nothing) and reads "· Your only dashboard can’t be deleted", its
  description and not part of its name (AC8, `pages/dashboards/more-menu.html`).
- **`NewDashboardDialog`** (`pages/dashboards/new-dashboard-dialog/`) — CDK Dialog "New
  dashboard", lead "Make a dashboard for another view of the data.", the field "Name" with the
  hint "1 to 60 characters. Only you see your dashboards.", the choice "Start with" of "Empty" and
  "From the default layout", "Cancel" and "Create dashboard". It validates with
  `dashboardNameValidation` before sending and sends nothing when invalid ("Enter a name of 1 to
  60 characters", AC2). On `dashboard_name_taken` the field reads "You already have a dashboard
  with this name" (AC3); on `dashboard_limit` the danger alert reads "You have 20 dashboards" /
  "You can keep up to 20 dashboards. Delete one to add another." (AC4). While busy it reads
  "Creating…" and ignores Close, Cancel, Escape and the backdrop. Any other failure shows the
  danger alert "The dashboard wasn’t created" / "Keryx couldn’t create it just now. Try again.",
  in the place and shape of the rename dialog's failed state, with every entry kept. It closes
  with the created dashboard; the page opens it at `/dashboards/{id}` with a history entry and
  notifies success "Dashboard created" with "<name> is open. Add cards for what you watch." (AC1).
  From the default layout, the new dashboard holds the nine cards of `DefaultLayout`, as the
  first visit's does.
- **`RenameDashboardDialog`** (`pages/dashboards/rename-dashboard-dialog/`) — "Rename dashboard",
  lead "Only you see this name.", the name field holding the current name selected, "Cancel" and
  "Save name". It follows the same validation and refusals, shows "The name wasn’t saved" /
  "Keryx couldn’t save it just now. Try again." on another failure, and on success the heading
  and switcher show the new name and a notification reads "Dashboard renamed" / "It is now called
  <name>." (AC5). The rename is a dashboard change: it goes through the save queue and carries
  `If-Match` (Arrange cards design), and a `412` closes the dialog and shows the conflict on the
  page, as the card dialogs do (ADR 0023).
- **`DeleteDashboardDialog`** (`pages/dashboards/delete-dashboard-dialog/`) — `dialog__panel--sm`
  titled "Delete <name>?", lead "This can’t be undone.", body "Its 9 cards are deleted with it.
  Your other dashboards stay as they are, and <next default> becomes your default." (the last
  clause only when the default is deleted; one card reads "Its 1 card is deleted with it." and
  none "It has no cards.", from `deleteDashboardText` in `domain`), "Cancel" with initial focus
  and "Delete dashboard" (`btn--danger-solid`) (AC7). "Delete dashboard" first waits for the
  saves on their way, as leaving does (ADR 0025), then sends the delete, "Deleting…". On failure: "The dashboard wasn’t deleted" / "Keryx couldn’t
  delete it just now. Nothing changed; try again." On success the page opens the default in
  place of the deleted dashboard's address (`replaceUrl`, so Back does not lead to a dashboard
  that is gone) and a notification reads "Dashboard deleted" / "<name> was deleted. <default> is
  open."
- **`HttpDashboardsApi`** (`dashboards/http-dashboards-api.ts`) — implements `DashboardsApi` over
  `fetch` with the staff session's cookie through `readJson` and `send` (ADR 0005), and an
  `X-XSRF-TOKEN` from `antiforgeryToken` on every state change, as `HttpRunsApi` does.

**Frontend — `frontend/projects/api`**

- **`DashboardsApi` / `DASHBOARDS_API`** (`dashboards/dashboards-api.ts`) — the contract, every
  call taking an `AbortSignal` and returning a `Promise`: `list(signal)` (the first page of 20,
  which holds every dashboard a person may keep), `get(id, signal)`, `create(request, signal)`,
  `rename(id, name, version, signal)`, `setDefault(id, signal)` and `remove(id, signal)`, which
  resolves to the new `default_id`; the card calls belong to the Arrange cards and Card catalogue
  and data designs. A refusal rejects with `ApiProblem` and its `code`. Types: `DashboardSummary`
  (`id`, `name`, `is_default`, `card_count`, `sizes`, `created_at`), `DashboardPage` (`items`,
  `total`, `page`, `page_size`, `default_id`), `Dashboard` (`id`, `name`, `is_default`,
  `version`, `cards`), `NewDashboard` (`name`, `start`: `empty` or `default_layout`).

**Frontend — `frontend/projects/domain`**

- **`dashboardNameValidation(name)`** (`dashboards/dashboard-name.ts`) — trims, then accepts 1 to
  60 characters with no control character (Unicode category Cc); otherwise "Enter a name of 1 to
  60 characters". Its unit test has one case per row of the inline name table that the backend's
  `DashboardName` tests also use.
- **`dashboardCountLabel(count)`** — "· 3 dashboards", "· 1 dashboard".

**Frontend — `frontend/projects/components`** (presentation only, named by mock block)

- **`PageHeader`** (`page-header`) — caption "Dashboards", the name as `h1`, the `Badge`
  "Default" (`badge--brand`) on the default, and the save status (Arrange cards design).
- **`Menu`** (`menu`) — gains what the design-system menu page shows and the current component
  lacks. Since journey 29 it has `menuitemradio` items with `aria-checked` and disabled items
  (`MenuItem.radio`, `checked`, `disabled`, `icon`). Journey 30 adds the labelled-button trigger
  (`text`, and a muted `detail` such as "· 3 dashboards", drawn as the library's `Btn` with a
  chevron, `aria-haspopup="menu"` and `aria-expanded`), `MenuItem.badge` (a word such as
  "Default" in a brand `Badge`, part of the item's name) and `MenuItem.reason` (a disabled
  item's reason after a middle dot, its description). `Btn` gains `haspopup` and `expanded` for
  it. The design-system menu page draws both.
- **`Dialog`**, **`Field`**, **`Input`**, **`ChoiceCard`** / **`ChoiceGrid`**, **`Alert`**,
  **`Btn`**, **`Badge`**, **`Toast`** — reused as in the mocks.

**Admin API — `Keryx.Api`**

- **`AdminDashboardsController`** (`Dashboards/AdminDashboardsController.cs`) — route
  `admin/v1/dashboards`, `[Authorize(Policy = "Staff")]`, the anti-forgery check on every state
  change (`AdminAntiforgery`), and `[RequestSizeLimit(16384)]` on every action with a body
  (`L2-108` AC4). Each action sends one MediatR request and checks nothing. It passes the
  `If-Match` header through as a string and writes the answer's `ETag` (the dashboard's version
  in quotes, `"7"`). Each action declares its errors with `[ProducesErrorCode]` for the admin
  OpenAPI document ([ADR 0019](../../../adr/0019-the-admin-api-has-its-own-staff-only-openapi-document.md)).
- **Request bodies** — `CreateDashboardBody` and `RenameDashboardBody` are records marked
  `[JsonUnmappedMemberHandling(JsonUnmappedMemberHandling.Disallow)]`, so a field the endpoint does
  not define is refused with `400` `validation_failed` rather than ignored (`L2-108` AC4). This
  departs, for Dashboards only, from the other admin endpoints, which ignore unknown fields
  (`L2-083`), because `L2-108` asks for it.

**Application — `Keryx.Application/Dashboards`**

- **`ListDashboards(page, pageSize)`** / **`ListDashboardsHandler`** — first calls
  `DefaultDashboard.EnsureAsync`, then reads the caller's dashboards, oldest first, paged (page
  size 1 to 20, default 20; `400` `invalid_page` otherwise), each with its card count and sizes,
  and the default's id (`L2-108` AC3).
- **`DefaultDashboard`** — `EnsureAsync(db, staff, audit, time)`: when the caller has no
  `StaffDashboards` row, it adds the row and the dashboard of `DefaultLayout`, records
  `dashboard_created`, and saves. On `DbUpdateException` (another request created it first) it
  detaches its rows and returns, so the list read that follows finds the one dashboard
  (`L2-100` AC3).
- **`GetDashboard(id)`** / **`GetDashboardHandler`** — the caller's dashboard with its cards in
  their saved order, at most 24 (`L2-108` AC3).
- **`CreateDashboard(name, start)`** / **`CreateDashboardValidator`** /
  **`CreateDashboardHandler`** — the name rule of `DashboardName`; `start` is `empty` or
  `default_layout`. The handler refuses a name the caller already uses (compared by
  `NormalizedName`) with `DashboardNameTakenException` (`409` `dashboard_name_taken`), and a 21st
  dashboard with `DashboardLimitException` (`409` `dashboard_limit`). It bumps the caller's
  `StaffDashboards.Version`, a concurrency token, so two creates racing at 19 dashboards cannot
  both pass; the loser gets `dashboard_limit` after one re-read. It records `dashboard_created`.
- **`RenameDashboard(id, name, ifMatch)`** — same name rule and refusal; records
  `dashboard_renamed`.
- **`SetDefaultDashboard(id)`** — points `StaffDashboards.DefaultDashboardId` at the dashboard and
  records `dashboard_default_set`; a dashboard that is already the default changes nothing and
  records nothing.
- **`DeleteDashboard(id)`** — refuses the caller's only dashboard with `LastDashboardException`
  (`409` `last_dashboard`). Deleting the default makes the oldest remaining dashboard the default
  (by `CreatedAt`, then `Id`) (`L2-101` AC8). Cards are deleted with the dashboard (cascade).
  Records `dashboard_deleted` and answers the new `default_id`.
- **`DashboardAccess`** — `LoadOwnedAsync(id)`: reads the dashboard whose `PublicId` is `id` and
  whose `OwnerSubjectId` is the caller's (`ICurrentStaff.SubjectId`). A malformed id, an unknown
  id and another owner's id all throw `DashboardNotFoundException` (`404` `dashboard_not_found`),
  so nothing tells them apart (`L2-100` AC5, `L2-101` AC9).
- **DTOs** — `DashboardSummaryDto`, `DashboardPageDto`, `DashboardDto`, `DeletedDashboardDto`.
  JSON names are snake_case, as every admin answer is.

**Domain — `Keryx.Domain/Dashboards`**

- **`Dashboard`** — `long Id`, `string PublicId` (`dsh_` and 12 random characters,
  [ADR 0007](../../../adr/0007-public-ids-are-random-and-prefixed.md)), `string OwnerSubjectId`,
  `string Name`, `string NormalizedName`, `int Version`, `DateTimeOffset CreatedAt`,
  `DateTimeOffset UpdatedAt`, and its `Cards`. `Create(owner, name, now)`, `Rename(name, now)`,
  and the card operations of the Arrange cards design. `MaxCards` is 24.
- **`StaffDashboards`** — `string OwnerSubjectId` (primary key), `long DefaultDashboardId`,
  `int Version` (concurrency token). `MaxDashboards` is 20.
- **`DashboardName`** — `Normalize(name)` (trimmed, upper-cased invariantly) and `IsValid(name)`
  (1 to 60 characters once trimmed, no control character). `MaxLength` is 60.
- **`DefaultLayout`** — the nine cards of `L2-100` AC2 in order: `latest_event` (order
  `next_to_start`, region `any`, large) titled "Next event"; `metric` `new_articles`
  24 hours (small); `metric` `needs_review` (small); `run_status` (wide) titled "Collection";
  `events_list` 7 days, 5 events (tall); `live_feed` (tall) titled "Live collection";
  `source_health` (wide) titled "Failing sources"; `metric` `upcoming_events` 30 days (small);
  `metric` `api_requests` 24 hours (small). Every title is the card's made title, so no card
  holds a title of its own. The region is `any`: "Toronto & GTA" was not a seeded region (Card
  catalogue and data design).

**Infrastructure — `Keryx.Infrastructure`**

- **`DashboardConfiguration`** — maps `Dashboards` (unique `PublicId`; unique
  `(OwnerSubjectId, NormalizedName)`; index on `OwnerSubjectId`; `Version` as concurrency token),
  `DashboardCards` (cascade delete with their dashboard) and `StaffDashboards`. A migration adds
  the three tables; `IAppDbContext` gains `Dashboards` and `StaffDashboards`.

**Endpoints** (all under `StaffPolicy`, `Cache-Control: no-store`; `401` `session_expired` and
`403` `not_staff` per the Staff sign-in and session design; state changes refuse a missing
anti-forgery token with `400` `antiforgery_failed`)

| Endpoint | Request | Success | Errors (`code`) |
|---|---|---|---|
| `GET /admin/v1/dashboards` | `page` (default 1), `page_size` (1–20, default 20) | `200` `DashboardPageDto`; creates the default when the caller has none | `400` `invalid_page` |
| `POST /admin/v1/dashboards` | `name`, `start` (`empty` or `default_layout`) | `201` `DashboardDto`, `ETag`, `Location` | `400` `validation_failed`; `409` `dashboard_name_taken`, `dashboard_limit` |
| `GET /admin/v1/dashboards/{id}` | — | `200` `DashboardDto`, `ETag` | `404` `dashboard_not_found` |
| `PATCH /admin/v1/dashboards/{id}` | `name`; `If-Match` | `200` `DashboardDto`, `ETag` | `400` `validation_failed`; `404` `dashboard_not_found`; `409` `dashboard_name_taken`; `412` `dashboard_conflict`; `428` `if_match_required` |
| `POST /admin/v1/dashboards/{id}/default` | — | `200` `DashboardDto` | `404` `dashboard_not_found` |
| `DELETE /admin/v1/dashboards/{id}` | — | `200` `DeletedDashboardDto` (`default_id`) | `404` `dashboard_not_found`; `409` `last_dashboard` |

**Audit** — `AuditAction` gains `dashboard_created`, `dashboard_renamed`, `dashboard_default_set`
and `dashboard_deleted`; each entry's target is the dashboard's public id (`L2-105` AC5, Audit
staff actions design).

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a
level-1 (L1) requirement, cited by identifier. Their acceptance criteria are in
[L2.md](../../../specs/L2.md).

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-100` | `L1-025` | Dashboards screen and the default dashboard — The admin app has a Dashboards screen. Every staff member has dashboards of their own, and one of them is their default; a staff member who has none is given the default dashboard on their first visit. |
| `L2-101` | `L1-025` | Named dashboards — Staff can create, rename, set as default and delete their own dashboards. Each is edited in a dialog. |
| `L2-108` | `L1-025` | Dashboards admin API — Dashboards are served by the admin API, under the staff policy, documented and bounded like every other admin endpoint. |

## Diagrams

### System context

A staff member keeps dashboards in Keryx after signing in through the identity provider. No
consuming product sees them.

![C4 system context for keeping named dashboards](diagrams/c4-context.png)

### Containers

Keryx Admin calls the admin API of the Keryx API, which stores dashboards, their cards and each
owner's default in the Keryx database. The consumer API is unchanged.

![C4 container view for keeping named dashboards](diagrams/c4-container.png)

### Components

The routed `Dashboards` page reads `DashboardsStore`, which calls `DASHBOARDS_API`. On the
server, `AdminDashboardsController` sends one request per action; every handler reads through
`DashboardAccess`, which answers `404` for anything the caller does not own.

![C4 component view for keeping named dashboards](diagrams/c4-component.png)

### Class structure

A `Dashboard` belongs to one owner and holds up to 24 `DashboardCard` values. `StaffDashboards`
names the owner's default and versions the owner's set of dashboards.

![Class diagram for keeping named dashboards](diagrams/class-structure.png)

### Behaviour — open Dashboards for the first time

Reading the list creates "My dashboard" once; a concurrent first read fails on the owner's key
and reads the list again. The page then replaces the address with the default's id.

![Sequence diagram for opening Dashboards for the first time](diagrams/sequence-open-first-time.png)

### Behaviour — create a dashboard

The dialog validates the name before sending; the handler checks the name and the limit, bumps
the owner's version and records the action. The page opens the new dashboard.

![Sequence diagram for creating a dashboard](diagrams/sequence-create-dashboard.png)

### Behaviour — delete a dashboard

The only dashboard cannot be deleted. Deleting the default makes the oldest remaining dashboard
the default, which the page then opens.

![Sequence diagram for deleting a dashboard](diagrams/sequence-delete-dashboard.png)

## Open questions

None open. Journey 30 settled the three this design had: the switcher is a menu button, not a
listbox (the mocks are corrected); "Set as default" is not offered on the default (the More menu
mock is corrected); and leaving the screen or switching dashboards with saves on their way shows
no warning but waits for them ([ADR 0025](../../../adr/0025-switching-dashboards-waits-for-the-saves-on-their-way.md)).
