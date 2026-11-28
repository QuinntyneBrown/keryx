# Journey 15 · Staff starts a collection now

Staff press "Run now" on Overview (L2-047). The app sends one `POST /admin/v1/runs`; the API
answers `202` with the new run's id, the number of sources it will check and, when a run has
finished before, how long the last one took (L2-006 AC1). The button turns into a disabled, busy
"Collecting…" and a notification reads "Collection started" with "Checking 9 sources.". The worker
picks the manual run up and runs it as a scheduled one; Runs shows it first, and reads it again
about every 3 seconds while it runs, its stages filling in (L2-058). A second window that opened
Runs before the run began still offers "Run now": pressed, the API answers `409` with `code`
`run_in_progress` and the running run's id, and that window shows the run with no error (L2-006
AC2, L2-047 AC2). When the run ends, Runs shows its outcome and a notification says so (L2-076);
Overview's "Last run" card names it, and the API records its trigger as `manual`.

- **Film:** [`15-staff-starts-a-collection-now.mp4`](15-staff-starts-a-collection-now.mp4),
  1920×1080, 30 fps, 2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-006 AC1, AC2; L2-022 AC3; L2-043 AC6; L2-047 AC1, AC2; L2-058 AC1,
  AC2, AC3, AC4; L2-076 AC1, AC3.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | Runs with the run in progress, at 1440 px in a browser, over the aurora | Run it now, **watch it run.** |
| 0:10 | 6 | `press` | Overview just after "Run now": the `202` and its body, "Collecting…", "Collection started" | Run now, **one request.** |
| 0:26 | 5 | `follow` | Runs as the run is read again: Waiting, 7 of 9, 8 of 9 sources checked; the reads counted | Read again, **every 3 seconds.** |
| 0:39 | 4 | `wait` | The requests the silent site received, and the pipeline at 8 of 9 | One site silent, **three tries.** |
| 0:49 | 6 | `again` | The second window after its "Run now": the `409` body, and the run it shows | Already running, **no error.** |
| 1:05 | 5 | `done` | Runs with the finished run, its notification and the "Source timed out" issue | It ends, **and says so.** |
| 1:17 | 4 | `overview` | Overview's "Last run" card, and the run as the runs list serves it | Last run, **started by hand.** |
| 1:28 | 4 | `widths` | Runs with the run in progress, growing from 390 through 768 and 1024 to 1440 px | Followed live, **at every width.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | One at a time, **followed live.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `follow`, a push into `again`, a zoom through `widths` into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Staff sign in through the
  app's own OpenID Connect flow. "Run now" is pressed on screen in both windows; the `202` and the
  `409` are the responses the app itself received (`page.waitForResponse`). The nine sources are
  added through the admin API off camera, as the film is not about adding them.
- **The sites are stand-ins.** The nine invented sites of `tools/video-record/stage/world.mjs` are
  served on this machine. To give the running state time to be filmed, `shepherdstable.example` is
  set to never answer its feed (`stage.site(…, { mode: 'slow' })`): the product's own fetcher
  waits out the per-source time-out from Settings (30 s, unchanged) on each of its 3 attempts, so
  the run took 1 min 42 s and that source ends as a real "Source timed out" issue. Without it this
  run takes about 8 seconds.
- **The terminals print what was recorded** in [`facts.js`](facts.js): the `202` and `409` bodies,
  the stage lines the screen drew while the run was read again, the number of detail reads and
  their usual gap (the screen's own polling, measured from its requests), the requests the silent
  site received, and the finished run as the API serves it.
- **What the tests prove** (`StartRunTests`, `ConcurrentStartRunTests`, `runs-follow.spec.ts`):
  a start while a run is in progress is `409` `run_in_progress` with that run's id, and no run is
  made; two starts at the same moment make exactly one run; a running run is read again no sooner
  than every 3 seconds, and the reads stop when it ends. On this machine `dotnet test` passes 1007
  tests and `npm test` 616.
- **What the film shows as it is, and does not claim** (reported as defects):
  - Overview's status card does not follow the run: it reads "Started 8:43 AM · 0 of 0 sources
    checked" from the moment of the press until the run ends, while the API already reports
    8 of 9 (L2-043 AC3 asks for counts that update without a reload). The film shows Overview only
    at the press and after the end.
  - On Runs, the running row in the list keeps the line it was first read with ("0 of 0 sources
    checked · 0m 00s so far") while the detail beside it advances; a fresh read of the list shows
    "8 of 9". The detail's tiles (Sources OK, Sources failed) stay 0 while the run is in progress,
    as the API reports them, though three sources have already failed.
  - The "running for" time and the stage times move only on the screen's 30-second clock, so the
    first half minute reads "0m 00s".
- Not shown: the first start has no finished run before it, so the notification says only
  "Checking 9 sources." (no "This usually takes about … minutes"); a start that fails, and two
  quick presses sending one request (L2-047 AC3, AC4), are proved by `run-now.spec.ts`, not filmed.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/15-staff-starts-a-collection-now
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/15-staff-starts-a-collection-now
node tools/video-build/build.mjs docs/videos/15-staff-starts-a-collection-now --crf 25
```
