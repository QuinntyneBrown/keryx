# Feature: Journey 29, Staff resizes and reorders cards

## Goal

Staff arrange their dashboard. Each card's menu offers the five **sizes** (small, wide, tall, large, full),
checked for the current one, and the change is announced politely. **Edit layout** turns on edit mode: the
button reads "Done" with `aria-pressed="true"`, each card shows a drag handle and a resize corner, and each
card's menu gains "Move earlier" and "Move later" (disabled at the ends). Dragging a card moves it, dragging
its corner snaps to the nearest size, and every drag has its menu alternative (WCAG 2.5.7). Order and sizes
are saved through `PUT /admin/v1/dashboards/{id}/layout` and come back the same in another browser; five quick
resizes save in order and the last one wins.

Today cards have fixed sizes and order (journeys 26 to 28), and the save pipeline with `If-Match`, the
conflict state and rollback exist from journey 28. The bento's sizes are pure CSS from `data-size`.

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

- Branch `journey/29-arrange-cards` in its own worktree, from `main`. The Dashboards requirements, mocks,
  design-system pages and designs were written on branch `docs/dashboards`; if `main` does not yet contain
  `docs/detailed-designs/dashboards/`, base the branch on `docs/dashboards` instead and say so in the PR.
- Journey 28 must be merged first. If it is not on `main`, stop work on this journey and report it as the blocker.
- Run the existing checks once before changing anything, so you know the baseline: in `frontend/`,
  `npm ci`, `npm run lint`, `npm run format:check`, `npm test`, `npm run build`, `npm run e2e`; in
  `backend/`, `dotnet build Keryx.slnx` and `dotnet test Keryx.slnx`.

## Phase 1: Align the requirement, design and mocks (`engineering-requirements`, `writing-software-design-documents`, `writing-html-mocks`)

The requirements (`docs/specs/L2.md`), the detailed designs (`docs/detailed-designs/dashboards/`), the mocks (`docs/mocks/pages/dashboards/`,
`docs/mocks/dialogs/`, `docs/mocks/notifications/dashboard-toast/`) and the design-system pages already exist.
This phase checks they agree for this journey and fills the gaps before code. It is not a rewrite.

- Read L2-104 (AC2 to AC6), L2-105 AC4, L2-108 (AC1 for the layout endpoint, AC4 for the layout check), L2-110 (AC3 to AC5) and L2-111 AC1 in `docs/specs/L2.md` (a requirement's exact words beat any summary here), the design
  `docs/detailed-designs/dashboards/arrange-cards/`, ADR 0018 in `docs/adr/`, and the mocks named in those requirements.
- Settle these known gaps for this journey, each the simplest way that fits, and record each in the
  requirement, the design's open questions or an ADR:
  - A latest-event card at small or wide size has too little room: its title and facts fall out of sight.
    Either limit `latest_event` to tall and large in L2-104, or define a shorter body for small and wide;
    record the call and update the mocks and `docs/design-system/components/dash-card.html`.
  - The CDK drag-and-drop module must be a lazy chunk (L2-111 AC1). Measure it and record the result.
- If a screen state this journey needs has no mock, add it with `writing-html-mocks` and run
  `python .claude/skills/writing-html-mocks/scripts/check_mocks.py docs/mocks` (0 errors).
- If you change a design, re-render its diagrams and keep `docs/detailed-designs/README.md` in step.
- Commit this phase on its own before the first code slice.

## Phase 2: Incremental implementation (`implementing-incrementally`, test-first)

- Plan thin vertical slices. A suggested order, which you can adjust:
  1. `PUT /admin/v1/dashboards/{id}/layout`: a layout listing exactly the dashboard's cards once each, else
     `400 layout_invalid`; `If-Match`; audited.
  2. Size from the card menu (`menuitemradio`, checked), saved and announced.
  3. Edit layout on and off (Done, `aria-pressed`, Escape), with the grips and resize corners.
  4. Move earlier and Move later in the card menu, disabled at the ends, with focus kept on the moved card.
  5. Pointer drag to reorder and corner drag to resize, loaded lazily only in edit mode.
  6. Five quick resizes saved in order, the saved state matching the screen.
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

## Phase 3: Close the journey

- Add `## Journey 29: Staff resizes and reorders cards` to `docs/lessons-learned.md`, in the style of the existing entries: what
  slowed it, new lessons, how earlier lessons worked.
- Refresh `docs/estimates/` with the `estimating-designs` skill (add a Dashboards subsystem file if none
  exists yet) and set journey 29's "Complete %" in `docs/journeys.md` to its true value.
- Make the requirement, design, mocks, design-system pages, tests and code agree with what was built.

## Done means

- Staff resize and reorder cards from the menu, by keyboard and by dragging in edit mode; the layout is saved
  in order, matches in another browser, and the drag code never reaches the initial bundle.
- All the new and existing tests pass: `npm run lint`, `npm run format:check`, `npm test`, `npm run build`
  and `npm run e2e` in `frontend/`; `dotnet format Keryx.slnx --verify-no-changes`, `dotnet build Keryx.slnx`
  and `dotnet test Keryx.slnx` in `backend/`. The initial bundle is no larger than on `main`.
- The requirement, design, mocks, lessons learned, estimates and `docs/journeys.md` agree with the code.
- The work is on `journey/29-arrange-cards` with a PR to `main` (titled for the journey, as earlier journey PRs
  were). Fetch and rebase onto `main` first, because another session may have pushed to it.
- Only then end the run, with a short summary of what was built, the decisions made along the way, and
  anything deferred.
