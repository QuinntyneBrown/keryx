# 0019. The admin API has its own staff-only OpenAPI document

## Status

Accepted, 28 November 2026 (journey 26 serves the admin document). Proposed in the Dashboards detailed designs (L2-108).

## Context

L2-108 AC1 asks that "the admin API's OpenAPI document" describe the twelve Dashboards
operations and every error `code` of L2-100 to L2-107. Keryx has one OpenAPI document today,
`/openapi/v1.json` (`ConsumerOpenApi`), which includes only `/v1` operations and is served
without a credential so a product can read the contract before it has a key (L2-025, L2-040).
No admin document exists.

L2-108 AC6 asks that the consumer contract not change at all, so the Dashboards operations
cannot join the `v1` document. AGENTS.md asks that the API be documented by OpenAPI in the same
change as any endpoint.

## Decision

- `Keryx.Api` registers a second document, `admin-v1`, through `AddOpenApi("admin-v1", …)` in a
  new `AdminOpenApi` class beside `ConsumerOpenApi`. It includes only operations whose path
  starts `admin/v1/`, and it is served at `/openapi/admin-v1.json`.
- The admin document requires the `Staff` policy; only `/openapi/v1.json` stays anonymous. The
  list of anonymous endpoints in L2-040 AC1 is therefore unchanged.
- Each admin action states its errors with `[ProducesErrorCode(status, code)]`, which moves from
  `Keryx.Api.Consumer` to `Keryx.Api.Errors` so both documents read it; an operation transformer
  writes them into the document as the consumer document does.
- The Dashboards slice documents its own operations. Existing admin operations appear in the
  document as they are, and their error codes are added when their screens next change.

## Consequences

- An acceptance test reads `/openapi/admin-v1.json` with a staff session and finds each
  Dashboards path, method and `code`; another proves `/openapi/v1.json` byte-identical before and
  after (L2-108 AC6).
- The admin document is a description for Keryx's own staff tooling, not a product contract:
  it is never promised to Christian Fitness, and `/admin/v1` keeps evolving with the admin app.
- The anonymous-endpoint test of the Staff sign-in and session design gains one negative case:
  `/openapi/admin-v1.json` without a session answers `401`.
