# Feature: Journey 27, Staff sees events, articles and sources at a glance

## Goal

The remaining read-only card types show their data on a dashboard: **upcoming events** (`events_list`),
**latest articles** (`latest_articles`), **collection** (`run_status`, the last or current run as on
Overview), **source feed** (`source_feed`) and **failing sources** (`source_health`). Each reads its own data
from the card-data endpoint built in journey 26, bounded to its count, with its type's empty state. A card
whose source has been removed says so and offers "Configure card". Live updates for these cards arrive in
journey 31; here each card shows its data when it loads.

Today the card catalogue, the card-data endpoint and the `dash-card` component exist from journey 26, with
`metric` and `latest_event` built. The Overview status card (`frontend/projects/components/src/status-card/`)
and the issue list already show run and source health; reuse their queries and components instead of
duplicating them.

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

- Branch `journey/27-dashboard-cards` in its own worktree, from `main`. The Dashboards requirements, mocks,
  design-system pages and designs were written on branch `docs/dashboards`; if `main` does not yet contain
  `docs/detailed-designs/dashboards/`, base the branch on `docs/dashboards` instead and say so in the PR.
- Journey 26 must be merged first. If it is not on `main`, stop work on this journey and report it as the blocker.
- Run the existing checks once before changing anything, so you know the baseline: in `frontend/`,
  `npm ci`, `npm run lint`, `npm run format:check`, `npm test`, `npm run build`, `npm run e2e`; in
  `backend/`, `dotnet build Keryx.slnx` and `dotnet test Keryx.slnx`.

## Phase 1: Align the requirement, design and mocks (`engineering-requirements`, `writing-software-design-documents`, `writing-html-mocks`)

The requirements (`docs/specs/L2.md`), the detailed designs (`docs/detailed-designs/dashboards/`), the mocks (`docs/mocks/pages/dashboards/`,
`docs/mocks/dialogs/`, `docs/mocks/notifications/dashboard-toast/`) and the design-system pages already exist.
This phase checks they agree for this journey and fills the gaps before code. It is not a rewrite.

- Read L2-102 (AC2 for `events_list`, `latest_articles`, `run_status`, `source_feed` and `source_health`; AC6 and AC7), L2-106 (AC4 and AC5 for these types), L2-110 and L2-111 in `docs/specs/L2.md` (a requirement's exact words beat any summary here), the design
  `docs/detailed-designs/dashboards/card-catalogue-and-data/`, ADRs 0017 and 0018 in `docs/adr/`, and the mocks named in those requirements.
- Settle these known gaps for this journey, each the simplest way that fits, and record each in the
  requirement, the design's open questions or an ADR:
  - Supply the titles and empty-state messages the design marks `<TO SUPPLY>` for these five types
    (L2-106 AC4 gives three of them).
  - Replace whatever journey 26 shows for an unbuilt card type, for these five types, and update its ADR.
  - Confirm which existing Overview queries back `run_status` and `source_health`, so both screens agree.
- If a screen state this journey needs has no mock, add it with `writing-html-mocks` and run
  `python .claude/skills/writing-html-mocks/scripts/check_mocks.py docs/mocks` (0 errors).
- If you change a design, re-render its diagrams and keep `docs/detailed-designs/README.md` in step.
- Commit this phase on its own before the first code slice.

## Phase 2: Incremental implementation (`implementing-incrementally`, test-first)

- Plan thin vertical slices. A suggested order, which you can adjust:
  1. `events_list`: upcoming events soonest first, by range, count, region, category and status.
  2. `latest_articles`: newest articles by count, status, region and category.
  3. `source_health`: failing sources and the open issue on each, with "No failing sources" when none.
  4. `run_status`: the last run, or the current one with its progress, reusing the Overview status card's
     data.
  5. `source_feed`: one source's newest items; a removed source shows "This card's source was removed" with
     "Configure card", and the other cards are unaffected.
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
- Work each type's expected values from the fixture, one case per type (L2-102 AC2).

## Phase 3: Close the journey

- Add `## Journey 27: Staff sees events, articles and sources at a glance` to `docs/lessons-learned.md`, in the style of the existing entries: what
  slowed it, new lessons, how earlier lessons worked.
- Refresh `docs/estimates/` with the `estimating-designs` skill (add a Dashboards subsystem file if none
  exists yet) and set journey 27's "Complete %" in `docs/journeys.md` to its true value.
- Make the requirement, design, mocks, design-system pages, tests and code agree with what was built.

## Done means

- On the default dashboard, the upcoming events, collection and failing sources cards show real data from
  the API, and latest articles and source feed cards show theirs when a dashboard holds them; each is
  bounded to its count, renders source text as text, and shows its own empty state.
- All the new and existing tests pass: `npm run lint`, `npm run format:check`, `npm test`, `npm run build`
  and `npm run e2e` in `frontend/`; `dotnet format Keryx.slnx --verify-no-changes`, `dotnet build Keryx.slnx`
  and `dotnet test Keryx.slnx` in `backend/`. The initial bundle is no larger than on `main`.
- The requirement, design, mocks, lessons learned, estimates and `docs/journeys.md` agree with the code.
- The work is on `journey/27-dashboard-cards` with a PR to `main` (titled for the journey, as earlier journey PRs
  were). Fetch and rebase onto `main` first, because another session may have pushed to it.
- Only then end the run, with a short summary of what was built, the decisions made along the way, and
  anything deferred.
