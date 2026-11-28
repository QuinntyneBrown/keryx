# Keryx

Keryx is a news aggregator for everything Christian and fitness (events, new organizations, churches
and their news), primarily in Toronto and the GTA, and also around the world. It is an API first,
with no public website: background **workers** search daily and add or update records, other
products (such as Christian Fitness) call the **API** for what they publish, and staff use a small
**admin web app**, strictly an admin UI, to see worker runs and run minor queries.

**Prefer best practice.** Choose the platform's established best practice (Angular, .NET,
Playwright, WCAG) over the expedient way; a departure needs an ADR giving its reason. If a rule here
or in an ADR conflicts with it, say so and propose the correction; do not work around it silently.

## Folder structure (mandated; new folders are added here)

```text
├── frontend/                Angular workspace: angular.json, ESLint, Prettier, Playwright
│   ├── projects/admin/      admin app: app.config.ts, routes, pages, dialogs
│   ├── projects/components/ presentation components (inputs/outputs only, BEM)
│   ├── projects/domain/     pure rules and helpers, with unit tests
│   ├── projects/api/        contracts: DTO types, service interfaces, injection tokens
│   └── e2e/                 Playwright specs, page-objects/, fixtures/
├── backend/
│   ├── src/                 *.Domain, *.Application, *.Infrastructure, *.Api, *.Worker, *.Cli
│   └── tests/               *.Application.Tests, *.Api.Tests (* = Keryx)
├── tools/                   video-record/, video-audio/, video-build/: make the slice films;
│                            deploy/: what a release runs into
└── docs/                    specs/, detailed-designs/, mocks/, design-system/, adr/, videos/, prompts/
```

## Frontend

- **Dependency direction.** The app uses all three libraries; `components` and `domain` use only
  `api`; none imports an app. `app.config.ts` alone binds every token. ESLint enforces this rule; a
  new library updates both in one change. Prefer small lazy libraries; a second app needs an ADR.
- Current Angular: standalone, signals, `OnPush`, zoneless. Selectors use one prefix; names omit it.
- **Every design-system component is built once and reused (mandatory).** Each page in
  `docs/design-system/components/` is `components/src/<name>/`, with its block name, anatomy,
  variants, states and tokens, inputs and outputs only (no app service, token or router). Before
  markup, find or build it there; never duplicate or rename one (no `form-alert` for `alert`).
  Orchestrating pages and dialogs stay in the app; other composites compose the library.
- **File per type**: `name.ts`, `.html`, `.scss`; no inline `template`, `styles` or `style=`.
- **One encapsulated BEM stylesheet per component**: never `ViewEncapsulation.None`, never another
  block's styles. Keep the design system's block names and the mocks' classes (e2e locators use
  them). An accessibility state is an attribute (`aria-current`, `disabled`), styled through it.
- Global styles hold foundations only; tokens are read by role, never hex; fonts are self-hosted.
- **Declare each `ng-content` slot once**: a component rendering `<a>` or `<button>` puts its slots
  in one `<ng-template>` for `ngTemplateOutlet`; a consumer puts one `@if` per `[slot=…]` node.
- Many-case logic lives in a unit-tested service or helper behind a contract and injection token,
  not a component. A contract refuses with a `code` screens branch on; users see a generic message.
- **No inline forms or hand-rolled modals**: editing opens a CDK Dialog or a screen.
- **Aggregated text is untrusted**: anything from a source or a user (titles, names, error strings)
  renders as text, never HTML, and a source link opens only as `http(s)`.
- Everything works by touch (targets ≥ 44 × 44 px) and keyboard; colour never carries a state alone.

## Backend

Clean architecture: `Domain` (zero deps) ← `Application` (MediatR handlers, DTOs, `IAppDbContext`,
source contracts) ← `Infrastructure` (EF Core, migrations, auth, source clients) ← `Api`, `Worker`.

- Business rules live in handlers and domain services; a controller or worker checks nothing and
  sends one MediatR request. A CLI command migrates, never API startup; seed data is idempotent.
- Endpoints require authentication by default (fallback policy); `[AllowAnonymous]` is explicit. A
  consuming product authenticates as an API client; admin endpoints require a staff policy.
- **The API is a product contract**: versioned, documented (OpenAPI) in the same change (as is any
  setting a deployed system needs), paged and bounded on every list, never broken in place (a
  breaking change is a new version and an ADR). Check a change Christian Fitness would notice
  against its repository first. Errors are ProblemDetails with a `code` where a client branches.
- Telemetry is OpenTelemetry. No log, metric or span carries a contact detail, a token, an API key,
  a query string or a body; a route is recorded as its template.
- **Tests.** No real database or network: EF Core InMemory, one store per fixture, faults injected
  through `IAppDbContext` (InMemory raises no `DbUpdateException`), sources faked behind contracts.
  Never sleep in any suite: await an event with a timeout naming what did arrive, or advance
  `FakeTimeProvider` (worker schedules too). A test class shares store and clock in any order: start
  past rate windows, advance to each threshold, run a worker's handler directly (no background
  service in the shared host). The acceptance test through the API proves each slice (a worker's:
  fake source in, API out); a rule with a case table also gets a direct domain or handler test, one
  case per row, the inline table and tolerance shared by both stacks. Analysers run on tests too.

**Workers and ingestion.**

- Every search and fetch goes through an `Application` contract with its `Infrastructure` client.
- **Ingestion is idempotent**: a stable identity (source and source key, or a normalized match)
  means a rerun changes nothing and counts no update, and what two sources both found is one record.
- **Every record keeps its provenance**: source, URL, first and last seen. No source, no fact.
- **Every run is recorded**: worker, start, finish, outcome, and records added, updated and
  unchanged, served as numbers, never words. A failed run records its failure and stops no other.
- **Be a good citizen of each source**: respect `robots.txt` and terms of use, identify the client,
  rate-limit, back off, time out every call; store facts and a link, not a copy.
- **Fetched content is untrusted**: validate and bound it, and follow no URL to an internal address.
- A record carries where it is and UTC times with their zone; the schedule reads `TimeProvider`.
- No private individual's contact details; a named person appears only as the source published them.

## E2E (Playwright) and CI (GitHub Actions)

- No real backend or database: fixtures answer API requests, and an unanswered or off-localhost
  request or a page error fails the spec. One page object per screen or dialog owns the selectors
  (none in a test); specs import `test`/`expect` from the shared fixture. Chromium only.
- Only behaviour specs run by default; visual, responsive, accessibility and heap sweeps stay
  current but run only on request, and baselines change only after an intended mock change.
- CI is always green and under 5 minutes: lint, format, build and one critical acceptance path per
  feature (unit tests run locally). A flaky or slow check is fixed or removed, never retried.

## Lazy loading and memory (the top frontend priority)

The app stays as smooth after an hour on a low-power device as at the start; this outranks every
other frontend rule. A change that grows the initial bundle or leaks memory is not done.

- **Load only what is needed now**: routes by `loadComponent`/`loadChildren`, heavy or below-fold UI
  by `@defer`, large and feature libraries dynamically; raising a budget needs a stated reason.
- **Release everything you acquire** with its owner: subscriptions (`takeUntilDestroyed`), timers,
  `requestAnimationFrame` loops, listeners, observers, `AbortController`s, object URLs.
- **Bound what grows**: windowed session buffers and server-side paging, never a whole table loaded.
- **Scope state to its use**: a screen's services go on its routed component's `providers` (route
  providers outlive the visit), not in `root` unless the whole app shares them.
- **Prove it.** A heavily allocating feature keeps a stable heap over repeated visits (on request).

## Incremental implementation and ATDD (mandatory for product code)

Every change to user-impacting product code (admin app, libraries, backend, workers, API) needs a
requirement and a detailed design first, and a mock if a screen changes; mocks, designs, the design
system, docs and test-only changes are exempt (no tests). Invoke and follow the
`implementing-incrementally` skill, with ATDD, a small slice at a time: read
`docs/lessons-learned.md` and apply what fits, write Given-When-Then criteria and the acceptance
test (backend: through the API; frontend: Playwright with page objects), see it fail for the
expected reason, implement only that slice, refactor green, run regression checks, and add its entry
before merging (what slowed it, new lessons, how earlier ones worked). No bulk implementation, tests
added afterwards, weakened tests or architecture tests (structure, naming, banned APIs,
traceability): tests prove behaviour. Keep requirement, design, mock, tests and code aligned.

## Development

- **Workspace.** A worktree and its own `npm ci` per slice, never a symlinked `node_modules`; stage
  named paths; never stash or overwrite another session's work; use a free port.
- **Shell, edit scripts.** Judge commands by exit status, never through a pipe; `cd` to absolute
  paths; quote zsh globs; macOS lacks `sed` `\b` and `timeout`. Take old text from the file as it is
  now, assert every match in every file before writing any, never commit in the same command.
- **Before code.** See what earlier slices built; a requirement's exact words beat a plan's summary;
  find new UI's host screen; add a missing mock state or ADR stand-in; never invent.
- **Honest red.** A test that never failed proves nothing: break the rule and watch it fail. Work
  expected values from the fixture; make bad data bad by construction; prove absence by exact keys.
- **Initial bundle.** First use of an `@angular/core` or CDK API, even lazily, can grow `main`: read
  the initial total after each, diff `--stats-json` against the base, reuse what is paid for.
- **Angular.** Bind a lazy component's tokens where it is created; attribute inputs use
  `booleanAttribute`; no output is named for a DOM event; inter-element whitespace drops (`&ngsp;`);
  a component-host ref needs `read: ElementRef`; close a CDK Dialog by its ref before navigating.
- **Shared fixture.** It answers guards and common endpoints, so a new guard, default or shared-flow
  call means grep its specs and run the whole suite. Failures are handlers; await each fixture call;
  fake third-party scripts by URL; read no file outside the project (sparse CI checkout).
- **Playwright's clock.** Paused, it stalls zoneless rendering, lazy loads and navigation: step
  frames with `toPass({ intervals: [0], timeout })`, resume to navigate. `fastForward` fires each
  timer once; pin times to it, in UTC. Playwright waits on `aria-disabled`: use focus and key.
- **Shots.** Check screens against the richest mock and every input value; render touched diagrams.
