# Feature: Journey 31, Staff watches live cards

## Goal

Cards that watch something changing update without a reload. While a collection runs, the **live
collection** card (`live_feed`) shows each article or event as the run stores it, newest first, within
5 seconds, with its source and time, and keeps at most its 50 newest items. The **collection** card
(`run_status`) follows a run's start, progress and end within 5 seconds, as the Overview status card does.
Metric cards are read again every 60 seconds, and the other card types when a run ends. Every live card has
"Pause live updates" (then "Resume live updates"). A paused card, a hidden tab or a card scrolled out of view
makes no requests; when it is visible again it is read once and resumes. New items are announced politely, at
most one summary every 30 seconds. Left open for an hour with a running collection, the heap stays steady.

Per ADR 0016 cards poll their card-data endpoint; there is no push. The shell's `CollectionWatcher` already
follows a run for Overview (journey 15); the collection card reuses it rather than adding requests. The live
feed needs a stored-at time on each staged article (`StagedAt`, see
`docs/detailed-designs/collection/run-collection-pipeline/README.md`).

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

- Branch `journey/31-live-cards` in its own worktree, from `main`. The Dashboards requirements, mocks,
  design-system pages and designs were written on branch `docs/dashboards`; if `main` does not yet contain
  `docs/detailed-designs/dashboards/`, base the branch on `docs/dashboards` instead and say so in the PR.
- Journey 27 must be merged first, since it builds the collection card. If it is not on `main`, stop work on this journey and report it as the blocker.
- Run the existing checks once before changing anything, so you know the baseline: in `frontend/`,
  `npm ci`, `npm run lint`, `npm run format:check`, `npm test`, `npm run build`, `npm run e2e`; in
  `backend/`, `dotnet build Keryx.slnx` and `dotnet test Keryx.slnx`.

## Phase 1: Align the requirement, design and mocks (`engineering-requirements`, `writing-software-design-documents`, `writing-html-mocks`)

The requirements (`docs/specs/L2.md`), the detailed designs (`docs/detailed-designs/dashboards/`), the mocks (`docs/mocks/pages/dashboards/`,
`docs/mocks/dialogs/`, `docs/mocks/notifications/dashboard-toast/`) and the design-system pages already exist.
This phase checks they agree for this journey and fills the gaps before code. It is not a rewrite.

- Read L2-102 (AC2 for `live_feed`), L2-107, L2-110 AC5 and L2-111 (AC2 and AC3) in `docs/specs/L2.md` (a requirement's exact words beat any summary here), the designs
  `docs/detailed-designs/dashboards/live-cards/` and `docs/detailed-designs/collection/run-collection-pipeline/`, ADR 0016 (live dashboard cards poll the card data endpoint) in `docs/adr/`, and the mocks named in those requirements.
- Settle these known gaps for this journey, each the simplest way that fits, and record each in the
  requirement, the design's open questions or an ADR:
  - A card-data read returns at most 10 items (L2-106 AC5), so more than 10 items stored between two polls
    would never appear, against L2-107 AC1. Settle it (for example, the live feed reads items since the
    last one it holds) and reword whichever requirement changes.
  - After a run publishes, every item carries the run's start time, while the mock shows each item's own
    time. `StagedAt` gives each item its own time; confirm and record it.
  - The mock puts the pause control on the live feed only; the requirement gives it to every live card.
    Follow the requirement and correct `docs/mocks/pages/dashboards/running.html`.
- If a screen state this journey needs has no mock, add it with `writing-html-mocks` and run
  `python .claude/skills/writing-html-mocks/scripts/check_mocks.py docs/mocks` (0 errors).
- If you change a design, re-render its diagrams and keep `docs/detailed-designs/README.md` in step.
- Commit this phase on its own before the first code slice.

## Phase 2: Incremental implementation (`implementing-incrementally`, test-first)

- Plan thin vertical slices. A suggested order, which you can adjust:
  1. `StagedAt` on staged articles: the migration in `Keryx.Infrastructure`, run from `Keryx.Cli`, and the
     pipeline setting it.
  2. `live_feed` card data: articles and events as stored, with the Show setting; outside a run, the last
     run's newest items.
  3. Polling every 3 seconds while a run is in progress, newest first, at most 50 items held, driven by
     `FakeTimeProvider` in backend tests and Playwright's clock in specs.
  4. The collection card following a run through the shell's `CollectionWatcher`, within 5 seconds.
  5. Metric cards every 60 seconds; the other types once when a run ends.
  6. Pause and Resume on every live card; no requests while paused, hidden or out of view, one read on
     return.
  7. One polite announcement at most every 30 seconds; no animation under reduced motion.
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
- Run the one-hour heap sweep on request (L2-111 AC2) with a running collection on the fixture, and record
  the result in the lessons-learned entry.

## Phase 3: Close the journey

- Add `## Journey 31: Staff watches live cards` to `docs/lessons-learned.md`, in the style of the existing entries: what
  slowed it, new lessons, how earlier lessons worked.
- Refresh `docs/estimates/` with the `estimating-designs` skill (add a Dashboards subsystem file if none
  exists yet) and set journey 31's "Complete %" in `docs/journeys.md` to its true value.
- Make the requirement, design, mocks, design-system pages, tests and code agree with what was built.

## Done means

- With a collection running, the live collection and collection cards update within 5 seconds without a
  reload, keep at most 50 items, can be paused, make no requests when paused, hidden or out of view, and the
  heap stays within 10% over an hour.
- All the new and existing tests pass: `npm run lint`, `npm run format:check`, `npm test`, `npm run build`
  and `npm run e2e` in `frontend/`; `dotnet format Keryx.slnx --verify-no-changes`, `dotnet build Keryx.slnx`
  and `dotnet test Keryx.slnx` in `backend/`. The initial bundle is no larger than on `main`.
- The requirement, design, mocks, lessons learned, estimates and `docs/journeys.md` agree with the code.
- The work is on `journey/31-live-cards` with a PR to `main` (titled for the journey, as earlier journey PRs
  were). Fetch and rebase onto `main` first, because another session may have pushed to it.
- Only then end the run, with a short summary of what was built, the decisions made along the way, and
  anything deferred.
