# 0020. Reading the dashboards list creates the default dashboard

## Status

Accepted, 28 November 2026 (journey 26 creates the default on the list read). Proposed in the Dashboards detailed designs (L2-100).

## Context

L2-100 AC2 and AC3 ask that a staff member with no dashboard be given "My dashboard", with nine
cards, when they open `/dashboards`, and that this be idempotent, even for two requests at once.
L2-108 AC1 lists the operations the admin API has; none of them is an explicit "create my
default" call.

Three places to create it were weighed:

- **At sign-in.** `RecordStaffSignIn` could create it. Staff already signed in when the feature
  ships would have none until their next sign-in, and AC2 is stated against opening the screen.
- **In the client.** The screen could see an empty list and `POST` the default. Two tabs opening
  at once would race, and the rule would live in the client.
- **When the list is read.** `GET /admin/v1/dashboards` makes sure the caller has a dashboard
  before answering.

HTTP asks that `GET` be safe. The third option changes state on a `GET`, but only the caller's
own state, only once, and with the same result however often it is repeated: it is idempotent,
and no client can observe a difference between "created now" and "existed already".

## Decision

- `ListDashboardsHandler` calls `DefaultDashboard.EnsureAsync` before reading the list. When the
  caller has no `StaffDashboards` row (the record of one staff member's dashboards, keyed by
  subject id, holding which one is the default) it adds that row and "My dashboard" with the
  nine cards of L2-100 AC2, records `dashboard_created` for audit, and saves once.
- The primary key of `StaffDashboards` and the unique index on `Dashboards (OwnerSubjectId,
  NormalizedName)` make a second concurrent creation fail. The handler catches that
  `DbUpdateException`, discards its own rows and reads the list again, so both requests answer
  with the one dashboard.
- No other `GET` in the admin API changes state.

## Consequences

- The screen needs one request to show a first-time visitor a full dashboard.
- The acceptance tests prove AC3 by reading the list twice, and the concurrent case by a fault
  injected through `IAppDbContext` (the EF Core InMemory provider enforces no unique index), so
  the second save throws as PostgreSQL would.
- The audit trail shows `dashboard_created` with the staff member's subject id on their first
  visit, though they pressed nothing: the action is made on their behalf.
