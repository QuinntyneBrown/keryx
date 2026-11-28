# Feature: Journey 26, Staff opens their dashboard

## Goal

Staff see a **Dashboards** link in the shell's navigation, directly after Overview. Opening it shows their
default dashboard. On a person's first visit the API creates "My dashboard" for them, holding the nine
default cards of L2-100 AC2 in their order and sizes. The cards sit in the bento grid (4 columns from
1280 px, 2 from 768 px, 1 below) and each loads its own data from
`GET /admin/v1/dashboards/{id}/cards/{cardId}/data`, with its own loading, empty and error states. This
journey builds the data for the **metric** and **latest event** card types; the other types arrive in
journeys 27 and 31. Only staff can reach any of it, and a dashboard id that isn't the person's is "not found".

Today there is no Dashboards code: the shell's navigation lives in `frontend/projects/admin/` (see
`docs/detailed-designs/admin-app/admin-shell/README.md`), the Overview screen is the nearest neighbour, and
the design-system blocks `bento` and `dash-card` exist only as documentation and CSS in `docs/design-system/`.
Nothing in the consumer API (`/v1`) changes.

## Finish the whole feature in one run. Do not stop. (CRITICAL)

- You are authorised to take this feature all the way: aligning the requirement, design and mocks, test-first
  implementation slice by slice, lessons learned, estimates, green tests and a PR. Go through every phase and
  every slice in one continuous run. Do not pause between phases to report, ask for approval, or wait for
  "continue".
- Do not end your turn until the "Done means" list at the bottom is fully true. A partial result, a plan, or
  "the next steps would be..." is not done.
- Where the repo's instructions say "stop and ask", treat this prompt as the confirmation in advance for
  everything in scope here. Choose the simplest option that fits the existing architecture, record it (an ADR
  in `docs/adr/`, or the design's open-questions section), and keep going.
- If a shared library, component or design asset lacks something, that is not a reason to stop. Update it
  first, as the repo's rules require (design system page, then `frontend/projects/components/src/`), then go on.
- When a test, build or command fails, find the root cause and fix it, then go on. Never weaken a test to make
  it pass, and never skip a step quietly.
- Only stop for a real blocker you cannot resolve yourself, such as missing credentials, or an action outside
  this repo that can't be undone, such as production deploys or data changes. If that happens, finish
  everything else first, then report the blocker clearly.
- Keep track of progress (a todo list), so that nothing gets left out after context is summarised.

## Rules (read first, binding)

- Read `AGENTS.md` and follow it exactly. In particular:
  - Requirement, detailed design and mock come before code; ATDD one thin slice at a time with the
    `implementing-incrementally` skill. No bulk implementation, no tests added afterwards, no weakened tests.
  - A worktree and its own `npm ci` per slice, never a symlinked `node_modules`; stage named paths; never
    stash or overwrite another session's work; use a free port; never commit in the same command as an edit.
  - Backend: clean architecture (`Keryx.Domain` ← `Keryx.Application` ← `Keryx.Infrastructure` ←
    `Keryx.Api`, `Keryx.Worker`); a controller checks nothing and sends one MediatR request; endpoints need
    the staff policy; ProblemDetails with a `code`; OpenAPI updated in the same change; every list paged and
    bounded; the consumer API (`/v1`) never changes. Migrations run from `Keryx.Cli`, never API startup.
  - Backend tests: EF Core InMemory, one store per fixture, faults through `IAppDbContext`, sources faked
    behind contracts, `FakeTimeProvider`, never a sleep. The acceptance test goes through the API in
    `backend/tests/Keryx.Api.Tests`; a rule with a case table also gets a direct test in
    `backend/tests/Keryx.Application.Tests`, one case per row.
  - Frontend: standalone, signals, `OnPush`, zoneless; dependency direction app → components/domain → api,
    enforced by ESLint; `app.config.ts` binds every token; file per type (`.ts`, `.html`, `.scss`); one
    encapsulated BEM stylesheet per component with the design system's block names
    (`docs/design-system/components/bento.html`, `dash-card.html` and the others you use); no inline forms or
    hand-rolled modals (CDK Dialog); aggregated text renders as text and source links open only as http(s);
    44 × 44 px targets and keyboard for everything; colour never carries a state alone.
  - Lazy loading and memory are the top frontend priority: nothing grows the initial bundle (read the
    initial total after each slice and diff `--stats-json` against the base); release every subscription,
    timer, observer, listener and `AbortController`; the screen's store goes on the routed component's
    `providers`.
  - E2E: Playwright in `frontend/e2e/admin/`, one page object per screen or dialog in
    `frontend/e2e/page-objects/` (no selectors in a spec), fixtures in `frontend/e2e/fixtures/` answer every
    request, Chromium only; one `@critical` acceptance path per feature for CI.
  - Telemetry carries no card settings, card data, contact details or bodies; routes as templates.
- Read `docs/lessons-learned.md` before the first slice and apply what fits, especially the entries for
  journeys 13 (Overview), 15 (following a run live), 18 (settings dialogs and saving) and 24 (audit).
- Work through the phases below **in order**, using the repo skill each phase names.
- Copy the house style of each folder. Read the existing neighbours before you write anything new (for
  example the Overview screen in `frontend/projects/admin/`, its handlers in `backend/src/Keryx.Application/`
  and its specs in `frontend/e2e/admin/overview-*.spec.ts`).

## Where to start

- Branch `journey/26-open-dashboard` in its own worktree, from `main`. The Dashboards requirements, mocks,
  design-system pages and designs were written on branch `docs/dashboards`; if `main` does not yet contain
  `docs/detailed-designs/dashboards/`, base the branch on `docs/dashboards` instead and say so in the PR.
- This is the first Dashboards journey. It builds the domain records, the admin API base, the screen, the bento and card components and the card-data pipeline the other five journeys reuse, so build them to be extended rather than special-cased.
- Run the existing checks once before changing anything, so you know the baseline: in `frontend/`,
  `npm ci`, `npm run lint`, `npm run format:check`, `npm test`, `npm run build`, `npm run e2e`; in
  `backend/`, `dotnet build Keryx.slnx` and `dotnet test Keryx.slnx`.

## Phase 1: Align the requirement, design and mocks (`engineering-requirements`, `writing-software-design-documents`, `writing-html-mocks`)

The requirements (`docs/specs/L2.md`), the detailed designs (`docs/detailed-designs/dashboards/`), the mocks (`docs/mocks/pages/dashboards/`,
`docs/mocks/dialogs/`, `docs/mocks/notifications/dashboard-toast/`) and the design-system pages already exist.
This phase checks they agree for this journey and fills the gaps before code. It is not a rewrite.

- Read L2-100 (AC1 to AC5, and the heading of AC6), L2-102 (AC1, and AC2 to AC4 and AC7 for `metric` and `latest_event`), L2-104 AC1, L2-106, L2-108 (AC1 for the read endpoints, AC2, AC3, AC5, AC6), L2-109, L2-110 and L2-111 in `docs/specs/L2.md` (a requirement's exact words beat any summary here), the designs
  `docs/detailed-designs/dashboards/keep-named-dashboards/`, `docs/detailed-designs/dashboards/card-catalogue-and-data/` and `docs/detailed-designs/dashboards/dashboard-states-access-and-memory/`, ADRs 0017 (card settings are a validated JSON document), 0018 (cards load on view without `@defer`), 0019 (a staff-only admin OpenAPI document) and 0020 (reading the list creates the default dashboard), plus 0006 (shell screens arrive with their journeys) in `docs/adr/`, and the mocks named in those requirements.
- Settle these known gaps for this journey, each the simplest way that fits, and record each in the
  requirement, the design's open questions or an ADR:
  - The default dashboard holds cards whose types are built in journeys 27 and 31 (collection, upcoming
    events list, live collection, failing sources). Decide what such a card shows until its journey lands,
    in an ADR in the style of ADR 0006 and 0008, and add the mock state for it. Never show the user a
    journey number.
  - The header actions Add card, Edit layout and More arrive in journeys 28 to 30. Decide whether they are
    absent or disabled until then, in the same ADR.
  - L2-106 AC6 names `@defer (on viewport)`; ADR 0018 meets it with an `IntersectionObserver` and a dynamic
    import, because the first `@defer` grew the initial bundle. Reword AC6 to the behaviour.
  - The "Toronto & GTA" region of the default "Next event" is not a seeded region value (the seed has the
    municipalities and `gta`). Settle the value and correct L2-100 AC2 if needed.
  - Define the "needs review" metric's change (it is a count now, with no window) and the card titles and
    empty-state messages the design marks `<TO SUPPLY>` for metric and latest event.
  - L2-109 AC1 wants skeletons in the saved sizes before the dashboard has arrived; confirm the design's
    answer (sizes from the list response, the default layout's sizes as the fallback).
- If a screen state this journey needs has no mock, add it with `writing-html-mocks` and run
  `python .claude/skills/writing-html-mocks/scripts/check_mocks.py docs/mocks` (0 errors).
- If you change a design, re-render its diagrams and keep `docs/detailed-designs/README.md` in step.
- Commit this phase on its own before the first code slice.

## Phase 2: Incremental implementation (`implementing-incrementally`, test-first)

- Plan thin vertical slices. A suggested order, which you can adjust:
  1. The Dashboards link in the navigation and the routed, lazily loaded screen, showing the page states
     (loading skeleton, error with Try again) against a fixture.
  2. `GET /admin/v1/dashboards` creates the default "My dashboard" once, idempotently, even for two
     concurrent requests (per ADR 0020), under the staff policy; `/dashboards` redirects to `/dashboards/{id}`.
  3. `GET /admin/v1/dashboards/{id}` returns the dashboard and its cards; another person's or an unknown id
     is `404 dashboard_not_found`, shown as the not-found state.
  4. The `bento` and `dash-card` components in `frontend/projects/components/src/`, rendering the nine
     cards in their sizes at 360, 768, 1024 and 1280 px.
  5. The card catalogue in the domain (eight types and their setting allowlists, one table shared with the
     frontend tests) and the card-data endpoint for `metric`, with its change in words.
  6. Card data for `latest_event` (next to start and newest collected, the event's own zone).
  7. Per-card loading (skeleton after 300 ms), error with Try again, and empty states; at most 6 requests in
     flight; cards below the fold load when they come into view.
  8. The admin OpenAPI document (ADR 0019) describing these endpoints and their codes; the consumer
     contract unchanged.
- For each slice:
  - Write the Given-When-Then criteria, citing the L2 acceptance criteria they prove.
  - Write the acceptance test first: through the API in `backend/tests/Keryx.Api.Tests` for backend
    behaviour, and a Playwright spec in `frontend/e2e/admin/` with page objects and fixtures for screen
    behaviour. Each test file carries the comment header `Acceptance Test`, `Traces to: L2-...` and a one-line
    description.
  - Run it and show that it fails for the expected reason (break the rule and watch it fail).
  - Implement the minimum that makes it pass, and refactor while the tests are green.
  - Run the regression checks (lint, format, unit tests, build with the initial-bundle diff, the affected
    e2e specs, `dotnet test`), then commit with named paths.
- Mark one acceptance spec of this journey `@critical`, so CI (`npm run e2e:critical`) covers it.
- Measure the heap over 20 visits on request (L2-111 AC2), as earlier heap sweeps do, and record the result in
  the lessons-learned entry.

## Phase 3: Close the journey

- Add `## Journey 26: Staff opens their dashboard` to `docs/lessons-learned.md`, in the style of the existing entries: what
  slowed it, new lessons, how earlier lessons worked.
- Refresh `docs/estimates/` with the `estimating-designs` skill (add a Dashboards subsystem file if none
  exists yet) and set journey 26's "Complete %" in `docs/journeys.md` to its true value.
- Make the requirement, design, mocks, design-system pages, tests and code agree with what was built.

## Done means

- A staff member opens Dashboards from the navigation and sees "My dashboard", created once on their first
  visit, with the nine default cards in the bento at every viewport; metric and latest-event cards show
  live data from the API, and every card handles loading, empty and error on its own.
- A non-staff session is refused, another person's dashboard id is "not found", the admin OpenAPI document
  describes the new endpoints, and the consumer API is unchanged.
- All the new and existing tests pass: `npm run lint`, `npm run format:check`, `npm test`, `npm run build`
  and `npm run e2e` in `frontend/`; `dotnet format Keryx.slnx --verify-no-changes`, `dotnet build Keryx.slnx`
  and `dotnet test Keryx.slnx` in `backend/`. The initial bundle is no larger than on `main`.
- The requirement, design, mocks, lessons learned, estimates and `docs/journeys.md` agree with the code.
- The work is on `journey/26-open-dashboard` with a PR to `main` (titled for the journey, as earlier journey PRs
  were). Fetch and rebase onto `main` first, because another session may have pushed to it.
- Only then end the run, with a short summary of what was built, the decisions made along the way, and
  anything deferred.
