# 0017. Card settings are a validated JSON document on the card

## Status

Accepted, 28 November 2026 (journey 26 built the catalogue and its validation). Proposed in the Dashboards detailed designs (L2-102).

## Context

L2-102 gives eight card types, each narrowed by its own settings drawn from fixed lists of
values: `events_list` takes a range, a count, a region, a category and a status; `run_status`
takes none; `source_feed` takes a source and a count. Decision 18 of L2.md rules out any query
builder or free filter: the server reads a card's saved settings, and a card shows only what
staff may already see elsewhere.

Two storage shapes were weighed:

- **Columns.** One nullable column per setting across all types (`range`, `count`, `region`,
  `category`, `status`, `order`, `metric`, `window`, `show`, `source`). Most are empty for any one
  card; a new setting is a migration; the columns do not say which type takes which.
- **One document.** The card holds its settings as one JSON object of setting name to value,
  stored in a text column through an EF Core value converter, as `ApiClient.Scopes`,
  `Article.Tags` and the run's stage counts already are.

The closed list of values is the real schema, and it is shared by both stacks: the backend
refuses any other value with `card_config_invalid`, and the Add card and Configure card dialogs
offer only those values.

## Decision

- `Keryx.Domain.Dashboards.CardSettings` is an immutable map of setting name to value. It is
  built only by `CardCatalogue.Validate(type, values)`, which refuses an unknown type, a setting
  the type does not take, a value outside its list, and a missing required setting; defaults
  fill any setting left out. A card therefore never holds settings its type cannot read.
- The map is stored as JSON text in `DashboardCards.Settings`, sorted by setting name, with no
  index on it. Nothing queries inside it: each card-data reader parses its own typed view
  (`EventsListSettings`, `MetricSettings`, …) from the validated map.
- Region, category and source values are checked against the `Regions`, `Categories` and
  `Sources` tables when a card is saved; a source removed later is reported by the card's data
  (`state: "source_removed"`), not by a foreign key.
- `CardCatalogue` holds one inline table of types, settings, values and defaults. The frontend's
  `CARD_CATALOGUE` in `frontend/projects/domain` holds the same table, and each stack's tests use
  it, one case per row.

## Consequences

- Adding a setting value or a card type changes the catalogue table and its tests, and needs no
  migration.
- A bad document cannot be stored, because the domain type has no other constructor; reading a
  stored document never needs to handle an unknown key.
- A report that queries cards by setting would need a migration to columns; none is required.
