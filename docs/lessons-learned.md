# Lessons learned

One entry per journey of [journeys.md](journeys.md), added before it merges. Read this file
before starting a journey and apply what fits.

Each entry records what slowed the work, the new lessons it taught and how earlier lessons
worked when applied. Newest entries go at the bottom.

## Journey 1: Scaffolding

**What slowed it**

- **A stale premise.** The work assumed the design system was on `main`; it was on another
  branch, and had to be cherry-picked before a component could be built from it. Check that
  each input a journey names is on the base branch before starting.
- **Running a mutated build.** After a mutation proof the sources were restored but not
  rebuilt, so a manual check ran the broken binary and seemed to show a leak of the query
  string into a span. Rebuild after restoring, before running anything from `bin`.
- **A metric shared by every host in the test process.** The OpenTelemetry SDK listens to a
  meter by its name, process-wide. In a test process one host's provider therefore aggregates
  every host's requests, and when any host is disposed the metric they shared is ended: the
  next host to start gets a second metric of the same name. A test that read "the"
  `http.server.request.duration` metric read the wrong one now and then: it passed every
  local run and failed on CI's first. Read every exported metric of that name, ask for a
  route no other test uses, and flush a provider once, from a host of the test's own. Spans
  cross hosts the same way: match a span by a trace id the test chose.
- **A race fixed on a guess.** The same test had failed once before, and the first fix assumed
  the span was exported before the duration was recorded. A short probe later showed the
  opposite (the measurement comes first, on the request's own thread) and the real cause
  above. Probe the order of events before fixing a race; a fix that only makes the failure
  rarer is not a fix.
- **A failure log nobody can prevent.** On a database that was never migrated, the Npgsql
  provider looks for the history table by selecting from it, so the first `migrate` logs one
  failed command. No public EF Core API avoids it; `tools/deploy/configuration.md` says to
  expect the line.
- **Long shell commands were refused.** A heredoc editing several files, or `git` joined to
  other commands, could not be checked against the worktree and did not run. Edit files with
  the editor and keep each `git` command plain and alone.

**New lessons**

- **Validate settings before the host starts.** `ValidateOnStart` alone makes the host log its
  own "Hosting failed to start" with a stack trace beside the clear line, and two failing
  options classes arrive as one `AggregateException`. `HostRunner` validates first and handles
  both shapes.
- **Write the message yourself.** A data-annotations message is wrapped in the framework's own
  sentence; `Validate(delegate, message)` gives exactly "Missing required setting: `<key>`".
- **Proving "not yet" with a fake clock.** With `FakeTimeProvider` and a `PeriodicTimer`, show
  that nothing happened by stopping the host, which finishes any check wrongly started, and
  then counting; never by waiting.
- **One in-memory store per fixture needs one root.** Hosts that must see the same data (the
  API, the CLI's entry, a test's reader) share an `InMemoryDatabaseRoot`; a store name alone
  is not shared across service providers. Replacing the provider means removing both
  `DbContextOptions<T>` and `IDbContextOptionsConfiguration<T>`, or Npgsql stays configured
  beside InMemory.
- **A span allow-list beats a block-list.** The instrumentation adds tags by version;
  `TelemetryRedactionProcessor` keeps four and drops the rest, so a new tag is private until
  someone adds it. Filter `Microsoft.AspNetCore` logs to `Warning`: their information lines
  print full URLs.
- **Prove a lazy chunk by breaking it.** The spec that the shell loads outside the initial
  bundle passed at once; importing the shell statically made it fail, which is the proof. The
  build's budget was proven the same way, by lowering it below the real total.
- **An empty slot leaves its wrapper.** A component that wraps projected content hides the
  wrapper with `:empty`, or the gap and the padding stay.
- **A health call that retries hides the answer.** `curl --retry` treats `503` as a reason to
  retry; call `/health/ready` once and read the status.
- **Run CI's steps locally first, and expect CI to differ.** Each job's steps were run as CI
  runs them before the workflow was pushed: Release for the backend, and the built app for the
  frontend (`KX_SERVE_BUILT=1`). The workflow itself was right first time; the runner's
  different timing still found the shared-metric failure above. A test that depends on what
  other test classes do at the same moment passes locally by luck.

**How earlier lessons worked**

This is the first entry; the rules in `AGENTS.md` under "Development" stood in for earlier
lessons and held. Judging every command by its exit status caught a format failure a pipe
would have hidden. "Honest red" caught tests that passed at once and proved nothing until the
rule was broken. Reading the initial total after each new Angular API kept `main` inside its
budget (223.86 kB against 250 kB). Keeping background services out of the shared test host,
and running the worker's host on its own, made every schedule test deterministic.

## Journey 2: Staff signs in

- The first endpoint-protection test returned 200 before the fallback policy and 401 after it.
  Check endpoint selection before authorization so an unknown route keeps its documented 404.
  Explicit anonymous metadata on test-only error and telemetry probes keeps their existing
  behavior observable with the production fallback enabled.
- Checking only a successful controller action misses refusals and missing routes. Register
  the admin cache header before the error and authentication middleware, then assert the header
  on each response through the API.
- Run the secure-cookie anti-forgery validator on admin mutations. Its secure transport
  check also runs on safe methods when invoked directly. Test token issuance and submission with one HTTPS client so the cookie takes
  the same path it does in the browser.
- A fixed OpenID Connect discovery document in the API fixture lets the production challenge
  handler generate the redirect, nonce, state and PKCE values without contacting an identity
  provider. Keep a separate startup check for missing deployment settings.
- Verify the current-person endpoint separately for an anonymous browser, an authenticated
  non-staff identity, and a staff identity. Assert the exact JSON field names so a provider
  subject or additional claim cannot become part of the response by accident.
- Test the full code exchange with an in-process provider that signs its ID token and echoes
  the challenge nonce. For other API acceptance tests issue sessions through the cookie
  handler, so their cookies use the same ticket store. Advance the fixture clock to the exact
  expiry threshold; changing either comparison to strict greater-than fails its boundary case.
- Checking the sign-out cookie alone does not verify revocation. Retain the original cookie
  in the test client and send it again after sign-out to verify the server refuses it.
- A button's first class-map binding added over 5 kB of Angular styling code to the initial
  bundle. Using the existing components' attribute binding brought the initial total below
  the scaffold. The production CSS optimizer can also serialize 150ms as .15s. Compare the
  measured duration in milliseconds so a change in its value still fails the behavior test.
- The sign-in mock already supplies separate copy and actions for provider errors, session
  expiry and sign-out. Test each URL state directly. Keep the expiry message accurate for
  both idle and absolute limits, since the API returns the same code for both.
- The forbidden-screen mock shows a switch-account action. The design specifies the complete
  sequence: obtain the anti-forgery token, end the old session, and request the provider account
  chooser. Verify the outgoing provider query as well as the browser request.

**Journey 2, closing slices (shell person, Not found, Settings › Account, expiry)**

- **What slowed it.** Moving the placeholder into a child route grew the initial bundle by 3.2 kB,
  and three bisections (the button template, the outlet, the route shape) each cleared their
  suspect. `NG_BUILD_OPTIMIZE_CHUNKS=0` showed the cause: the build's chunk optimiser folds small
  chunks shared by several lazy screens into `main`. Try that switch before bisecting. Diff
  `--stats-json` inputs with paths normalised from `node_modules/` onward; a second checkout's
  absolute paths otherwise hide every match.
- **A projected icon is styled through its wrapper.** `::slotted` does nothing under emulated
  encapsulation, and a selector into `kx-icon` styles another block. Set `color` on a wrapper
  element the component owns; the icon strokes in `currentColor`.
- **A button that navigates is a link.** The mocks write `<a class="btn" role="button">`; the
  library renders `<a class="btn">` (ADR 0006). Locators by BEM class are unaffected.
- **A missing state is a mock first.** Sign-out failure had no mock; adding
  `settings/sign-out-failed.html` (and its entry in the manifest, the index and every state bar)
  took minutes and gave the spec its copy.
- **Pin a port per worktree.** `reuseExistingServer` would run a spec against another
  checkout's server on the default port; `KX_ADMIN_PORT` set per worktree avoids it.

**How earlier lessons worked.** "Prove a lazy chunk by breaking it" and "honest red" both held:
the expiry spec passed at once and was proved by breaking the guard's `session_expired` mapping.
"Read the initial total after each new API" caught the 3.2 kB growth in the same slice it
happened.

## Journey 3: Staff adds a source

**What slowed it.** The journey was four designs deep (add, test fetch, fetch respectfully,
the list it lands in) and needed a scorer, a fetcher, a regions endpoint and the first CDK
dialog before the screen could exist: 14 slices, against a 4-day estimate. The initial bundle
went over budget twice, and the CDK Dialog alone pushed it past 250 kB (ADR 0009).

- **A mutation that does not compile proves nothing.** The test run picks up the last binary
  that built, so the "failing" rule is still in place. Check the build's exit status before
  reading a mutated run's results.
- **Two guards can hide each other.** Removing the per-hop safety check on redirects passed
  because the robots.txt lookup refused the same host first. Prove a doubled guard by removing
  both, then each, and say in the test which one it proves.
- **Each new Angular feature has an initial-bundle cost, even in lazy code.** A signal
  `contentChildren` query cost 6.6 kB and the first `@for` about 5 kB. A `cells` input of
  `TemplateRef`s did the same job for nothing. The CDK Dialog costs about 15 kB of core and
  RxJS that cannot be split. Bisect with `--stats-json`; a build over budget writes no stats,
  so raise the budget for the measurement only.
- **An input named `id` duplicates the host attribute.** `#source-url` then matched the host and
  the control. Name it `controlId`.
- **The CDK leaves `aria-modal` false.** Pass `ariaModal: true`, and label and describe the
  container by the dialog's own ids.
- **Enter submits only with a submit button.** Every `kx-btn` was `type="button"`; a `submit`
  attribute on `btn` lets the dialog's form handle Enter and the button alike.
- **A new call in a shared flow breaks every spec that walks it.** The test on blur made six
  existing specs send an unanswered request. Answer it in the spec's shared helper, since later
  registrations take precedence, and add it explicitly where a spec builds its own handlers.
- **Prettier rewraps imports.** An edit script matching the old one-line import failed its
  assertion and wrote nothing, as it should. Take old text from the file as it is now.

**How earlier lessons worked.** "Honest red" caught two weak tests: the user-name rule passed
its mutation until a row without a password joined the table, and the close lock was proved by
removing `disableClose`. "Read the initial total after each new API" kept every frontend slice
at the same 253.40 kB after the dialog. The deferred pieces are recorded where they will land:
the next run's time in the toast (journey 4), "Edit source" on the warning toast (journey 17),
the audit entry on create (journey 24), and the list's held and 30-day counts (journeys 5–6).

## Journey 4: Worker collects on schedule

**What slowed it.** Three designs (schedule, pipeline, run record) met in one worker, with many
`<TO SUPPLY>` values to settle: the re-check bound, the pickup interval, the skipped start's
severity, the issue prefix, the held-only outcome and the reading of the clock-change days. The
pipeline's later stages need tables from journey 5, so ADR 0010 records what arrives when.

- **Capture `$?` before anything else in the same line.** A mutation loop printed
  `"$(basename $f) … test=$?"`: the command substitution ran first, so every mutation "survived".
  Assign `t=$?` straight after the command, then print. When every mutation survives, suspect
  the loop before the tests.
- **A timer's due time is not its identity.** `SignallingTimeProvider.TimerAsync(30 s)` matched
  the readiness gate's 30-second timer instead of the scheduler's, so the test advanced before
  the scheduler had ticked; it failed once in a full run. Choose a due time no other timer of
  the host uses, and list the host's timers (here 10, 30, 60 seconds) in a comment.
- **A guard that no behaviour reaches is dead code.** Skipping the spring-forward hour changed
  nothing: the missing time maps onto the next slot's instant. Its mutation survived, and the
  guard was removed rather than kept "for clarity".
- **A test's setup can make a rule unreachable.** The later-stage reset, the execution guard,
  close-on-success and the sanitizer all survived their first mutation because the test's data
  never needed them (later stages already not run, a lease already free, a closed issue replaced
  anyway, an address with nothing to strip). Each needed one more line of setup.
- **A new hosted service changes every worker test.** The runner made the scheduler tests'
  worker execute runs too, and the worker needed the fetch contact URL, so the startup
  validation test failed until its arguments gave one. Run the whole worker suite after adding
  a hosted service.
- **Analysers name things.** CA1711 refused `RunCollection` (ends in "Collection"); the design's
  own `RunCollectionCommand` was the answer.

**How earlier lessons worked.** "A mutation that does not compile proves nothing" caught two
mutations that failed to build and one with unreachable code. "Two guards can hide each other"
did not arise; "a new call in a shared flow breaks every spec that walks it" did, in its backend
form (a new required setting). Deferred, and recorded where they land: `next_run_at` served on
`/v1/status` and the admin overview (journeys 10 and 13), the toast's next-run time (journey 13),
the store-failure and API-unchanged criteria with the store stage (journey 5), issue listing and
muting (journey 20), and the news query and platform sources (their clients).

## Journey 5: Worker ingests idempotently

**What slowed it.** Three designs (ingest-idempotently, store-records, keep-facts-not-copies)
met in two stages, with `<TO SUPPLY>` values to settle: the item-URL rules, the merge window's
clock, the over-long title and tag, the category rule, the organization kind, the event
module, the DST reading of an event's local time and the noindex count. The headline merge
needs "the same organization", so organizations moved ahead of merging in the slice order.

- **zsh does not split an unquoted variable.** A mutation loop passed `--filter` and its value
  in one variable; zsh handed `dotnet test` a single argument, every run errored, and every
  mutation looked killed. Pass each argument in its own quoted variable, and start every loop
  with a control run that changes nothing and must pass.
- **A test fixed to one machine's zone hides a rule.** `DateTime.TryParse` converts an offset to
  the machine's zone; on a Toronto machine with a Toronto region, dropping the zoned branch
  changed nothing. A case whose region zone differs from both the machine's and the offset
  (`+01:00` read for `Europe/London`) proves it anywhere.
- **Ask what decides order before asserting it.** Sources reach the reader in the order they
  answer, so "which item becomes the article" in a same-run merge varied between runs. Assert
  the order-free facts (one article, both links), and make an order a rule only where the code
  fixes it (organizations are named by the earliest-added source).
- **A fingerprint is a list of what counts as a change.** The event's time was not in the
  article's fingerprint, so a moved event was "unchanged"; then the staged row rebuilt its facts
  without the event, so every event counted as updated. A test for each direction caught one
  each.
- **The context remembers what it saved.** Discarding a failed run's staged rows by query was
  dead code: the same context had staged and saved them, so its tracked rows were enough. The
  surviving mutation said so.
- **Analysers name things, again.** CA1716 refused `Event`; it is `EventRecord`.
- **A session does not outlive a jump of the clock.** Opening the staff client before advancing
  the fake clock six hours gave a 401; open it after.

**How earlier lessons worked.** "A guard that no behaviour reaches is dead code" removed the
spring-gap branch in `EventTime` at once. "A test's setup can make a rule unreachable" found the
link-only merge test that never reached the live-article organization filter, and the
fail-first store fault that never saved a row. "Capture `$?` first" held. Deferred, and recorded
where they land: the robots meta tag in HTML pages (the page parser, with website sources), the
null organization of a news-query item (the news client), `GET /v1/regions` and focus-area
regions (journeys 10 and 18), and serving events and organizations (journey 9).

## Journey 6: Worker scores and publishes

**What slowed it.** Little: the scorer, `RelevanceScore` and `PublicationPolicy` arrived with
journeys 3 and 4, and journey 5 already stored a score and a status. What remained was the
decision an article keeps (reason, threshold, who decided), the rule that a run never overrules
staff, and the frontend's copy of the case table.

- **Pick the float case by running it.** `0.1 + 0.2 + 0.3` drifts above 0.6 and `0.3 - 0.1`
  multiplies back to exactly 20, so neither caught a comparison made without rounding to
  hundredths; `0.57 * 100` (56.99999999999999) did. Print the value in `node` before writing
  the row.
- **Work expected scores from the weights in the test.** Writing "one topic in Toronto:
  0.6 × 1/3 + 0.4 = 0.60" above the items made the threshold cases (0.60 published at T 0.60,
  held at T 0.65) exact, with no guessing at the scorer.
- **An exact-keys assertion catches every new field.** The article's three new fields broke the
  keep-facts test's key list at once, which is its purpose: the list is updated deliberately.

**How earlier lessons worked.** "Start every mutation loop with a control run" ran first in
each loop and passed. "A session does not outlive a jump of the clock" was applied up front:
each test opens its staff client after its last advance. Deferred: the threshold help text and
the article detail that use `publicationStatusFor` (journeys 11 and 18), the staff decision
itself (journey 12), and an event with no linked article (none is made yet: every event comes
from an article).

## Journey 7: Staff issues an API key

**What slowed it.** The initial bundle. The API screen's first `[class.x]` binding brought
Angular's styling instructions into `main` (+4.66 kB, over the 255 kB budget) although the screen
is lazy; bisecting by putting files back to `HEAD` found it in three builds, and `[attr.class]`
with the whole class string brought `main` back. Five library components were also missing
(`badge`, `tag`, `callout`, `copy-field`, `check` with `check-list`) and were built first.

- **Bind `[attr.class]`, never `[class.x]` or `[style.x]`.** Every library component already did;
  a screen's template is no exception, because the instructions live in `@angular/core`, which
  is in `main`. Read the initial total after any new template binding form.
- **Ask "visible" of the dialog's `.dialog`, not of the CDK container.** The container has no box
  of its own (the panel is fixed-positioned), so `toBeVisible()` on `getByRole('dialog')` waits
  for ever; assert the role's name and description on the container, and visibility on `.dialog`.
- **A guard the disabled control already gives is dead code.** Removing `if (this.busy()) return`
  before a request left every test green, because the busy button is disabled; it was removed,
  not kept as untested defence.
- **Prove "gone when the visit ends" with a store that leaks.** A mutant that kept the revealed key
  in a module variable failed the leave-and-return test, which a mutant of the `onDestroy` reset
  alone could not show: the screen's store dies with the screen.
- **A rule that needs the next slice survives until then.** "A revoked client's name is free"
  survived the create slice's mutations and was killed by the revoke slice's test; note such
  survivors when they appear rather than forcing a test early.

**How earlier lessons worked.** "A session does not outlive a jump of the clock" struck again (a
one-hour advance gave 401) and was fixed by a five-minute gap that proves the same rule.
"InMemory raises no DbUpdateException" was applied up front: the name race is proven by the
`SaveFault` switch. Deferred: the 401 for a revoked key on `/v1` (journey 8), the audit entries
(journey 24), and the usage numbers in the table and the Revoke dialog (journey 21).


## Journey 8: Product reads articles

**What slowed it.** Test fixtures that did not mean what they said. A region outside the focus
areas (Scarborough) held every article back at a 0.48 score, so filter tests failed for a reason
that had nothing to do with filters; a "later than the run" date that was earlier than the run
put the no-time article in the wrong place. Both were the tests' arithmetic, found by reading the
seeded settings and the fixture clock, not the code. The ETag slice lost a run to `HttpClient`
rewriting `Cache-Control` as `max-age=60, private`.

- **Work a fixture's numbers from the seeded settings.** An item is published only when its topics
  and its region score at or above the threshold: use a focus-area region (Toronto, Mississauga)
  for anything a product must see, and say so in the test's comment.
- **Assert parsed headers, not their text.** `HttpClient` re-serialises `Cache-Control` in its own
  order; compare `CacheControlHeaderValue`'s fields (private, max-age and that nothing else is set).
- **A guard no request can reach today gets a direct test.** The ETag filter's "not 200" guard
  survived every API mutation because errors are thrown, not returned; `[ApiController]`'s
  automatic 400 is a returned `ObjectResult`, so a test of the filter with such a result proves it.
- **Fold a slice into the next when they share every file.** Filters were planned as their own
  slice but changed the same query, validator and cursor fingerprint as paging; they were built
  together with each rule still mutation-proven, and the journey kept six planned slices' worth
  of tests.
- **Keep the per-instance limits honest in the settings doc.** In-memory rate windows let n
  instances allow n times the limit; `tools/deploy/configuration.md` says so beside the setting.
- **Name the open decision when you close it.** Each `<TO SUPPLY>` this journey met (cursor expiry
  and fingerprint, the no-time sort, `org`'s code, store sharing, forwarded headers, the key names,
  the document's anonymity) was replaced in the design in the same commit as the code.

**How earlier lessons worked.** "Start a mutation run with a control" caught that a rewrite was an
equivalent refactor, not a mutant (`ObjectResult` pattern). "Inject DbUpdateException" was not
needed: nothing here writes. Deferred: AC3 of L2-032 names staff hiding an article, which arrives
with journey 12, so the changed-content case is proven here by a newly published article; the
Data Protection key ring is not yet persisted, so cursors (and sessions) do not survive a restart
or cross instances, and that store stays `<TO SUPPLY>` in authenticate-api-clients.

## Journey 9: Product reads events and organizations

**What slowed it.** A 500 with no log: the organization filters called a helper
(`ServedRecordFilters.ServedArticles(articles)`) inside a LINQ lambda, which EF cannot inline,
and the test host's logs are quiet. A throwaway test that sent the query through `ISender` and
printed the exception found it in one run. The cursor also had to change shape: a list sorted
by name needs a text sort value, which J8's time-only position could not hold.

- **Build an EF subquery outside the lambda and capture it.** `var served = ServedArticles(articles);`
  then `served.Any(...)` inside the `Where`/`Select`; a method call inside the expression is not
  translated.
- **When the API answers 500 in a test, send the request through `ISender` in a scratch test.**
  The exception comes back whole, with the expression EF could not translate; delete the probe.
- **Give a position a text sort value and serialise it as JSON.** A name may hold any character,
  so the cursor holds `{list, filters, sort, id}` as JSON inside Data Protection; time-sorted
  lists read `Time` from ticks. Changing the protector's purpose (`v2`) retires old cursors
  cleanly.
- **Seek with the comparison the database sorts with.** `Name.CompareTo(sort) > 0` follows the
  same collation as `OrderBy(Name)` in PostgreSQL and the same comparer in InMemory, so the seek
  and the sort agree; an ordinal comparison would not.
- **Name a related record only when it reads on its own endpoint.** A source names its
  organization only once that organization is listed, so no product meets an id that 404s.
- **A guard only Keryx's own key can reach gets a codec test.** Payloads protected with Keryx's
  key that are not positions (`null`, an array, missing fields), and ticks beyond
  `DateTimeOffset.MaxValue`, are proven refused directly, since no product can forge them.
- **A test that seeds too little issues no cursor.** Paging needs more listed rows than the limit;
  count what the seed lists, not what it adds.

**How earlier lessons worked.** "Work a fixture's numbers from the seeded settings" was applied up
front (focus-area regions, a topic word in every title meant to publish) and spared the
J8-style misses. "Assert every match before writing" saved a half-applied design edit: the script
refused to write, though the commands after it in the same line still ran; keep edits and
staging in separate commands. Deferred: source removal (journey 17) adds the active filter to
`/v1/sources`; an event whose article staff hide (journey 12) is proven gone then.

## Journey 10: Product reads reference data and status

**What slowed it.** Two test assumptions. The seeded news query is never fetched by a run (its
platform has no client yet), so "the news query fails" gave a run that succeeded; an unanswered
RSS source made the issue. And a leak check for the word "issue" matched the legitimate status
`completed_with_issues`.

- **Make a failure with a source the run actually fetches.** An RSS source nothing answers fails
  with `not_found`; a seeded news query is skipped and proves nothing.
- **A leak check's words must not be legal output.** Probe for what must never appear (a source's
  name, its address, a failure code), not for words the contract itself uses.
- **A mutant that does not compile proves nothing, and its test runs a stale binary.** Read the
  build status beside each mutant; redo it in a form that compiles (here, shifting the clock
  instead of replacing it with a literal).
- **Insert runs directly when the outcome is the input.** `Run.Start` then `Fail` through the
  `KeryxDbContext` gives a failed, running or other-worker run without staging a pipeline fault.

**How earlier lessons worked.** "Build an EF subquery outside the lambda" was applied first time:
the served-article counts inside the category and region projections are captured variables.
"Name the open decision when you close it" closed all five of this design's `<TO SUPPLY>`s.

## Journey 11: Staff reviews articles

**What slowed it.** Three tests that passed with the rule broken. Fast key presses through the
status tabs dropped a choice, but real key presses were too slow to show it until the keys were
dispatched in one task, and the bug was then in the Tabs component's dedupe against an input
that had not updated yet. A missing 300 ms debounce went unnoticed because the router cancels
superseded navigations, so only the last term was ever fetched. And the panel opened in a
CDK dialog that Playwright called hidden, because its container was 0 × 0 around a
`position: fixed` panel. Two Angular costs also surfaced: the first `[style.--x]` binding and
the first `@defer` each grew the initial bundle by about 6 kB from a lazy screen.

- **Dedupe where the state updates at once, never against an input.** A signal input changes
  only on the next change detection, so a component that ignores "the value I already have"
  drops a second change made in the same task. Emit every choice and let the owner of the state
  (here the page's query, set before navigating) decide.
- **Prove a same-task race by dispatching in one task.** `page.evaluate` sending each `keydown`
  to `document.activeElement` in a loop is deterministic; `keyboard.press` in a loop is not.
- **A debounce or a delay is proven by a fake clock in a unit test**, not by an e2e count: the
  router and `AbortController` hide extra requests. Put the timer in a small domain helper
  (`searchPause`, `skeletonDelay`) and advance `vi.useFakeTimers()` to 299 and 300 ms. In e2e,
  `page.clock.install()` then `runFor(1000)` fast-forwards past a pause when an absence after
  it must be shown.
- **No style bindings, no `@defer` until one pays for itself.** `[style.--value]` pulled 5.2 kB of
  styling instructions into `main`, and `@defer` 6.6 kB of its runtime, both from a lazy screen.
  An SVG with a bound `width` attribute draws a meter with neither inline styles nor style
  bindings (the lint rule forbids `[attr.style]`). Measure with the stats JSON of a base build in
  a scratch worktree.
- **Give a CDK dialog's pane a size when its content is fixed.** `width: '100%'` and
  `height: '100%'` make the dialog's box the panel's, so it is visible to tests and to
  assistive technology's geometry.
- **A line whose removal no test notices is either missing a test or dead.** Closing the dialog
  before navigating was redundant once the URL change closed it, so it went; a source fallback
  needed a renamed-source case to matter.
- **Extract a shared fetch helper at the third copy.** `readJson` replaced three private copies.

**How earlier lessons worked.** "Read the initial total after each new Angular API" caught both
6 kB growths before commit, and diffing `--stats-json` inputs against a base build named the
chunk at once. "Honest red" found all three weak tests above; each survived mutation and got a
test that fails for the right reason. "Close a CDK dialog by its ref" held: the page keeps the
ref and closes it when the viewport widens. Deferred: Publish and Hide in the panel (journey
12), "Run now" and the next run's time in the empty state (journey 15), "Export CSV" (journey
22).

## Journey 12: Staff publishes or hides an article

**What slowed it.** Little: the backend took three slices without a surprise, because the
article already kept staff decisions through later runs (journey 6). Two plan changes came from
reading the acceptance criteria against the slices. The Publish notification must carry a
working Undo, so a separate Undo slice would have shipped a dead button first; the two became
one slice. And "within the same session" needed the server to know the session, which the
cookie's ticket did not carry.

- **Fold a slice into the one whose output needs it.** When a criterion of slice A shows a control
  whose behaviour is slice B, build them together rather than ship a control that does nothing.
- **Put a server-side session's id in its ticket.** The ticket store adds the session's id as a
  claim before serializing, so every later request carries it, and a rule can say "only the
  session that did this". A session signed in before the claim existed has none, so the rule
  must refuse an empty id: two such sessions would otherwise match each other.
- **Make a design-time factory the startup project for migrations.** `dotnet ef migrations add`
  with `-s src/Keryx.Infrastructure` uses `DesignTimeKeryxDbContextFactory`; the API project has
  no EF design package.
- **Signal inputs still call `ngOnChanges`.** A library component can react to an input's
  transition (busy → idle) there, with a cleared `setTimeout` for after the render, and add no
  `effect` or `afterNextRender` to the bundle.
- **A dialog's component needs every input pushed.** A component opened by the CDK dialog takes
  no template bindings, so the page sets each input (`shown`, `busy`) through `setInput` when
  they change, and a test at the narrow width proves it.
- **`:host:has(> .x)` lets a child component share a flex row without a host class binding**,
  whose styling instructions would join the initial bundle.
- **A field the screen never shows proves nothing when it updates.** Clearing `status_reason`
  after a decision survived mutation (the alert shows only for statuses the rule set), so it
  went; Undo reads the article again instead, which the restored alert proves.

**How earlier lessons worked.** "Dispatch in one task" made the double-press test exact: two
`click()` calls in one `evaluate` reach the store before the button can be disabled, and the
store's guard is what stops the second. "Read the initial total after each new Angular API" held
the bundle at 254.19 kB. "Name the open decision when you close it" closed all seven of this
design's `<TO SUPPLY>`s, with auditing of decisions deferred to journey 24, which builds the
audit log. The journey 9 deferral is closed: an event whose article staff hide is no longer
listed or served.

## Journey 13: Staff checks the Overview

**What slowed it.** The screen's states. The plan had 8 slices; reading the mocks against the
criteria split the last one three ways (empty and page error, section errors, skeletons) and
moved following a run live to journey 15, whose "follow it live" it is, so it landed as 10. The
skeletons took the longest: the mock's bars are shorter than the lines they stand for, so the
lists below jumped 22 px when the status arrived, and a second pass found the Next run stat (a
small value with a sub-line) was the tallest of the row. Ten library components arrived with the
screen (`Stats`, `StatusCard`, `RunChart`, `SectionHead`, `List`, `IssueCard`, `Stack`, `Rail`,
`Progress`, `Spinner`), each from its design-system page.

- **Put a skeleton inside the element it stands for.** A skeleton line in the real `<p>` with a
  no-break space is exactly as tall as the line that replaces it at every breakpoint, where a
  bar of tuned height is right at one. Give a loading component the shapes of what will come
  (a stat's size, whether it has a sub-line) rather than a count. Text that wraps at XS cannot
  be foreseen; say so in the design instead of tuning for one string.
- **A bar's length as a `data-value` attribute with one rule per percent** keeps the design
  system's markup (`<li class="run-chart__bar">`, `<div class="progress__bar">`) without a style
  binding, and costs nothing in the initial bundle. Measured again here, the first `@defer` would
  have cost 8.6 kB and broken the budget, so `L2-088` AC4's defer gave way to AC1's budget, as
  journey 11 found.
- **Show a retry's answers together.** When "Try again" repeats four requests, a section that
  answers first makes the page stop being "all failed" and the error vanish while the rest are
  still pending. Hold each answer as a function and run them once the last is in; the busy button
  stays on screen as L2-073 asks.
- **"All failed" is not "not all ready".** A test that holds one section open while the others
  fail is what tells the page error (every request failed) from a partial failure, and it killed
  the two mutants the empty and page-error slice left alive.
- **A static `href` on a component's host passes an `href` check without the link.** Locate the
  rendered element (`.empty__actions .btn`), not the component tag, or the test proves the
  template, not the page.
- **A count that equals another hides which one a field reads.** Sources checked and sources OK
  were both 38 in the mock; a second case with 40 and 37 is what proved the bar reads the first.
- **A calendar rule counts calendar days in the zone.** "Since Mon" by weekday up to six days
  back is a difference of two `en-CA` day keys, not of 24-hour spans, which give different
  answers for the same day at different hours.

**How earlier lessons worked.** "Read the initial total after each new Angular API" caught
`@defer` (262.75 kB against a 255 kB budget) before it was committed, and the total ended at
253.71 kB. "Name the open decision when you close it" closed the design's issue-title and
navigation-target `<TO SUPPLY>`s, recording what waits for the Runs screen (journey 14) and for
following a run live (journey 15). "A line whose removal no test notices is either missing a
test or dead" removed a redundant `Math.max` seed, a rounding of an exact division, a dead
`min-width` and the progress bar's unreachable clamp.

## Journey 14: Staff reviews run history

Twelve slices: the shell's schedule endpoint, the list, the detail card, the pipeline, the
issues, a failed run, the problems filter, the empty and error states, loading, narrow screens, a
run in progress and Overview's links into Runs. The list and detail endpoints existed from
journey 4, so the backend was one new endpoint and two additive list fields. What slowed it:
Prettier rewrapping templates under edit scripts (four failed asserts, each reread), a
mutation loop whose control run failed on a flaky check, so its results meant nothing until the
check was fixed, and three `<TO SUPPLY>`s (detail error, the narrow way back, the running
publish line) that needed a mock state or a rule before code.

- **Run the control first and read it.** A mutation loop's unchanged run (`s/ZZZ//`) must pass;
  when it failed, every "killed" mutant beside it was noise. A check that raced a 300 ms timer
  under Playwright's clock was removed; the timer's delay is proven by its unit test.
- **A store that clears what a new choice replaces** shows the right thing while the next answer
  is pending: choosing a run clears the previous detail and its error, or the old run's heading
  (or its error) stays on screen under the new run's highlighted row.
- **Settle each read in `finally`.** Starting and stopping a skeleton timer from both the success
  and failure paths left gaps a mutant found; one `settle()` in `finally`, which does nothing
  once the visit has ended, covers both and never outlives the screen.
- **Disable a control only while it cannot work.** Disabling the filter whenever the list
  reloaded trapped a person who switched filters mid-load; the loading mock disables it only
  before the first list, and so does the screen.
- **A rotating element's bounding box grows.** Compare a spinner's `offsetWidth`, not its
  `getBoundingClientRect`, against the icons beside it.
- **A link can be narrower than 44 px only beside a full-size way to the same place.** The run
  chart's bars at 360 px are about 20 px wide; WCAG 2.5.8's equivalent-control exception and
  "All runs" carry it, written down in ADR 0011, rather than the 44 px rule being broken
  silently.
- **A taller control changes the skeleton it replaces.** Adding the 44 px "All runs" link made
  the chart's caption row taller, and the loading spec caught a 26 px shift; the loading card's
  caption line is now as tall as the link's target.
- **`afterNextRender` with an injector** moved focus after a route change (to "Back to runs", and
  back to the run left) without growing the initial bundle (253.71 kB before and after).

**How earlier lessons worked.** "Put a skeleton inside the element it stands for" made the Runs
skeletons line up first time at every width; the no-shift checks passed without tuning. "Avoid
`[class.x]` bindings" kept every new variant (stats, rail, spinner, section head) on attribute
bindings, and the initial total stayed at 253.71 kB through all twelve slices. "A count that
equals another hides which one a field reads" shaped the fixtures: the running run's sources
checked (38) differ from its total (64) and from its added count (21).

## Journey 15: Staff starts a collection now

Ten slices: the start endpoint and its lease race, then "Run now" on Runs and Overview, the run
already in progress, a failed start and double presses, "Collecting…", following a running run,
its end, the outcome notifications and a scheduled run on any screen. What slowed it: the design
split the poll between `RunsStore` and `CollectionWatcher` with a pause handshake, and building
it that way polled twice at the 3-second mark; tests that proved an absence ("no further read")
passed under mutants until each had a barrier; and fixtures that described two worlds at once (a
list still running after its run ended, a status with no run while Runs showed one) failed for
reasons that had nothing to do with the code.

- **One poller by construction beats two that pause each other.** The watcher is the only reader
  of the run in progress; Runs shows the reads it hands out (`onRead`). The design and its
  sequence diagram were changed to match, in the same slice.
- **An absence needs a barrier.** A timer's request is still in flight when `runFor` returns, so
  "no read" passed while reads were being sent. Send a request after it (`fetch` from the page,
  or opening another run) and count once that has answered: requests reach the routes in order.
- **Make each fixture one consistent world.** When a run ends, the detail, the list and the
  status all say so; a helper that serves all three from one phase variable kept the
  follow, end, outcome and schedule specs honest.
- **A test written for an earlier slice can encode a rule the next slice rightly changes.** The
  "already in progress" case opened on a list that showed the run, which, once "Collecting…"
  existed, correctly disabled the button; the case became a run that began after the read.
- **A new test can expose an old gap.** The failed-start notice found that danger notices
  dismissed themselves after 8 s, against L2-075 AC3; `NotifierStore` sets no timer for them now.
- **Delete what a mutant shows is unreachable.** The once-per-run id, the same-id early return
  and the overlap flag each survived because the structure already guaranteed what they
  guarded; they were removed and the reason written into the design, not kept as comments.
- **Prefer callbacks to `effect` for cross-store events.** `onEnd`/`onRead` with a `DestroyRef`
  kept the first `effect` out of the app; the initial total held at 253.71 kB.

**How earlier lessons worked.** "Run the control first" caught nothing this time but cost
nothing. "A store that clears what a new choice replaces" predicted the bug mutant 6 of slice 7
found: a pending timer of the previous run replacing the chosen run's detail. "Rebuild after a
backend mutation loop" saved a false red in slice 2. "Settle each read in `finally`" carried
over to `runNow`, whose busy state is reset in one place.

## Journey 16: Staff retries failed sources

Four slices: the retry endpoint, the worker merging a retry into the same run, the button with its
notices, and the summary when the retry ends. The design left five `<TO SUPPLY>`s (a refusal's
code and copy, the titles for other counts, the all-recovered notice, the "Edit sources"
target); each was decided in the design, and the one stand-in, "Edit source" opening Sources until
journey 17, has ADR 0012. What slowed it: a fixture that advanced the clock six hours expired the
staff session (401s that looked like a missing route), a partially applied edit script (one file
written before another's anchor failed), and fixtures whose "before" numbers equalled the
mutants' (an earlier run that added nothing, items listed errors-first).

- **Work a run's retryable sources out from what is stored.** No list of source ids is kept: a
  run's failed sources are the open or muted fetch issues that occurred in it. One query serves
  the endpoint's count and the worker's fetch, and a source that recovered since drops out by
  itself.
- **Merge into the run from a baseline taken before the pipeline.** The pipeline records stages
  as a run's own; the handler takes `RetryBaseline` first and `MergeRetry` adds the two passes,
  so the pipeline needed no retry mode beyond which sources it reads.
- **Say a retry's end as a retry, once.** The watcher's ordinary end would have announced
  "Collection finished with 1 failing source" beside "1 of 2 sources recovered"; the run is marked
  a retry on the watcher and the shell announces it one way.
- **Don't advance a test clock past the session.** A backend fixture moved the clock six hours
  between runs; the staff session expired and every request answered 401. Two runs at the same
  instant order by id.
- **Assert every file's anchors before writing any.** An edit script that wrote three files and
  then failed on the fourth's anchor left a half change; the next script built a dict of every
  file's text, asserted all, then wrote.
- **Make the fixture's "before" differ from what a mutant leaves.** `Added = retry.Added`
  survived while the earlier run added nothing, and the "only errors name a source" filter
  survived while errors were listed first; a new item in the earlier run and a warning listed
  first killed them.
- **A test passes "by poll" when timers run in real time.** `setFixedTime` leaves timers
  running, so the watcher's 3-second read showed the retried run as Running without the reload
  the code made; `clock.install` stopped the timers and the mutant failed.

**How earlier lessons worked.** "Make each fixture one consistent world" from journey 15 caught
the first red of slice 16.3 at once: a retried run whose detail still read completed raised
"Collection finished". "An absence needs a barrier" was not needed: every check here was a
presence. "Delete what a mutant shows is unreachable" removed `Distinct()` and a redundant
`track`; two survivors were kept on purpose (a persisted flag cleared, a map entry forgotten),
and the designs say why.

## Journey 17: Staff maintains sources

Nine slices:
- the edit, remove and restore endpoints;
- the "Articles · 30d" and "Last fetched" columns with paging;
- the kind chips;
- the skeleton;
- the row menu;
- the edit dialog;
- the remove dialog with Undo;
- "Edit source" from Runs and from notifications, which superseded ADR 0012.

What slowed it:
- The row menu first added 7 kB to the initial bundle. Finding why took a diff of `main`'s inputs
  against a base build and a bisection by stubbing references. The cost was a first `[class.x]`
  binding (4.3 kB, Angular's styling algorithm) and the CDK focus key manager (1.7 kB), not the
  overlay (ADR 0013).
- The edit mock offered every kind as choosable, against L2-003.
- A zsh variable holding several spec paths ran no tests in one mutation loop, so every mutant
  read as killed.

Lessons:
- **Bisect bundle growth by stubbing, not by guessing.** First diff `--stats-json` inputs of `main`
  against a base worktree built the same way. Then replace a component's body with references
  (`console.log(MenuPanel)`) until the growth goes. Two guesses (a view query, `afterNextRender`)
  changed nothing; the stubs found the cause in four builds.
- **Bind BEM modifiers with `[attr.class]`.** Angular's styling algorithm lives in core, so a
  first `[class.name]` anywhere puts it in `main`. The library already used computed
  `[attr.class]` strings; keep to them.
- **Close an overlay before disposing it.** Removing the panel blurs its focused item, and the
  `focusout` handler then calls `close()` again mid-dispose ("node to be removed is no longer a
  child"). Clear the ref, move focus to the button, then dispose.
- **Let mutants prune the event wiring.** A module-level "one menu open" registry and an
  outside-press subscription both survived: `focusout` already closes the menu on Tab and on any
  press elsewhere. A third survivor showed a missing test, not dead code: no test pressed the
  menu's own button to close it.
- **Keep the rows to keep the focus.** Reloading a list through its loading state replaces the
  table, and focus on a row's button is lost. `refresh()` reads the page in place, and rows
  tracked by id keep their elements. A removed row's focus goes to the table's caption.
- **Correct a mock that contradicts a requirement.** The edit mock's four Type cards contradicted
  L2-003 and the design; mocks are exempt, so they now show the source's one kind, and the design
  says why. The mock's source-specific copy ("may have moved its blog") became the general rule
  the helper words.
- **Use an array for a list of paths in a zsh loop.** `$SPECS` is one argument in zsh, so
  Playwright found no tests and exited 1, which the loop read as "killed". Check that a killed
  mutant names how many tests failed.

**How earlier lessons worked.**
- "Read the initial total after each new Angular or CDK API" caught the menu's growth on the
  first build, before any spec ran.
- "Assert every file's anchors before writing any" meant four aborted edit scripts (anchors
  Prettier had rewrapped) left nothing half-written.
- "Make the fixture's before differ from what a mutant leaves" shaped the Undo tests: the list
  answers with or without the source by a flag the handlers set, so a missing reload shows.

## Journey 18: Staff changes settings

Seven slices:
- `GET` and `PUT /admin/v1/settings` with a version, and a region for each new focus area;
- the form showing every saved value, with skeletons and the error state;
- the save bar and Discard;
- the error summary;
- the save, with its confirmation, failure and conflict states;
- the chip lists and their Add dialog;
- the leave confirmation and the browser's prompt.

The library gained switch, range, chip, input-affix and save-bar, the button variant of
segmented, and the form variant of page-body. The initial total stayed at 253.61 kB.

What slowed it:
- Four states had no mock: a failed save, a refused save, the Exclude and Focus-areas dialogs,
  and the leave confirmation. Each was added as a mock before it was built.
- A test namespace named `Settings` hid the `Settings` entity in every test file of the
  assembly, which broke an unrelated fake's build.
- A `*/` in a doc comment ("cron: 0 */3 * * *") ended the comment.
- `scheduleLine` already existed, for Runs, so the domain's barrel refused a second one.

Lessons:
- **Name a test folder after its feature, not after an entity.** `Keryx.Api.Tests.Settings`
  shadowed `Keryx.Domain.Settings` for the whole test assembly; `AdminSettings` did not.
- **A submit button outside its form names it with `form`.** Enter in a field submits only a form
  that has a submit button. The save bar's "Save changes" sits outside the form, so `kx-btn`
  gained a `form` input and `kx-page-body` a form id. One handler, `submitted`, serves the button
  and Enter.
- **The CDK hides the page while a modal is open.** A role locator (`getByRole('list', …)`) finds
  nothing behind a dialog. Assert the page after it closes, or prove the absence through
  something that follows.
- **`toHaveText` normalizes whitespace, so it cannot prove a trim.** Prove it by what is sent:
  a mutant that skipped trimming survived until the test read the `PUT` body.
- **Let mutants decide what a state reset is for.** Clearing "new" chips on Discard survived
  because nothing can show it, and it was removed. Clearing them on load died to a real case:
  reloading after a conflict, when the server's list holds the value just added. The same held
  for the `beforeunload` listener: releasing it after a load, a save and on destroy each needed
  its own test.
- **Hold a `beforeunload` listener only while something is unsaved.** The store adds and removes
  it as the entries change, and needs no `effect`, so `main` did not grow. Playwright proves it
  with `page.close({ runBeforeUnload: true })` and the `dialog` event.
- **Write a test's counts as their parts.** `5 + 5 + (8 + 1) + (3 + 1) + (9 + 1)` caught my
  miscount at once, where one total would have been corrected to whatever the page showed.
- **Two timers need a test that overlaps them.** Clearing the confirmation's timer at each new
  state survived until a second save within 8 seconds was tested.

**How earlier lessons worked.**
- "Diff the initial total after a first use of an Angular API" was cheap here: `afterNextRender`
  and the CDK dialog were already paid for, and `effect` was avoided. Every slice read 253.61 kB.
- "Make bad data bad by construction" shaped the validation tables: one row for each bound, on
  both sides, in the server's and the client's suites.
- "Take old text from the file as it is now" was needed again. Prettier rewrapped the Settings
  template between slices, and a stale anchor stopped one edit script before it wrote anything.
  An earlier loop, though, wrote files before its assert failed, and a second script had to
  finish it. Assert every file before writing any.

## Journey 19: Staff receives alerts

Five backend slices:
- the source-failing alert, once per streak;
- the failed-run alert;
- a refused send as an `alert_not_sent` warning, retried once on the next run;
- the 08:00 digest worker;
- the MailKit sender with its startup settings.

The admin app gained only the new issue kind's title. The design's four `<TO SUPPLY>`s were
settled in the design before the first test: the mail-failure kind (added to L2-020), the
digest's counts and outcome, the e-mail wording, and the timeout.

What slowed it:
- A mutant that made the digest schedule fire at exactly 08:00 put the worker in a tight loop.
  The worker test hung and had to be stopped by hand.
- `AddMail` first chose the sender from configuration at registration, before the test host's
  settings were added. The worker built with the wrong sender.
- A validator that read another options type validated that type a second time, so the startup
  error named one setting twice.
- MailKit 5 sends a `SendRequest`, not a `MimeMessage`.

Lessons:
- **Run a schedule's mutants against its case table, not the worker.** A rule that decides when a
  loop wakes can, mutated, make it never wait. Keep the rule pure (`DigestSchedule.NextAfter`),
  table it, and mutate it under the table alone.
- **Choose a service from options when it is resolved, not from configuration when it is
  registered.** A factory over `IOptions` sees every source the host adds, test sources included.
- **Put a cross-options check on the options that depend.** `Validate<IOptions<T>>` on one type
  reads `T`'s value, and that runs `T`'s validators again. The origin is checked on the mail
  settings, and the alert options carry no validator.
- **Compose before you send.** A message composed inside the send's `try` turned a configuration
  fault into a "mail refused" warning. Only the transport's call belongs in the `try`.
- **An idle staff session expires when the test clock moves hours.** Open a new client after
  advancing past the idle timeout.
- **Delete a guard that can never fire.** The "alert a failed run once" check was dead, because a
  failed run is never executed again. Mutation showed it, and it was removed, not tested.

**How earlier lessons worked.**
- "Name the open decision when you close it" set the design right before any test. All four
  decisions are in its README.
- "Faults injected through `IAppDbContext`": `SaveFault`'s store switch failed a run at its store
  stage for the failed-run and retry tests, with no new fake.
- "A worker's schedule is proven by advancing `FakeTimeProvider`" carried over unchanged: the
  test waits for the 22-hour timer, advances it, then waits for the next day's 24-hour timer.


## Journey 20: Staff mutes an issue

Three slices:
- the mute and unmute endpoints, with each issue's `state` on a run;
- Mute, the Muted badge and Unmute in a run's issues, with the success toast and Undo;
- the failure toast with Try again, which reads the run again when the issue is over.

The mocks gained the muted run detail and the failed-mute toast before any code. The design
settled its open points first: the failure message, titles by kind alone, no badge refresh, and
`409 issue_closed` for an issue that is over.

What slowed it:
- Mute needed an accessible name that says which issue it acts on. The button's `label` input
  gives that name, but it also draws the button square as an icon button.
- A test that pinned an issue's exact keys failed when `state` was added. That failure was
  intended: a new field on a contract is a change to check.
- A mutant written against the code as typed did not apply: Prettier had rewrapped the line. The
  mutation loop reported `NO-CHANGE`, not a pass, so it was caught and run again.
- The API keys spec failed once while it ran beside the new spec on one port. It passed alone and
  in two full runs, so the cause is not known. Watch it before calling it flaky.

Lessons:
- **Give a text button its full name with `name`, not `label`.** `label` is the name of an
  icon-only button and draws it square. `name` names a button with visible text ("Mute “Source
  timed out” for Covenant Cycling Collective") and keeps its shape. Revoke and Edit source moved
  to it too.
- **Change the shown state from the API's answer, not before it.** The issue shows muted only
  once the API answers. A refusal then needs nothing undone, and a 409 reads the run again.
- **Have the mutation loop say when a mutant did not apply.** The `cmp` check turned a silent
  pass into `NO-CHANGE`. Write a mutant against the file as it is now, after the formatter has
  run.

**How earlier lessons worked.**
- "Name the open decision when you close it": the mute design's decisions were in its README
  before the first test, and nothing about them was asked again.
- "Prove an absence by exact keys": the pinned-keys test caught the new `state` field, as it
  should.
- "Read the initial total after each new Angular API": `afterNextRender` was already paid for,
  and the total stayed 253.61 kB.

## Journey 21: Staff monitors API usage

Six slices:
- the consumer API counts each `/v1` request per client and hour, and each client's row reads its
  last 24 hours;
- `GET /admin/v1/api-usage` with the base address (a new required setting) and p95 latency from
  bucket counts;
- the flush service that writes the counts every 60 s and on stop, keeping them when a save
  fails;
- the summary card and the usage columns on the API screen;
- the endpoints list and its example panel, with the `endpoint` and `code-panel` components;
- the loading skeletons, the usage-only error with Try again, and the pager.

The design's seven open points were settled in its README before the first test: what counts,
the flush interval, the latency buckets, the window, the error-rate rounding, and the two missing
mock states (`usage-error`, `paged`), which were added first.

What slowed it:
- The initial total moved from 253.61 to 253.65 kB in slice 4. Bisecting took eight builds and
  ended at three cell templates of the form `{{ row.x }}`. The stats showed no new input in
  `main`, only a few more bytes in Angular inputs it already had: the minifier's names had
  shifted. The growth was accepted, and the total stayed there through slices 5 and 6.
- In zsh, an unquoted `$FILES` is one word, not a list. A backup loop over it copied nothing, and
  the files were saved only by an earlier step's copies.
- The older API specs build their own client objects. Without the new usage fields,
  `last_call_at` was `undefined`, and the page threw "Invalid time value".
- The API keys failure seen once in journey 20 came back and could be reproduced. The test
  clicked back to API while Sources was still loading, which cancelled that visit, so the screen
  never left. A Settings test failed 2 times in 120 runs for a similar reason: it pressed Escape
  before the guard had opened its dialog.
- L2-067 puts the endpoints beside their example from 1024 px; the design-system pages said
  1280 px. The requirement won, and both pages were corrected.
- The 300 ms skeleton's cancel on an answer survived its mutant. It was redundant: `slow` matters
  only while loading, and each load resets it. The code was removed; no test was added for it.

Lessons:
- **A bundle growth with no new input in `main` is renaming, not code.** Before bisecting a growth
  under 0.1 kB, diff the stats inputs of `main` (`dist/admin/browser-stats.json`, paths cut at
  `node_modules/`). If no input was added and only existing ones changed by a few bytes, the
  minifier renamed things; record it and move on.
- The zsh loop that copied nothing repeats journey 17's lesson, "Use an array for a list of paths
  in a zsh loop". The lesson was known and not applied, so it is not a new one.
- **A new field on a DTO means grepping every fixture that builds it.** Search the specs for
  another field of the DTO (`revoked_at:`), not only the shared fixture.
- **Wait for the screen or dialog before acting away from it.** After a click that loads a lazy
  route or opens a dialog through a guard, assert its heading or focused control before the next
  click or key.
- **When a requirement and the design system disagree, follow the requirement and correct the
  design-system page in the same change.**
- **A mutant that survives may show redundant code.** Remove the code rather than write a test
  for it.

**How earlier lessons worked.**
- "Have the mutation loop say when a mutant did not apply" caught two more mutants against
  rewrapped lines. A run that exited 1 with no failed count turned out to be a compile error, not
  a killed mutant.
- "Diff `--stats-json` inputs against a base build" settled the bundle question. The stats file
  is `browser-stats.json`, not `stats.json`.
- "Watch the API keys spec before calling it flaky": watching it led to the real cause, and it
  was fixed rather than retried.

## Journey 22: Staff exports articles

Four slices:
- `GET /admin/v1/articles/export`, streaming the rows the list would show for the same filters,
  every value quoted and guarded against formulas;
- the refusal above 50,000 rows, `400 export_too_large`;
- "Export CSV" on the Articles screen, with "Export started", the saved file and the revoked
  object URL, and the states that disable it;
- the warning for too many rows, the failure with "Try again", and the export cancelled on
  leaving.

The design's six open points were settled first, mostly from the mocks: the button is disabled
while loading and in the error and empty states and enabled on no results; the path; empty cells
for missing values; no audit; and the two notifications, whose mocks (`article-toast/warning`,
`export-failed`) were added before any code.

What slowed it:
- The mock checker wants a state named for each tone. The too-large toast became `warning`, not
  `export-too-large`.
- An edit script failed its first assertion because Prettier had put an export list on one line.
  The script wrote nothing else, as it should, but the shell carried on and ran the specs against
  the half-made change.
- The outcome toast stacked under "Export started", and the page object's `toast` matched both.
  Pointing it at the newest made three older `toHaveCount(1)` checks pass however many toasts
  there were. They now count `toasts`.
- A mutant that leaves `file` possibly null did not compile. Writing it with a cast made it run,
  and it was caught.

Lessons:
- **Share a list's filter with its export through one interface.** `IAdminArticleFilter` lets the
  list and the export use one `Apply` and one validator, and the export's theory reuses the list
  tests' case table, so the two cannot drift.
- **Prove a bound on a stored store, not through collection.** Adding 50,001 articles straight to
  the InMemory store in a class fixture took under 4 s. Collecting them would have taken minutes.
- **When a locator narrows to one element, check what counted it.** `.last()` and `.first()` turn
  `toHaveCount(n)` into "at most one". Give counts their own locator.
- **Stop the shell when an edit script fails.** End the script's command with `|| exit` before
  anything that runs tests, or run the tests in their own call.
- **A redundant flush is code no test can see.** `StreamWriter` hands each full buffer on, so a
  flush every 500 rows added nothing. It was removed.

After the push, CI failed once in journey 21's flush test: the flush on stop saved nothing. It
did not fail in 40 runs alone or 6 full runs locally. Delaying the count in the middleware by
300 ms did not break the test either, so the first guess, that the client gets its answer before
the count, was wrong, and the barrier written for it was removed. Reading the flush handler found
a real loss: it drained the counts before two reads, and put them back only when the save failed.
A stop that cancels a timer flush between its drain and its save loses the counts, and the
cancellation is not logged. That fits the failure. A failed read is the deterministic case, so a
new test arms a read fault (red: 0 counted); the handler now puts the counts back on any failure
after the drain. The CI failure itself was not reproduced.

- **Put everything after a drain inside the restore.** A buffer taken before a read loses its
  contents when the read fails or is cancelled. Wrap every step from the take to the save.
- **Test a timing guess by forcing the timing.** A 300 ms delay showed that the client waited for
  the count. That killed the guess before a barrier for it was kept.

**How earlier lessons worked.**
- "Add a missing mock state, or record a stand-in, rather than invent": both export notifications
  had mocks before the code, and their copy was not argued over again.
- "An absence needs a barrier": the cancelled export's test checks after the Overview heading has
  shown, and the fixture's page-error check proves nothing was thrown.
- "Have the mutation loop say when a mutant did not apply" flagged two mutants: one run exited 1
  with no failed count (a compile error) and one reported `NO-CHANGE`.


## Journey 23: Worker applies retention

Five slices, backend only:
- articles collected before the cutoff, and the run's `deleted` count;
- events, and organizations that nothing still refers to;
- old runs with what hangs off them, closed issues with no occurrence left, and API usage after
  30 days;
- batches of 1,000, and what a failed batch keeps;
- the worker each night at 03:00 Toronto time.

The design's four open points were settled before any code:
- the 03:00 slot;
- the order of deletes (events before articles);
- `deleted` as the count's name;
- tracked batch deletes in place of `ExecuteDeleteAsync`.

Audit entries wait for journey 24, which creates them.

What slowed it:
- The order the design gave, articles then events, would have lost the events. Deleting an
  article sets its events' link to null, so the rule "an event goes with its expired article"
  could no longer find them. A mutant that put articles first proved it.
- Slice 4's tests passed at once, because slice 1 had already built the batches. They counted
  only after mutants on the batch size failed them.
- A mutant applied to the first of two identical predicates and survived. The first predicate
  only chose which issue alerts to delete, and the test had no alert for an open issue. A shared
  `Expression` for the two predicates now keeps them from drifting apart.
- A mutant that wrapped the run in a transaction failed every test, because InMemory has no
  transactions. That proves nothing about the batches, and it is not counted.

Lessons:
- **Delete what a set-null key points at before what it points to.** Otherwise the rule that
  finds the dependent no longer matches it.
- **Use a tracked batch delete where InMemory must run it.** Read at most 1,000, remove them and
  save. It deletes owned rows with their owner on every provider, and a save fault can count
  each batch.
- **Delete dependents in their own batches, through a subquery on the expiring owner.** The
  database's cascade then has nothing left to do, and InMemory, which cascades only tracked
  rows, leaves no orphans.
- **A mutant on a repeated predicate hits one copy.** Name the predicate once, or mutate each
  copy.
- **Share a daily slot between workers.** `DailySlot.NextAfter` now serves both the digest and
  retention, and each has its own case table across the changes of clock.

**How earlier lessons worked.**
- "An absence needs a barrier": each worker test waits for the timer of the next night, so the
  run it reads is the last one.
- "A redundant flush is code no test can see": the early return on a short batch saved one
  empty read, could not be seen, and was removed.
- "Prove a bound on a stored store": 2,500 articles added straight to the store kept the batch
  tests under a second each.

## Journey 24: Staff actions are audited

Six slices, backend only:
- decisions on articles (publish, hide, Undo), recorded only when something changed;
- sources (add, edit, remove, restore) and API keys (create, revoke), with no key in any entry;
- muting and unmuting issues, and starting and retrying runs;
- settings saves, by the names of the fields that changed;
- refused requests and failed sign-ins, counted in `keryx.auth.refused` and logged without the
  credential;
- retention deletes audit entries older than the period.

The design's open points were settled before any code:
- Undo, Unmute and Restore are audited;
- a retry records `run_retried` and `run_started`;
- the refusal reasons and the metric's unit and tags;
- operators read the table, so there is no read endpoint.

One point was changed, and the design now says why. The design had a pipeline behaviour write
each entry after its handler. That cannot keep the promise that an entry and its change are
saved together, because the handler has already saved. Each handler now calls
`IAuditTrail.Record` before its own `SaveChanges`, so one save holds both.

What slowed it:
- The first full run failed the refusal test. OpenTelemetry subscribes to a meter by its name,
  and the API tests run several hosts at once, so the exporter also counted other hosts'
  refusals. A `MeterListener` filtered on the host's own `IMeterFactory` scope counts only that
  host. A presence check on the exported metric still proves the exporter is wired.
- Removal mutants failed the build rather than a test, because the analyser rejects an unused
  constructor parameter. Writing `_ = audit;` in the mutant let them build.
- Two mutants survived until the tests grew:
  - recording local time survived until each entry was asserted to have offset zero;
  - comparing e-mail without case survived until a case-only row was added to the table.

Lessons:
- **Record an audit entry in the same save as the change.** A behaviour that runs after the
  handler cannot do it. A repeat that changes nothing then records nothing, without any extra
  check.
- **Count a metric per host by the meter factory's scope.** Exported metrics are shared by
  name across every host in the process.
- **Observe refusals in one middleware around authentication and authorization.** It sees every
  401 and 403, whichever handler made it, and it reads the route template from the endpoint.
  Only the sign-in callback, which has no endpoint, reports for itself.
- **Give a case table a row that only one comparison catches.** The case-only e-mail row is what
  makes an ordinal comparison testable.

**How earlier lessons worked.**
- "Delete what a set-null key points at first" did not apply: audit entries refer to nothing.
  They went last, through the same batch delete.
- "Prove an absence by exact keys": the API-key test lists every field of every entry, so no key
  or prefix can hide in one.
- "A redundant flush is code no test can see": the always-record mutant was equivalent, because
  an unsaved entry is thrown away, so nothing was removed for it.

Addendum: the push failed CI's format check on an import out of order in `StartRun.cs`. The
analysers pass on a misordered `using`, and only `dotnet format --verify-no-changes` catches
it. The fix was a one-line commit. Lesson: **run `dotnet format --verify-no-changes` with the
Release build before every push.** Journey 25 ran it before each commit.

## Journey 25: Operator observes the system

Four slices, backend only. Journey 1 had already built the shared wiring, the request spans,
`trace_id` and the admin app's "Reference":
- each worker run is one trace, with a span per stage and per source fetch;
- collection runs measure their duration, items, failed sources and fetch latency;
- consumer requests are measured and traced by route template and client;
- an unhandled exception is logged by its type and trace, never its message.

The design's open points were settled before any code. Three changed, and the design says why:
- **The root span starts in `RunRecordingBehavior`, not the pipeline.** A failed run's
  correlation id is then its trace's id. A pickup with nothing to run clears the span's
  recorded flag, so the pickup every 10 seconds exports nothing.
- **There is no `ApiMetrics` meter.** ASP.NET Core's `http.server.request.duration`, with
  `keryx.client.id` added through `IHttpMetricsTagsFeature`, gives the count, the latency and
  the errors by route and client without a second set of instruments.
- **There is no `HttpClient` instrumentation.** The fetcher drives its own sockets, and the
  `source.fetch` span, named by the source's id, is the fetch's span.

Durations are in seconds, as the OpenTelemetry conventions measure them.

What slowed it:
- Every telemetry test first passed alone and failed in the full suite. An `ActivitySource`, a
  meter that OpenTelemetry subscribes to by name, and ASP.NET Core's server spans are all heard
  by every host in the process. Each test now tells its own data apart:
  - metrics through a `MeterListener` filtered on its host's `IMeterFactory`
    (`HostMeasurements`);
  - spans by the run's or client's id.
- An "absence" check (no root span without a run id) would have caught other tests' failed
  pickups. It now excludes error spans, which are not what it proves.
- `SignallingTimeProvider.TimerAsync` waits for a timer but does not advance the clock. A
  second pickup needs `Advance` first.
- Fetches run eight at once, so a fake that advances the clock for one source can stretch
  another source's measured latency. Only the fed source's latency is asserted exactly; the
  other's is given a range.
- The log test's first matcher looked for the trace id in the body, while it sits in the
  attributes. Both mutants "died" only because the test could never pass, so they were run
  again after the fix.

Lessons:
- **In a process that runs several hosts, tell telemetry apart by what this test created.**
  Filter meters by factory scope, and spans by the ids the test seeded. Exporters are shared
  by name.
- **Prefer enriching the framework's instrument to adding a parallel one.**
  `IHttpMetricsTagsFeature` adds a tag to `http.server.request.duration` at no cost.
- **Never hand an exception to a logger whose lines are exported.** Log its type and a
  correlation id; the exporter would send its message and stack.
- **A mutant killed by a test that cannot pass proves nothing.** Rerun the mutants after the
  test goes green.

**How earlier lessons worked.**
- "Count a metric per host by the meter factory's scope" (journey 24) became the shared
  `HostMeasurements` helper. It was needed again the same day.
- "A presence check proves the exporter is wired": each meter's `AddMeter` has a mutant that a
  by-name export check kills.

## First run against PostgreSQL

Not a journey. It was the first time the API, the worker and the admin app ran together against
a real database, a real OpenID Connect handshake and a browser. One slice came of it: every
stored time is UTC.

What it found:
- **The schedule had never run.** A slot is computed in Toronto time, and PostgreSQL refuses a
  `timestamp with time zone` of any offset but UTC. The worker's first look at the schedule
  failed and was retried every minute. "Run now" with no lease wrote the same slot, a feed item
  dated in its own offset would have failed the run's store, and a product asking
  `/v1/articles?since=…-05:00` was answered 500. All 1,004 tests were green: InMemory keeps and
  compares whatever offset it is given. The store-records design had said from the start that
  "a value converter stores every `DateTimeOffset` as UTC", and no slice had built it.
- The feed helper wrote every `pubDate` in GMT (`:R`), so no test had ever fed an offset.
- The main checkout's `node_modules` was older than `package.json` (no `@angular/cdk`): every
  journey ran `npm ci` in its own worktree, and nobody had built from `main`.
- The API refuses to issue an antiforgery token over plain HTTP, so behind a plain proxy the
  admin app opened and every save answered 500. `tools/deploy/` now says what the API needs
  (HTTPS, or `ASPNETCORE_FORWARDEDHEADERS_ENABLED` behind a proxy that terminates TLS).
- A staff session ended when the API was started from another folder. Data Protection names its
  keys by the content root unless told otherwise, and no key store is configured: the
  authenticate-api-clients design still reads `<TO SUPPLY>`. Left open, as it needs a decision.

Lessons:
- **InMemory is not the database.** It checks no offset, no length and no constraint, and it
  never translates a query. Before a journey that writes merges, run `migrate`, `seed`, the
  worker's first minute and one request per new endpoint against PostgreSQL.
- **A rule a design gives to one place needs a test that fails without that place.** Read back
  what was stored with a context that never saw it written (`TestStore.Open`) and assert it.
- **A filter's offset cannot be proven in InMemory.** The converter also converts a parameter
  compared with a column, and only the real database showed the 500 and its cure.
- **A local run needs three stand-ins the repository does not hold**: a database, an identity
  provider and a proxy that puts the app and `/admin/v1` on one origin.

**How earlier lessons worked.**
- "Recording local time survived until each entry was asserted to have offset zero" (journey
  24) was the shape of the lease tests.
- "A test fixed to one machine's zone hides a rule" (journey 5): the feed item is dated
  `+01:00`, which is neither UTC nor the zone of the machine that found the bug.

## Fix: Overview defects the journey films found

The films of every journey, recorded against the real running system, found three Overview
defects that the specs had passed over. Each was one slice.

### Slice 1: the status card follows a running run (L2-043 AC3)

A window left on Overview read "0 of 0 sources checked" for the whole run while
`GET /admin/v1/runs/{id}` answered 8 of 9. `OverviewStore` subscribed to the watcher's end
(`onEnd`) but never to its reads (`onRead`), so the card showed the run as the status first served
it. The existing spec opened Overview on a running run and checked the first answer only; nothing
advanced the clock to a second read. The store now takes the counts of each read into its
`current_run`, without reading the status again, and its subscription ends with the screen.

What slowed it: the design said the store polled the run itself, which the code had stopped doing
when the watcher became the only reader (journey 15); the design was corrected with the fix.

Lessons:
- **A live screen needs a test that moves time.** "Counts update without reloading" is proven
  only by a spec that advances the clock to the next read and checks the new counts, and that
  counts the status requests to show the update came from the read.
- **When a shared poller hands out its reads, every screen that shows the polled thing subscribes
  to them.** Runs did; Overview only listened for the end.

How earlier lessons worked: "One poller by construction beats two that pause each other"
(journey 15) decided the fix: take the watcher's reads rather than add a second poll of the
status.

### Slice 2: nothing collected before the first run (L2-046 AC2, L2-045 AC4)

A fresh install has its seeded news query source and no run. L2-046 AC2 asked for "Nothing has
been collected yet" only when no source *and* no run existed, so the install showed an empty
Latest articles, "View all 0" and "Nothing needs attention / Every source responded in the last
run.", a claim about a run that never happened. A spec even asserted that a source with no run
"is not empty", with seven articles served, a state the system cannot reach: articles come only
from runs. The empty state now stands whenever no run exists, its last sentence naming the next
step (the first source, or the first run); and while the first run is in progress, the all-clear
reads "No run has finished yet." The requirement, the design and a new `no-run.html` mock say so.

What slowed it: the mock check's `--write` needs Python 3.10 or later (`write_text(newline=)`);
the system `python3` is older. Use `/opt/homebrew/bin/python3.12`.

Lessons:
- **A fixture must be reachable.** Before a spec asserts a state, check that the system can be in
  it: "a source, no run, seven articles" passed for months and hid the fresh install's state.
- **Seed data is part of the first state.** An empty state keyed on "no source" never shows once
  a source is seeded; key it on what the screen reports on (here, runs).
- **Copy that names a past event needs that event.** "In the last run" is shown only when the
  status serves a last run.

How earlier lessons worked: "Honest red" held: both new specs failed first for the expected
reason ("Every source responded in the last run." received; the empty state not found).

### Slice 3: the run chart and `@defer` (L2-088 AC4)

The films noted the run chart is not in a `@defer` block, as L2-088 AC4 asked. Measured again
against `main`: wrapping it raises the initial total from 253.65 kB to 261.94 kB, past the 260 kB
error budget, to move about 1 kB out of Overview's lazy chunk; the build fails. The Overview
design had already decided not to defer it (journey 9), but AGENTS.md asks for an ADR for a
departure and there was none, and the requirement, the shell design and a sequence diagram still
said it was deferred. ADR 0015 records the decision; L2-088 AC4 no longer names the chart, and
the designs and diagram agree. No code changed.

Lessons:
- **A departure lives in an ADR, not only in a design.** A decision recorded in one design while
  the requirement and two other documents still say the opposite reads as a defect to the next
  reader. Correct the requirement and record the reason where AGENTS.md says to look.
- **Measure before adopting a reported fix.** The first `@defer` still costs 8.3 kB of `main`
  whatever it defers; the numbers decide, and they go in the ADR.

How earlier lessons worked: "Read the initial total after each new Angular API" and "Diff
`--stats-json` inputs against a base build" (journeys 9 and 11) settled it in two builds.

## Fix: API and HTTP defects found by the journey films

The films ran against the real system and found three defects in this group. Each one is a
slice with its own commit.

### robots.txt is spaced like any other request (L2-022 AC1)

On every host, the feed request went out 16 to 53 ms after `GET /robots.txt`. The requirement
says "successive requests are at least 1 second apart", but the design had made robots.txt
part of "the fetch that needed it" and left it unspaced. The design was corrected, not the
requirement: robots.txt now waits on the host's spacing and records its send time, so the read
that follows waits a second after it.

What slowed it:
- Every fetcher test now meets a 1-second spacing timer on a fresh host. The existing tests got
  one helper (`StepPastSpacingAsync`) that waits for that timer and advances the clock; no test
  was weakened.

Lessons:
- **A design's exception to a requirement's rule needs the requirement's words.** "Belongs to
  the fetch" sounded reasonable but the criterion counts requests to a host, not fetches.
- **A fake clock makes a missing wait visible.** The red was "No timer due in 00:00:01; created:
  [00:00:30, ...]": the fetcher never waited at all.

Left over: redirect hops are still not spaced from one another (the design says so). Spacing a
hop inside the attempt's timeout would make a 30-second Crawl-delay time out a same-host
redirect; that needs its own decision.

**How earlier lessons worked.** "Await an event with a timeout naming what did arrive" made the
red explain itself in one line.

### An unchanged page with a next cursor answers 304 (L2-032 AC2)

`GET /v1/articles?limit=3` answered `200` with a new ETag to its own ETag. The ETag hashed the
body, and the body's `next_cursor` is protected by Data Protection, which encrypts afresh on
every call. Single articles and last pages, which have no cursor, did answer `304`.

Two fixes were weighed. A deterministic cursor would have changed the cursor's format, and the
cursors products already hold would have needed a second decoder. Instead the ETag of a page
(`ICursorPage`) hashes its items with the position its cursor holds. The contract and the
cursor are unchanged, and the cursor a product cached with the page holds the same position.

What slowed it: nothing much. One theory over the four paged `/v1` lists (articles, events,
organizations, sources) failed on all four with `(OK, new ETag)` before the change.

Lessons:
- **A validator must hash what the content means, not bytes that vary by design.** Anything
  encrypted, signed with a nonce or timestamped in a body breaks a content hash.
- **Test caching on a page that has a next page.** The earlier test read a single-page list, so
  the cursor never appeared.

**How earlier lessons worked.** "Check a change Christian Fitness would notice": choosing the
ETag over the cursor kept the change invisible to a product.

### A consumer body over 1 KB is compressed (L2-086 AC5)

`GET /v1/articles` with `Accept-Encoding: gzip, br` came back uncompressed: the design described
response compression, but no middleware had been added. It is now ASP.NET Core's, with Brotli
then gzip, for JSON and ProblemDetails, enabled for HTTPS, and on `/v1` only.

The BREACH decision is recorded in the design: consumer bodies hold no secret, while admin
bodies can (the anti-forgery token, a newly issued API key), so the admin API is never
compressed. A test proves it, and it failed when compression was applied to every path.

What slowed it: nothing. The test client does not decompress, so the tests read the encoded
bytes and decompress them themselves, checking that the body really is over 1 KB.

Lessons:
- **A design that describes a behaviour is not proof that it was built.** Read the code for each
  bullet a slice relies on; this one had no test, so nothing showed that it was missing.
- **A test's precondition is part of its proof.** The "over 1 KB" case asserts the body's size,
  so a smaller seed cannot pass by accident.

**How earlier lessons worked.** "Break the rule and watch it fail" was applied to the exclusion
too: a test that only checks absence passes until something puts the thing there.

## Films fix: Revoke API key dialog gives the requests in the last 24 hours

The journey films found the Revoke dialog without "N requests in the last 24 hours", which
L2-069 AC1 asks for. Journey 7's design said journey 21 would add it, and journey 21 never did.
The row already carries `requests_24h`, so the dialog reads it from the client it is opened
with: "<product> made 3,402 requests in the last 24 hours; …". The mocks said "The widget made",
a noun no product name gives, so they now use the product name.

What slowed it: nothing; the acceptance test's fixture had `requests_24h: 0`, so the old body
passed it and no figure was ever asserted.

Lessons:
- **A "later journey adds it" note needs a test that fails until it does.** A deferred clause
  in one design is invisible to the journey that should close it.
- **Give a fixture a value only the right field can produce.** 3,402 cannot come from anything
  but `requests_24h`; 0 could come from nothing at all.

**How earlier lessons worked.** "A new field on a DTO means grepping every fixture" (journey 21)
was the right search in reverse: the field was there, and the screen that should read it was not.

## Films fix: Sign in shows the state its address names, after Back too

After "Sign out" and then Back, the guard sends the browser to `/sign-in?return=/settings`, with
no `state`, but the card still said "You’re signed out". The router reuses the Sign in page when
only the query changes, and the page read its state through a getter on
`route.snapshot`: the snapshot is current, but a zoneless view re-renders only when a signal it
reads changes, so the old notice stayed. The state and reference are now signals set from
`queryParamMap`, released with the page. L2-041 AC4 now says what Back shows, and the design
says why the query is read again.

What slowed it: nothing; the e2e test reproduced it at once (`.alert` count 1, expected 0, with
the address already lacking `state`).

Lessons:
- **A getter in a zoneless template is a snapshot, whatever it reads.** Anything a route can
  change while the component stays (query, params) must reach the view through a signal.
- **Back onto the same route is a reuse, not a new page.** Test Back after any flow that ends on
  a page the guard can also send you to.

**How earlier lessons worked.** "Prove absence by exact keys" became `toHaveCount(0)` on the
notice together with `state` being null in the address, so the test says which state is shown
and why.

## Films fix: Articles beside its panel at 1024 px

At 1024 px with an article open, titles broke inside words ("Sharpens" as "Shar / pens") and
Status fell off the table's edge. Two causes:
- `overflow-wrap: anywhere` on the title and its line lets a word break anywhere, so the table's
  automatic layout counts each word as a letter wide and gives the title column almost nothing.
  `break-word` breaks a word only when it cannot fit, and the column keeps its longest word.
- The design system hides `table__optional` columns and shows `table__context` while the panel
  is open between 1024 and 1535 px, but the library's table had neither. Its selector
  (`.app__main--split .table__optional`) cannot cross the component's encapsulation, so the
  table takes a `split` input (`table--split`) and a column an `optional` flag.

At exactly 1024 px the mock itself is wider than its wrapper by 42 px; the app is now 23 px
wider (a "Needs review" badge), so the wrapper scrolls, as the design system allows, until about
1045 px. Making it fit at 1024 would need a design change (one density only, per the table page),
so it is left for a decision.

What slowed it: the first test asserted that nothing overflows at 1024 px, which the mock does
not meet either. Measuring the mock with the same script settled what "as the mock says" means.

Lessons:
- **Measure the mock with the test's own check before asserting a layout.** It shows whether the
  test asks for more than the design does.
- **`overflow-wrap: anywhere` changes a table's column widths, not only its wrapping.** Use
  `break-word` in a table cell; `anywhere` is for blocks whose width is fixed.
- **A design-system rule written against an ancestor class needs an input in an encapsulated
  component.** Read each such selector when building the component.

**How earlier lessons worked.** "Check screens against the richest mock and every input value"
(AGENTS.md) would have caught this in journey 11: the 1024 px split was never shot.

## Fix: Runs screen defects found by the journey films

Four slices, each from a defect the films recorded against the real system:
- the running run's row on Runs follows every read of the run (L2-058 AC1);
- the Runs navigation link counts the failing sources (L2-042 AC3);
- a settings save that changes the interval reads the schedule again (new L2-071 AC9);
- a collection's end reads the schedule again, so the badge's count is current (admin shell
  design).

The elapsed times moving only on the shell's 30-second clock were left as they are: no
requirement says how often "running for" advances.

What slowed it:
- Prettier run over `docs/` rewrote whole Markdown tables and emphasis in a design and in
  `L2.md`. The first commit carried that churn and had to be amended. `format:check` covers
  `frontend/` only; docs are edited by hand.
- The first mutant against the row's own-read path survived. `page.clock.install` lets time
  run, so the watcher's 3-second read filled the row within the assertion's timeout.
- The badge made the Runs link's name "Runs , 2 failing sources", which broke two page objects
  that found links by name or by `hasText` ("Sources" matched "failing sources").

Lessons:
- **Make the other path fail when proving one of two.** To prove that Runs' own detail read
  fills the row, the watcher's later reads answer 500; only then did the mutant die.
- **Find navigation links by their target, not their words.** A count in a link's name changes
  what `exact` and `hasText` match; `a.nav-link[href="/sources"]` does not.
- **A flex item is set off by a space in the accessible name.** The badge's hidden ", 2 failing
  sources" reads "Runs , 2 failing sources", which screen readers speak the same; the test pins
  the computed name rather than hiding it behind a pattern.
- **A requirement can contradict another's design.** L2-060 AC1 said a mute changes the
  navigation badge; L2-042 AC3 and the backend count failing sources, which a mute does not
  change. The requirement was corrected, not the code bent to it.

**How earlier lessons worked.**
- "An absence needs a barrier": the "no schedule read after a save that keeps the interval"
  check counts only after Runs' list has answered, and an always-refresh mutant failed it.
- "Make each fixture one consistent world": the follow helper serves the list's counts from the
  same answer as the detail, so the row's test cannot pass on a list that disagrees.
- "Read the initial total after each new Angular API": no new API was used; `main` stayed at
  253.65 kB through all four slices.

## Fix: run records the films found wrong (runs backend)

Defects the journey films found in what a run records, each one slice, test first:
- the publish stage's `published` counted every article added or updated, held and hidden ones
  too, so a run with 0 new articles read "19 new articles available at /v1/articles"; it now
  counts the articles the run made newly served there;
- a run that failed by throwing, or was interrupted, kept its stages `running` under a Failed
  badge; `Run.Fail` now records each unfinished stage `not_run`;
- a run in progress served `sources_ok` and `sources_failed` as 0 until it ended; they now count
  each source as it finishes;
- an alike headline the same source republished at a new link merged, but its link was never put
  in provenance (one entry per source), so every later run counted it a duplicate again; an
  entry is now per source and link, and only the article's own item changes its facts;
- a run recovered as `interrupted` is `failed`, but sent no failed-run alert: the recovery never
  published the notification the other two ways of failing publish.

What slowed it:
- The design said what the code did ("the articles added or updated"), so neither looked wrong
  alone; only the mock's words beside the New articles tile said what the number means.
- A thrown run has no failed stage on purpose: the alert's "failed before it finished" depends on
  it. Marking the running stages `failed` would have looked better on Runs and made the e-mail
  name a stage that did nothing wrong (the parser broke while fetch was "running").
- A run's progress could not be read mid-run in a test: the fake fetcher answered at once. A held
  source (`FakeSourceFetcher.Hold`) and a save hook (`SaveFault.Switch.AfterSave`) let the test
  await "2 sources checked" reaching the store, with no sleep and no poll.
- Counting live broke the Overview test that a failed run reads Sources OK 0: it had held only
  because a failed run's counts were never written. L2-043 AC4 says so in words, so failing now
  clears the source counts on purpose.
- Recording the second link alone would have swapped one defect for a worse one: the item then
  matched by identity as the article's own source, so each run "updated" the article to whichever
  item came last. The mutant that drops the link check shows it (`updated` 1 on the rerun).
- The interrupted alert was a reading of words: L2-077 AC4 says "when a run's outcome is
  `failed`", not "when a run fails while running", so the recovery is a third place an outcome
  becomes `failed` and alerts must follow it.

Lessons:
- **Name a count by what its reader is told.** "N new articles available at /v1/articles" is a
  claim about the consumer API, so the count is computed from the API's own rule (published and
  titled, before and after), not from the stage's row actions.
- **Every way a run ends closes its stages.** `Finish`, `FailStage` and `Fail` are three exits;
  only two of them recorded the stages. When a record has a lifecycle, test each exit's end state,
  not only its outcome.
- **A value that is right by accident becomes wrong when its neighbour changes.** Check which
  tests pass only because a field was never written before writing it earlier.
- **Test the case table's missing row.** The merge tests covered two sources; the same source at
  two links was the row nobody wrote. When a rule keys on a pair (source, link), test each half
  changing alone.
- **Find every writer of an outcome before trusting a rule that reads it.** `grep` for the
  outcome's setter (`Fail`, `FailStage`, `Finish`) and check each caller publishes what the
  readers of that outcome expect.

**How earlier lessons worked.**
- "Work expected scores from the weights in the test" (journey 6) gave published, held and
  hidden items from one fixture with no guessing.
- "An absence needs a barrier" and "await an event with a timeout naming what did arrive"
  (journeys 15 and 1) shaped the progress test: it waits on the save that reached 2 sources
  checked and, if none does, names the last count saved.
- "A mutant killed by a test that cannot pass proves nothing" (journey 25): each mutant (no link
  check, no count reset) was run after its test went green, and each failed it.

### The second is counted from the end of the last exchange (L2-022 AC1)

After robots.txt was spaced, stand-in sites that timestamped arrivals still saw the feed 0.903 to
1.001 s after `GET /robots.txt`, most under a second, on eight hosts in two recordings. The
fetcher stamped the host's time when it was about to send, so the first request's connection
set-up (TCP and TLS) and its answer came out of the gap, and the next request, on the open
connection, arrived early. The spacing now counts from when the last exchange with the host
ended (its answer read, or its failure or timeout), as `Crawl-delay` is commonly read. The
requirement's words ("successive requests are at least 1 second apart") were right; the design
now says where the second is counted from.

What slowed it: the earlier test's fake handler answered in zero time on the fake clock, so
"sent" and "ended" were the same instant and it could not tell them apart. The new tests give
robots.txt, then a feed, an answer that takes 0.5 s on `FakeTimeProvider`. Retries and
Crawl-delay needed no change: a back-off already starts when the attempt ends.

Lessons:
- **A rule about time between events needs a fake with a duration.** A zero-latency fake makes
  "from the start" and "from the end" the same, so a test on it proves neither.
- **Measure at the receiver.** The film's stand-in sites saw what the fetcher's own clock could
  not: arrival times include the connection.

**How earlier lessons worked.** "Break the rule and watch it fail": removing either end-stamp
(after robots.txt, after an attempt) failed its own test with "No timer due in 00:00:01;
created: [..., 00:00:00.5000000]", so each stamp has a test.

## Issue 5: The Runs link counts failing sources

One slice, frontend only. `NavLink` already took a count and its accessible name, and the shell's
`ScheduleStore` already read `failing_sources`; the shell had never bound one to the other. The
badge now shows on every signed-in route and in the narrow top bar, through the new domain
helper `failingSourcesLabel`.

What slowed it:
- The shared fixture's schedule has 2 failing sources, so the badge appeared in every spec at
  once. The shell's critical test listed the links by text and now reads "Runs 2", which is
  what the mock shows. The Runs page object found its link by the exact name "Runs" and no
  longer matched; it now finds the link by its class and `href`.
- A first draft opened the badge spec on Sources and API, which read endpoints the shared
  fixture does not answer. The badge belongs to the shell, so routes the fixture answers prove
  it.

Lessons:
- **Find a navigation link by its `href`, never by its accessible name.** The name carries
  whatever the link counts.
- **A component input nobody binds is a gap the component's own tests cannot see.** Before
  building, check whether the library already takes the value and only the app is missing.

**How earlier lessons worked.**
- "A new default in a shared flow means running the whole suite" found the three Runs specs in
  one run.

## Calendar sources (L2-099)

Real church calendars publish iCalendar, not the RSS event module events were first read from, so
Keryx collected no real dated event. A calendar is now a source of kind `ical`
([ADR 0022](adr/0022-calendars-are-a-source-kind-of-their-own.md)). The backend slice adds the
kind, a bounded parser of Keryx's own, and the `/v1/sources` kind list in OpenAPI.

What slowed it:
- **A time zone's rules moved under the test.** A case expected Vancouver at UTC−8 in December;
  the platform's tz data has British Columbia on permanent UTC−7. Expected offsets came from
  memory, not from the data the code reads.
- **Two expected values not worked from the fixture.** Links are served in canonical form, so a
  calendar's `…/park/` is served as `…/park`; and `event_id` is on an article's detail, not on
  the list.
- **The real example asks not to be indexed.** Little Trinity's calendar is answered with
  `X-Robots-Tag: noindex, nofollow`, so under L2-080 AC4 it stores nothing. Fetching the real
  source once, headers and all, before promising a result found this before the report did.

Lessons:
- **Read a real sample of a format before writing its parser.** The Little Trinity export showed
  `VTIMEZONE` blocks with `DTSTART` lines, `TZID=UTC`, all-day dates, events with no
  `LOCATION`, folded lines, and a `DTSTAMP` that changes on every export. Each became a test row.
- **Never read a field the exporter rewrites on every export as a fact.** `DTSTAMP` would have
  made every rerun an update; `CREATED` is stable.
- **A rule that needs a zone the parser does not have can be made conservative.** A floating time
  has ended only once it has ended at UTC−12, so the parser needs no region and never drops an
  event that is still on somewhere.
- **In a test, pick zones by rules the test can state.** Use a zone whose offset in that season is
  not in question, or work the expected value from `TimeZoneInfo`.

The admin slice offers "iCalendar" as the fifth Type choice and as a kind chip, with its own
`calendar-days` icon. The mocks (21 states holding the chips, 5 holding the Type choices) and
the iconography page changed first. iCalendar goes after Eventbrite in both lists, so the
keyboard order and the positions existing specs rely on stay the same. The fifth card wraps
onto its own row in the four-column choice grid; the design system's grid was left alone.
The initial total is unchanged at 253.65 kB raw (+0.09 kB transferred for the new icon case).

**How earlier lessons worked.**
- "A test that never failed proves nothing": the acceptance test was red twice for the expected
  reasons (`400` for an unknown kind, then 0 added), and 13 mutants of the parser and its wiring
  were each killed by a named test.
- "Run `dotnet format --verify-no-changes` with the Release build before every push" was run
  before the commit and passed first time.

**Calendar sources, follow-up slices.** The coordinator found a real calendar Keryx may read
(ChurchSuite), which asked four questions of the slice.

- *robots.txt `Allow` and `*` (L2-021 AC6).* ChurchSuite's `Disallow: /` with
  `Allow: /ical/*.ics*` was already read correctly: the new test passed at once. It was proved
  by breaking the rule three ways (no `Allow`, a literal `*`, first match instead of longest),
  each failing it. Lesson: **a "verify it works" request still gets a test, and a test that
  passes at once gets its mutants before it is trusted.**
- *A fold inside a character (L2-099 AC3).* RFC 5545 folds at octets, and ChurchSuite splits a
  no-break space (`C2` | CRLF space | `A0`). Decoding first turned it into two `U+FFFD`; the
  fetcher now unfolds a calendar's octets before decoding. Lesson: **when a format is defined
  on octets, do its octet-level steps before decoding text.** The red came from the real fetcher,
  not the string-based parser tests, which never see the bytes.
- *Events with no page (L2-099 AC5).* ChurchSuite's 850 events carry a `UID` and no `URL`, so the
  first rule rejected all of them. Each is now linked to the calendar it came from, with its
  `UID` as the fragment; the fragment keeps every link distinct, so identity by link is identity
  by `UID` without touching canonicalization or the schema. Lesson: **when a record has no
  page of its own, link it to the page it was read from and tell it apart there, rather than
  inventing a page or dropping the fact.** A fixture event about "gentle fitness" was held for
  review in `global`, so its fixture was given the words the test is not about, not the rule.
- *A test fetch of a `noindex` source (L2-002 AC5).* The fetcher marks such a response and
  leaves its body unread; the test fetch then parsed the empty body and reported
  `invalid_content`, a reason L2-002 AC2 keeps for errors and L2-023 for content of the wrong
  type or size. It now reports the source reachable with nothing found, as a run treats it.
  Lesson: **when a flag means "do not read the body", every reader of the result must check
  it, not only the one that set it.**

## Journey 26: Staff opens their dashboard

Nine slices on `journey/26-open-dashboard`. Phase 1 aligned the requirements, designs and mocks
(ADR 0021: card types not built yet keep their place and read "Not available yet"; the header's
actions are absent, not disabled). The slices: the navigation link and the page states; the list
read that creates the default; the dashboard read and not found; the bento and the dash card;
the card catalogue and metric data; the latest-event card; per-card states, the pool of six and
loading on view; the staff-only admin OpenAPI document; the critical path and the heap sweep.
`main` stayed at 232.35 kB, and the initial total at 253.65 kB, through every slice.

What slowed it:
- Twice a deliberate break, meant to show a test red, kept `ng serve` from compiling (an early
  `return` left unreachable code). Playwright then waited 180 s for the web server and failed on
  that, which proves nothing about the test.
- `Promise.all` over the list and the dashboard rejected before the list was kept. The page's
  error state lost the dashboard's name in its heading. The store now keeps the list as soon as
  it arrives.
- Moving the card's label row into the library's `Cluster` component added a host element, so
  the page object's child combinator (`.dash-card__body > .cluster`) stopped matching.
- The pool's first version freed its place after settling the caller. The caller's continuation
  then ran before the next task started, and the FIFO test saw the wrong order.
- Node's ICU data read Vancouver as PDT in late November. The event-time case moved to
  Europe/London.
- Detaching the losing request's rows after the default-dashboard race threw "Collection was
  modified". Detach from a copy of the collection.
- Under `ng serve` lazy chunks have hashed names, so "the latest-event view loads on scroll" is
  proved by new script requests arriving on scroll, not by a file name.
- The heap sweep's first measure, V8's used size, grew 12.6 % over 20 visits. A control sweep of
  Runs, already shipped, grew 18.4 %. A heap snapshot showed the growth was compiled code and
  feedback vectors (about 700 KB), DevTools' log of the fixture's requests and the
  resource-timing buffer. None of it was an app object.
- The admin 401 has no `code`; `not_signed_in` is only a telemetry reason. The first admin
  OpenAPI draft documented it anyway.

Lessons:
- **Break a rule in a way that still compiles.** Wrap the change in a condition rather than an
  early `return`, and treat a web-server timeout as "no result", never as red.
- **Prove a heap sweep with what the app holds, not V8's used size.** Snapshot the heap, then
  count the screen's own classes while it is open (one) and after leaving (none), and count
  detached nodes. Hold the JavaScript object heap, without code and native records, to 10 %. Run
  a shipped screen as a control first. Class names survive only in the dev build.
- **Free a pool's place before settling its caller.**
- **A page object crosses component boundaries with descendant selectors.** A component's host
  element sits between a block and its child.
- **Keep what one answer gives before awaiting the others.** A later failure must not erase it.
- **Document only codes the API sends.** Read the ProblemDetails mapper before listing a code.
- **Map each OpenAPI document as its own endpoint when they need different policies.** Route
  constraints on `{documentName}` do it, and the v1 document stays byte-identical (checked by
  SHA-256 against the base).

**How earlier lessons worked.**
- "Diff the initial total after a first use of an Angular API" kept every slice honest. Cards
  load on view with a plain `IntersectionObserver`, not `@defer` (ADR 0018), and state uses
  `[attr.*]` rather than class bindings. `main` never moved.
- "Find a navigation link by its `href`" gave the Dashboards link a stable locator beside the
  Runs badge.
- "A new default in a shared flow means running the whole suite": the new navigation link
  changed the shell's critical spec, and one run found it.
- "A test that never failed proves nothing" caught both bad red runs above. Each mutant (no
  pool, no observer, a leaked pool, a missing reader, a broken catalogue rule) was then run
  until it failed for its own reason.

Heap sweep (on request, `KX_SWEEPS=1 npx playwright test --grep @sweep`, `ng serve`), 20 visits
of the default dashboard with every card in view. JavaScript objects went from 3,185,272 B after
visit 2 to 3,193,988 B after visit 20 (+0.3 %), with 0 `RequestPool` instances retained (1 while
open) and 0 detached nodes. V8's used size went from 8,495,404 B to 9,563,128 B (+12.6 %); Runs,
the control, grew +18.4 %. The hour of live collection in L2-111 AC2 is measured with journey 31.

## Issue 6: The sidebar shows the next collection

One slice, frontend only, stacked on issue 5. `Sidebar` already took the next collection, the
countdown, the schedule and `collecting`; `ScheduleStore` already ticked its clock and asked
again once the time passed. The shell now binds them, with `collectionRecurrence` added to the
domain helpers.

Lessons:
- **A regular expression in `toHaveText` is not whitespace-normalized; a string is.** Anchor
  the end, not the start, when the component's text begins with a space.
- **Prove a clock rule by slowing the clock, not by deleting the binding.** Raising the
  store's tick to two minutes killed the one-minute countdown spec for the right reason.

**How earlier lessons worked.**
- The scheduled-run spec's `toPass({ intervals: [0] })` step loop carried over unchanged.

## Journey 27: Staff sees events, articles and sources at a glance

Five slices on `journey/27-dashboard-cards`, cut from `fix/calendar-fetch-hang` (PR #23). Phase 1
aligned the requirement (decision 22), the design, ADR 0021 and a new `lists` mock. The slices
were the upcoming events, latest articles, failing sources, collection and source feed cards,
each built backend reader, then domain words, then the card body and its view. Live collection
is now the only type without data. `main` stayed at 232.35 kB, and the initial total at
253.65 kB, through every slice, with no new inputs in `main`.

What slowed it:
- The metric spec failed once slice 1 gave "Upcoming events · 30 days" its data. That card sits
  at the fold of the 720 px viewport and loads only when seen, so it never asked for its data.
  The same card was the baseline's one flake. Specs now scroll a card into view before reading
  it.
- Chromium again read Vancouver as PDT in late November, and the events-list case moved to
  Europe/London. Journey 26 recorded the same lesson for Node.
- A mutant that dropped the failing sources card's `RemovedAt == null` survived. The query filter
  on `Sources` already hides removed sources, so the condition was dead and has been dropped.
  The source feed, which must see a removed source to keep its name, reads past the filter with
  `IgnoreQueryFilters`, and a mutant there fails.
- Grouping occurrences per issue to find each issue's last run was the first draft. It was
  replaced with the correlated subquery `ListOpenIssues` already uses, a shape known to
  translate on PostgreSQL, which InMemory cannot show.
- A test card setting `src_g0n3…` was refused by the catalogue: public ids use `a-z2-7`, so a
  "missing" id must still be well formed.
- The dashboards mocks' issue cards had drifted from the shared `IssueCard`. They joined source
  and time in one span and used a title no issue kind has ("Timed out after 30s"). They were
  aligned with the component, and the muted state was added to the `lists` mock.
- A page-object locator `.text-h3 + .dash-card__meta` matched both the run's meta and the next
  run's countdown. Anchor a locator on the part's own block element (`__eyebrow ~ __meta`).

Lessons:
- **Reveal a card before reading it.** A card that loads on view is untested until a spec
  scrolls to it, and a card at the fold is a flake waiting to happen.
- **A surviving mutant may mean dead code, not a weak test.** Find where else the rule lives (a
  query filter, a constraint) before adding a test, and drop the copy.
- **Reuse a query shape the real provider is known to run.** InMemory translates anything, so a
  new LINQ shape is unproven against PostgreSQL.
- **Make test data valid by construction.** An id that is meant to be missing still matches the
  public-id alphabet.
- **Render a mock's sample copy through the component's own words.** A title the app cannot
  produce is a misaligned mock, even when it looks plausible.

**How earlier lessons worked.**
- "Break a rule in a way that still compiles" held. Each frontend red commented out one `VIEWS`
  entry, so the card read "Not available yet". Each backend red was the 501 before its reader
  was registered, and each mutant was a one-line change restored from a copy.
- "Diff the initial total after a first use of an Angular API" covered `Router` in `CardHost`,
  `Progress`, `Spinner`, `Stack` and `IssueCard` in `DashCard`. All of them were already in
  `main`, or are lazy with the dashboards route.
- "Keep the design system's block names" gave the collection card its own `__run-icon` and
  `__eyebrow` parts instead of borrowing `status-card`'s classes.

Deferred: the collection card's countdown is worked out when the card is read and does not
tick, unlike the sidebar's. Overview's own status card does not yet use the shared
`collectionRun` helper. "Configure card" on a removed source arrives with its dialog in journey
28 (ADR 0021).

## Journey 28: Staff adds, configures and removes cards

Five slices on `journey/28-add-configure-cards`, cut from `journey/27-dashboard-cards` (PR #25).
Phase 1 aligned `L2-103`, `L2-105` and `L2-108` with the Arrange cards and Card catalogue
designs, added ADR 0023 (the card dialogs save before they close) and the mock states the
dialogs lacked. The slices were `POST` cards, the Add card dialog, "Saving…"/"Saved" and the
`412` conflict, `PATCH` with the Configure card dialog, and `DELETE` with Remove and Undo. `main`
ended at 232.35 kB, as on the base, and the initial total at 253.65 kB.

What slowed it:
- `main` grew twice in slice 2. The first growth was `viewChild` and `ngOnInit`, the first use of
  each in the app; focus moved to an `ElementRef` query and the reads to a provider. The second
  was importing `HttpSourcesApi` into the dialogs' graph, which pulled the Sources client into
  `main`. The dialogs now read regions and sources through `DASHBOARDS_API`, which `main` already
  pays for.
- Template edits keyed on exact text missed after Prettier had re-wrapped the files. Edits now
  run on the file as it is after formatting, with every match asserted.
- The bento and open specs asserted the header held no "Add card", and the bento and source
  feed specs that no card had an options button or action: each journey-27 placeholder for "arrives
  with journey 28" became a failure the moment it arrived, as intended, and was rewritten to
  the real expectation.
- The title-only configure test first waited for a card state that never shows on a list card
  and timed out; it now waits for the list's five items.
- Every slice's spec was tagged `@critical` at first; one (adding a card) stays, so CI keeps one
  critical path for the feature.

Decisions taken in the slices (recorded in the designs):
- A conflict is a store flag beside the dashboard, not a page state: the dashboard stays shown
  under the warning, and "Reload dashboard" reads it again.
- `DashboardBodyLimit` is a resource filter, so a declared length over 16 KB is refused before
  model binding reads the body, and it lowers the server's limit for an unknown length.
- A card configured with other settings is re-created by keying its grid cell on its id and
  settings; a title or size alone keeps the host and reads nothing. Mutating the key to the id
  alone failed two of the configure tests.
- Removal focuses the next card's heading, the one before when the last was removed, or "Add
  card" when none is left. A configure save focuses the card's own heading.
- The menu's host element serves as `menu-anchor`; `DashCard` adds no span of its own.
- The setting options no mock draws were given words from the catalogue's values ("Next to
  start", "Newest collected"; "Articles and events", "Articles", "Events"; the article statuses).

Lessons:
- **A placeholder assertion is a tripwire.** "Nothing here yet" in an earlier journey's spec
  fails when the thing arrives; grep for the journey's name in specs before the first slice.
- **Read a contract through the client the screen already loads.** A second API client in a lazy
  graph can still land in `main` through a shared dependency.
- **Key re-creation on what changes the data.** Keying a cell by the inputs a reader uses gives
  "only that card reads again" without a diffing service.
- **Tag one critical path per feature when the spec is written,** not after every slice.

**How earlier lessons worked.**
- "Reveal a card before reading it" held: the remove and configure specs scroll to "Upcoming
  events · 7 days" before opening its menu.
- "Make test data valid by construction" held: the unknown card in the API tests is
  `crd_aaaaaaaaaaaa`, well formed for the public-id alphabet.
- "Diff the initial total after a first use of an Angular API" caught both growths in slice 2
  within one build each.

Deferred: sizes and moves in the card menu, and edit mode, arrive with journey 29 (ADR 0021).
Undo is the toast's action and lasts as long as the toast; it is not offered again once the
toast is gone.

## Journey 29: Staff resizes and reorders cards

Six slices on `journey/29-arrange-cards`, cut from `journey/28-add-configure-cards` (PR #26, on
#25). Phase 1 settled the latest event at one row (a shorter body: category, region, a two-line
title and start; every type keeps all five sizes, decision 24), added the `editing-menu` mock and
ADR 0024 (edit layout attaches its drag to the grid already shown). The slices were
`PUT /layout` with `400 layout_invalid`, sizes in the card menu, Edit layout and Done, Move
earlier and Move later, pointer drag and corner resize, and five quick resizes saved in order.
`main` ended at 232.35 kB, as on the base, and the initial total at 253.65 kB.

What slowed it:
- The CDK's drag and drop, imported only by the lazy edit-layout module through
  `createDropListRef` and `createDragRef`, still grew `main` from 232,355 to 234,399 bytes: RxJS's
  `interval`, `merge` and `animationFrame` scheduler, which `main` already exports through the
  `rxjs` entry. The drag became about 150 lines of Pointer Events (a 2.4 kB chunk), and ADR 0024
  records the measurement. The CDK version had passed every drag spec first.
- The drag specs first failed after the code worked: the module arrives asynchronously, and the
  spec pressed a grip before it was attached. Grips and corners now show only once it is, which
  is also right for a user.
- The Edit layout button's `@if`/`@else` each had an icon and text at its root, so the icon was
  not projected into its slot (NG8011). The dev server's rebuild did not show the warning; the
  production build in the next slice did. One icon with a bound name fixed it.
- Three spec checks passed their mutation at first: Escape guarded by `defaultPrevented` (the
  state was read before the screen redrew), focus kept on a moved card (Angular moved the other
  card's node, so focus never left) and five resizes laid on the screen's cards (one card's last
  size always wins). Each was rewritten until the mutant failed.
- Mutating with the dev server running needs the rebuild to finish first: two "surviving"
  mutants were runs against the old bundle. The loop now waits for "Page reload" in the log.

Decisions taken in the slices (recorded in the designs):
- A layout change is a move or a resize, held in the queue's `arranging` and laid onto the saved
  cards; it is sent as the whole layout, built from the dashboard as last saved, so a failed one
  is dropped without undoing the others.
- `CardHost` takes `editing` (the menu's moves, shown at once) and `handles` (the grip and
  corner, shown once the drag is attached).
- A card dragged onto another takes that card's place; the dragged card follows the pointer and
  the target is outlined, with no animated placeholder.
- The CDK's `DragDrop` service is deprecated for `createDragRef` and `createDropListRef`; any
  later use of the CDK's drag should start from those.

Lessons:
- **Measure a lazy CDK import's cost to `main`, not only its chunk.** A lazy module's RxJS
  operators land in `main` when `main` already holds the `rxjs` entry; diff the `--stats-json`
  inputs of `main` after the first build that imports it.
- **Show a control only when it works.** A handle drawn before its lazy code arrives fails both
  the user and the spec; tie it to the code being attached.
- **Read the production build's warnings in every slice.** The dev server hid NG8011.
- **Prove a mutant against a rebuilt bundle.** With a dev server, wait for its rebuild before
  running the spec, and restore the same way.
- **A test of "the others are kept" needs others that differ.** Changes to one card cannot tell
  "laid on the saved layout" from "laid on the screen".

**How earlier lessons worked.**
- "A placeholder assertion is a tripwire" (journey 28): the remove-card menu and the open spec's
  header actions failed when the sizes and Edit layout arrived, and were rewritten.
- "Diff the initial total after a first use of an Angular API" caught the CDK drag's RxJS in one
  build and named the six modules.
- "Tag one critical path per feature when the spec is written": the menu resize spec is the
  journey's `@critical` path.

Deferred: the dashboard switcher, rename, delete and More arrive with journey 30 (ADR 0021).
Auto-scroll during a drag is the page's only (near the viewport's edges), not a scroll container's.

## Journey 30: Staff keeps named dashboards

Six slices on `journey/30-named-dashboards`, cut from `journey/29-arrange-cards` (PR #27, on #26
and #25). Phase 1 settled the design's three open questions: the switcher is a labelled `Menu`
button of `menuitemradio` items, not a listbox (decision 25, ADR 0021's Journey 30 section);
"Set as default" is not offered on the default; and leaving or switching with saves on their way
shows no warning but waits for them (ADR 0025). The slices were the switcher, `POST` create with
New dashboard, `PATCH` rename with Rename dashboard, `POST /{id}/default`, `DELETE` with its
confirmation, and another person's id answering `404 dashboard_not_found` to every change.
`main` stayed at 232,355 B and the initial total at 253.65 kB: the three dialogs are lazy chunks.

What slowed it:
- `dashboards/:id` is one route, so switching keeps the same component, store and save queue: a
  change still on its way would have been sent with the next dashboard's id and version. The
  `canDeactivate` guard that waits for `settled()` fixes it; commenting it out made the spec open
  "Events desk" while My dashboard's save was pending.
- `focusAddCard` took the header's first `.btn`, which became the switcher; it now matches
  "Add card" by its text.
- The header-actions tripwire specs failed twice, once for the switcher and once for More, and
  the More item lists in the rename and set-default specs once more when Delete arrived.
- `toHaveAccessibleDescription` showed the disabled item's description read "· Your only
  dashboard can’t be deleted": the mock, the design system's Menu page and the component all
  pointed `aria-describedby` at the span holding the dot. The id moved to an inner span.
- The delete spec's fixtures still answered three dashboards after the delete, because the
  screen reads the list again when it opens the default; the fixture now answers the list as the
  API would after it.
- A page guard against choosing the disabled Delete survived its mutant: the Menu already
  ignores a disabled item. The guard was removed rather than kept untested.
- Slice 6 passed at once, since every handler loads through `DashboardAccess.LoadOwnedAsync`; the
  honest red came from removing its owner filter (all three cases answered `200`).
- The design gave no words for a failed Set as default; they were added ("Keryx couldn’t make
  <name> your default." with Try again), matching the other failed changes, whose text leaves
  "Try again" to the action.
- xUnit compares two `JsonElement`s by reference; "nothing changed" compares their raw text.

Decisions taken in the slices (recorded in the designs and ADR 0025):
- Create is not a dashboard change (there is no version to send); rename is, and goes through
  the save queue with `If-Match`, its `412` closing the dialog for the page's conflict notice.
- Create and delete each move the owner's `StaffDashboards` version, so two racing at the
  20-dashboard limit, or at the last two dashboards, cannot both pass; the loser reads the set
  again once.
- "Delete dashboard" waits for the saves on their way before it sends the delete, so none is
  sent to a dashboard that is gone.
- Create opens the new dashboard with a history entry; delete opens the default with
  `replaceUrl`, so Back does not lead to a dashboard that is gone.
- The confirmation's body comes from `deleteDashboardText` in `domain`: "Its 1 card is deleted
  with it." and "It has no cards." for one and none.
- Set as default is announced politely in the screen's status region, with no notification.

Lessons:
- **A reused route component carries its state across a parameter change.** Anything pending
  for the old id must finish or be dropped before the new one shows; `canDeactivate` runs on a
  parameter change too.
- **Point `aria-describedby` at the words alone.** Decoration inside the described element is
  read as part of the description.
- **A fixture answers the reads after a change as the API would.** A screen that reads again
  after a mutation otherwise shows the old data, and the spec fails for the fixture's reason.
- **A surviving mutant can mean the code is redundant.** Remove it rather than write a test for
  it.
- **For a rule every handler shares, break the shared code to see each case fail.**

**How earlier lessons worked.**
- "A placeholder assertion is a tripwire" (journey 28): the header actions failed with the
  switcher and again with More, and were rewritten each time.
- "Prove a mutant against a rebuilt bundle" (journey 29): each frontend mutant waited for the dev
  server's rebuild; the replaceUrl, announcement and settle-before-delete mutants each failed.
- "Measure a lazy import's cost to `main`" (journey 29): the stats diff after each dialog showed
  `main` unchanged at 232,355 B.
- "Tag one critical path per feature when the spec is written": creating an empty dashboard and
  opening it is the journey's `@critical` path.

Deferred: none from this journey. These are admin endpoints, so Christian Fitness, which uses
only the consumer API, does not see them. Live cards are journey 31.

## Journey 31: Staff watches live cards

Ten commits before this close on `journey/31-live-cards`, cut from `journey/30-named-dashboards` (PR #28, on #27,
#26 and #25). Phase 1 settled the design's gaps (decision 26, ADR 0026): a `live_feed` read
returns its 50 newest items, as many as the card holds, so nothing stored between two reads is
missed and the request still carries no cursor; each item's key is its canonical link hashed,
the same staged and published; and `StagedArticle.StagedAt` (migration `StagedArticleStagedAt`)
gives each item its own time, which the publish stage keeps. The slices were the live feed while
a run stores (backend), its items after the run publishes (backend), the card's first render,
3-second polling with `LiveSchedule`, the collection card following the watcher, metrics every
minute and the other types at a run's end, Pause and suspension, and the 30-second summary.
`main` stayed at 232,355 B and the initial total at 253.65 kB. The hour-long heap sweep held the
JS object heap at +0.2 % (3,690,464 → 3,699,060 B) over 1,201 live feed reads.

What slowed it:
- Polling every 3 s and calling `CollectionWatcher.track` on each read would reset the watcher's
  timer every time, so it would never read; `track` is called only for a run it is not already
  following.
- A run-end card answering late with the run still running made the watcher follow it again,
  see it end again and read every run-end card again: nine reads for one end in the spec. The
  watcher now ignores the run it last saw end, which also stops a repeated outcome notice.
- Playwright's `runFor(10_000)` fires one timer whose network answer arrives later in real
  time, so "read twice in 10 s" saw one read; counting reads needs the step loop.
- A countdown spec stepping 1 s at a time ran out of real time before 60 fake seconds; a single
  `runFor(60_000)` and an auto-retrying `toHaveText` was deterministic.
- `dash-card.scss` hit its 6 kB budget: the feed's arrival animation and the Live mark's dot were
  dropped (the word carries the state; no animation means reduced motion needs no case), and the
  design system was aligned.
- The move-card spec's Shift+Tab met the metric's new Pause control, and under a loaded suite
  the control was not there yet when the metric's data was still on its way; the spec now waits
  for it. An articles-search spec failed once in one full run and passed 20 repeats; not seen
  again.
- After a mutant was restored with `cp`, the dev server kept serving the mutant chunk (a later
  rebuild still bundled `mergeFeed(…, 1e9)`), so a heap sweep read +15.5 % and the full e2e run
  passed against it. A heap snapshot's retainer path (`CardHost.loaded` holding 2,100 items)
  found it; restarting `ng serve` gave +0.3 %. The full suite was run again on the fresh server.
- The 50-item spec at first could not fail: the API's 50 newest replaced the card's 30 either
  way. Sending 70 items made the client's own bound visible, and its mutant failed (70 shown).

Decisions taken in the slices (recorded in the live-cards design):
- A run's end reads every live card at once, not only the run-end types, so the collection card
  reads "Last run" within 5 s rather than at its next poll plus the watcher's.
- A card's body reads the shell's `ScheduleStore.now`, never older than its last answer, so the
  countdown moves while the watcher, not the card, reads the run.
- A failed later read keeps what the card shows and is tried again at the next interval.
- A card added out of view is read once when first seen again, like any card coming back.
- The live feed bounds what it shows to 50 whatever the answer (fetched content is untrusted).

Lessons:
- **Idempotent subscription calls must stay idempotent under polling.** A call that resets a
  timer, made every poll, starves the thing it starts.
- **Remember what has ended.** A late answer naming a finished run must not restart it.
- **A bound the server already enforces needs a test that breaks the server's promise** to prove
  the client's own bound.
- **Count requests by stepping, not by one long jump**, when each answer arrives in real time.
- **After a mutant, prove the served bundle is the restored one** (restart the dev server or
  read the served chunk) before trusting any later run.
- **A new control in a shared component moves focus order in old specs**: grep for
  Tab-order assertions and wait for the data that draws the control.

**How earlier lessons worked.**
- "A placeholder assertion is a tripwire" (journey 28): the bento spec's "Not available yet" for
  the live feed failed as soon as the card rendered, and was rewritten to prove no card reads it.
- "Measure a lazy import's cost to `main`" (journey 29): every slice's stats diff left `main` at
  232,355 B; the schedule, announcer and feed view are in the Dashboards chunk.
- "Prove a mutant against a rebuilt bundle" (journey 29): the shell-clock, watcher-skip,
  stale-read, visibility-listener, announcer-throttle and feed-bound mutants each failed.
- "A fixture answers the reads after a change as the API would" (journey 30): `answerDashboards`
  now answers the watcher's read of `run_2419`, which a live card naming it starts.

Deferred: none. The flaky backend test seen once in journey 30 did not recur in this journey's
backend runs. These are admin endpoints and fields Christian Fitness does not read (its
repository has no `collected_at`, `listed_at` or first-seen use), so the publish stage keeping
each item's staged time changes nothing it sees.

## Fix: the Articles search flake

The spec "sends a term with markup and wildcards as literal text" failed once in a full run of
journey 31 and passed on repeat. It was not the test's fault. The no-results words read the
search term from the address, which changes the moment staff type, but paired it with the page
already on screen, which answered the previous query. So "No articles match “run”" could show
before the request for "run" had been sent, and the spec read the last request too early.

- **Words describe what is on screen.** A title or count that sits beside fetched data takes its
  inputs from the response's own query (`pageQuery` in the store), not from the address that
  will produce the next one.
- **A flake that passes 20 repeats still has a cause.** Hold the next answer
  (`await answered` in the fixture) and the window is there every time; the new spec "names the
  new term only once its answer has arrived" failed on the old code with the new term shown.

## Fix: list cards hid what did not fit

The journey 26 and 27 films, recorded against the real stack, showed the "Failing sources" card
with one and a half of its three sources, and no way to reach the rest. The design system had
chosen "the body scrolls nothing and hides overflow, so content is sized to fit", and every e2e
fixture held only as many items as the mock's card shows, so no spec ever met a longer list.

- **Real data finds what fixtures were shaped to avoid.** Give at least one spec per list more
  items than its container shows.
- **Hidden overflow is lost content.** A card's body and feed now scroll (L2-110 AC7); the two
  new specs turn the wheel over the card and failed on the old styles.

## Feature: card items link to their source

Five slices on `feature/card-items-link-to-source`, cut from `main` after PR #30 and #31. Phase 1
added L2-112 and decision 27; phase 2 the two designs' links table and
[ADR 0027](adr/0027-an-issue-card-can-carry-a-second-link.md); phase 3 the dashboards mocks
(every dashboards page that draws the feed or the failing sources), the `issue-card--with-site`
variant and the feed item as a link in the design system. The slices were the live feed item's
`url` (API), the feed's title links (app), the failing source's `source_kind` and `site_url`
(API), the issue card's source link (app), and the "always" guarantee: every reader keeps only
records whose stored link starts `http://` or `https://`, with one acceptance test per card
type, and the app's guard proved by a `javascript:` fixture. `main` stayed at 232,355 B and the
initial total at 253.65 kB through every slice.

What slowed it:
- The session had no .NET 10.0.3xx SDK and the install script's host was refused; Ubuntu's
  `dotnet-sdk-10.0` (10.0.1xx) built and tested the solution once `global.json` was pinned
  locally (never committed). Playwright 1.65's headless shell was not the pre-installed 1.63's;
  a link to the installed shell ran the suite unchanged.
- Making the feed titles links added "(opens in a new tab)" to every title's text, so seven
  assertions in two older live specs changed. The list cards had paid this already.
- The accessible name of a link with a visually hidden span is "Title (opens in a new tab)",
  with a space, while `toHaveText` reads "Title(opens in a new tab)". Assert names with
  `toHaveAccessibleName`, text with `toHaveText`, and do not copy one into the other.
- Prettier moved `{{ text }}@if (…) {<span>…</span>}` onto lines of its own, and the whitespace
  became a space in the link's text ("Find in Sources : …"). Binding the hidden span always
  (`{{ detail }}`, empty when there is none) kept it glued.
- The failing-source test first added the news query "Toronto church fitness" itself; the seed
  data already holds it, so the card listed it twice. Read what the seed provides first.
- `SiteOf` first checked the kind (`NewsQuery`) and the scheme; the kind check was dead, since a
  query's text is never an absolute URL, and a mutant on it survived. It was dropped, and the
  scheme check's mutant fails.

Decisions taken in the slices (recorded in the requirement, designs and ADR 0027):
- A source with no site links to Sources showing its kind (`/sources?kind=news_query`), where
  failing sources come first; the API sends `site_url: null` rather than an address it never had.
- A failing source whose address is not `http(s)` gets the same fallback, so every failing
  source always has a link and none opens a non-web address.
- The run link stretches over the card (`::after`), so the card stays the run's target and the
  source link is a sibling above it; Overview's issue cards keep their markup.

Lessons:
- **A guarantee the pipeline already keeps still needs data that breaks it.** Records written
  past ingestion (a `javascript:` link) made the per-card tests fail before the filter existed;
  tests on seeded data alone would have passed from the start.
- **Test both branches of an either-or filter.** Each card's fixture holds an `http` and an
  `https` item, so dropping either prefix fails a test (both constant mutants failed).
- **Turning text into a link changes every assertion on that text.** Grep the page object's
  locator for every spec that reads it before the slice, not after the run.
- **Glue inline whitespace-sensitive markup by binding, not by control flow,** when a
  formatter owns the template.

**How earlier lessons worked.**
- "Real data finds what fixtures were shaped to avoid" (list cards fix): the guarantee tests
  write the bad data the fixtures never held.
- "A surviving mutant may mean dead code" (journey 27): the kind check in `SiteOf` was dead and
  went.
- "After a mutant, prove the served bundle is the restored one" (journey 31): each mutant was
  restored from a copy and every later Playwright run started its own `ng serve`; the full
  suite ran after the last restore (466 passed).
- "Reuse a query shape the real provider is known to run" (journey 27): the event filter reads
  the first provenance URL with the same `OrderBy(...).Select(...).First()` the events list
  already projects; `StartsWith` with a constant becomes `LIKE` on PostgreSQL.

Deferred: none in scope. Links on the metric and collection cards (they list no items) and any
change to `/v1` stay out of scope; the admin API grew by `url`, `source_kind` and `site_url`
only, which Christian Fitness does not read (it calls `/v1`).
