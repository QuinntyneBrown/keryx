# Journey 1 · Scaffolding

The ground every other journey stands on: the workspace and the solution laid out as `AGENTS.md`
mandates, one PostgreSQL database, a command line tool that alone changes its schema, health checks,
and the CI pipeline (L2-095, L2-096). On a database made for this film, `Keryx.Cli migrate` applies
every migration and `seed` adds the reference data; run again, both change nothing. The API answers
`/health/live` and `/health/ready` with one word and no credential, and the API and the worker each
log that the schema is at the version their build expects. Every other endpoint needs a credential:
`/v1/articles` without a key is `401` with `code` `invalid_api_key`, and `/admin/v1/me` signed out is
`401`. Signed in, the admin app shows the new database as it is: with the seeded source and no run
yet, Overview shows its empty state, "Nothing has been collected yet", whose text ends "The first
run starts on schedule, or press Run now to start it." (L2-046 AC2), and Sources lists the one
seeded news query.

- **Film:** [`01-scaffolding.mp4`](01-scaffolding.mp4), 1920×1080, 30 fps, 2 min 25 s, H.264 at
  CRF 25 and AAC. No captions in the picture; [`captions.vtt`](captions.vtt) is beside it for a
  player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-095 AC1, AC2, AC3, AC4, AC5; L2-096 AC3; L2-033 AC1; L2-039 AC1, AC5;
  L2-046 AC2.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | Overview of the new database, at 1440 px in a browser, over the aurora | Built, migrated, **and alive.** |
| 0:10 | 5 | `parts` | The parts as a flow (admin app, API, database, worker, and the CLI under the database), each with its folder | Five parts, **one database.** |
| 0:23 | 5 | `migrate` | What `migrate` and `seed` printed for the film's database, and `__EFMigrationsHistory` (count, first, last) | Migrated, **then seeded.** |
| 0:36 | 4 | `again` | `seed` and `migrate` run again, and the row counts before and after | Run it again, **nothing changes.** |
| 0:46 | 5 | `health` | `/health/live` and `/health/ready`, and the ready line from the API's and the worker's logs | Alive, **and ready.** |
| 0:59 | 5 | `locked` | `/v1/articles` with no key and `/admin/v1/me` signed out, both `401`; the Sign in screen | Locked **by default.** |
| 1:12 | 5 | `alive` | Overview after signing in, with its empty state close up ("Nothing has been collected yet"), Sources, and the seeded source's row | Signed in, **still empty.** |
| 1:25 | 5 | `ci` | The triggers and the steps of `.github/workflows/ci.yml`, as the file names them | Every push, **under five minutes.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | Twice is once, **ready means ready.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `parts`, a push from `again` into `health`, a zoom through `alive` into `ci`.

## What CI runs

`.github/workflows/ci.yml` runs on every push to `main`, every pull request against it, and by hand
(`workflow_dispatch`); a newer run for the same ref cancels the older one, and it needs no secret.
Two jobs, each with `timeout-minutes: 5` and a sparse checkout of its own folder:

- **Frontend** (`frontend/`, Node 24): Install (`npm ci`), Lint (`npm run lint`), Format check
  (`npm run format:check`), Build (`npm run build`, which fails past the initial-bundle budget), the
  Playwright browser restored from cache or installed (Chromium's headless shell only), and Critical
  behaviour specs (`npm run e2e:critical`: the specs tagged `@critical`, against the build). On a
  failure it keeps the Playwright report and traces for seven days.
- **Backend** (`backend/`): Restore (`dotnet restore Keryx.slnx`, with a NuGet cache), Format check
  (`dotnet format --verify-no-changes`), Build (warnings as errors, Release), and Acceptance tests
  (`dotnet test tests/Keryx.Api.Tests`: EF Core InMemory and fakes, no database and no network).
  The handler and domain tests (`Keryx.Application.Tests`) are built here and run locally.

The film names these steps as the file names them. It shows no CI run: none was observed for it.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) runs on a recording stage
  (`tools/video-record/`): a PostgreSQL database dropped, created, migrated and seeded for this film
  by the product's own `Keryx.Cli`, the API and the worker started against it, and the admin app's
  production build in front of them. Staff sign in through the app's own OpenID Connect flow with
  the stage's stand-in identity provider (Miriam Okafor, invented). No request of the app is
  answered by a fixture.
- **The terminals print what was recorded.** `migrate` and `seed` output, the history table, the
  counts before and after the second `seed`, the health answers, the log lines, the `401` bodies and
  the screens' words are in [`facts.js`](facts.js), written by `shots.ts` from the stage's
  database, its logs, the API and the page.
- **What was left out of `migrate`'s output.** On a new database EF Core first reads
  `__EFMigrationsHistory`, which does not exist yet, and logs that failed read as two `fail:`
  blocks (`Microsoft.EntityFrameworkCore.Database.Command`) before creating the table and applying
  the migrations. That is EF's normal first-run noise, not a failure: `migrate` exits `0`. The film
  leaves both blocks out and says so on screen; `facts.js` records how many there were.
- **The repository layout** is shown through the folder under each part of the flow
  (`frontend/projects/admin`, `backend/src/Keryx.Api`, `Keryx.Worker`, `Keryx.Cli`), as `AGENTS.md`
  mandates it; the libraries, tests, `tools/` and `docs/` folders are not drawn.
- **What the tests prove** (`CliAcceptanceTests`, `HealthAcceptanceTests`,
  `WorkerReadinessAcceptanceTests`): `migrate` run twice applies the pending migrations once and
  exits `0` both times; `seed` run again and again leaves each region, category, the settings row
  and the news query source exactly once; `/health/live` answers `200` without touching the
  database, and `/health/ready` is `200 Healthy` only at the expected version and `503 Unhealthy`
  behind, ahead, never migrated or unreachable; the API never migrates, and the worker runs no
  worker until the database is ready. On this machine `dotnet test` passes 1031 tests and
  `npm test` 617.
- **Not shown:** a database behind the build (the API's warning to run `migrate`, `503` on ready),
  a missing required setting stopping startup (L2-096 AC2), the worker's shutdown during a run
  (L2-095 AC6) and `tools/deploy/configuration.md` (L2-096 AC1). They are proved by the tests named
  above and `StartupValidationAcceptanceTests`, not filmed. A CI run is not shown (see above).

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/01-scaffolding
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/01-scaffolding
node tools/video-build/build.mjs docs/videos/01-scaffolding --crf 25
```
