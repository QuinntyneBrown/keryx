# Journey 15 · Staff starts a collection now

Staff press "Run now" on Overview (L2-047). The app sends one `POST /admin/v1/runs`; the API
answers `202` with the new run's id, the number of sources it will check and, when a run has
finished before, how long the last one took (L2-006 AC1). The button turns into a disabled, busy
"Collecting…" and a notification reads "Collection started" with "Checking 9 sources.". The worker
picks the manual run up and runs it as a scheduled one; Runs shows it first, and reads it again
about every 3 seconds while it runs: the detail's stages, its Sources OK and Sources failed tiles,
and the run's row in the list all advance with each read (L2-058 AC1). L2-019 AC2 now reads: a
run in progress has "`sources_ok` and `sources_failed` [that] count each source as it finishes".
Overview's status card follows the same reads, "N of M sources checked" advancing without a
reload (L2-043 AC3); during this first run its Needs attention reads "No run has finished yet."
(L2-045 AC4). A second window that opened Runs before the run began still offers "Run now": pressed, the API answers `409` with `code`
`run_in_progress` and the running run's id, and that window shows the run with no error (L2-006
AC2, L2-047 AC2). When the run ends, Runs shows its outcome and a notification says so (L2-076);
Overview's "Last run" card names it, the API records its trigger as `manual`, and the Runs link
carries a badge counting the failing sources, read again when the collection ends (L2-042 AC3).

- **Film:** [`15-staff-starts-a-collection-now.mp4`](15-staff-starts-a-collection-now.mp4),
  1920×1080, 30 fps, 2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-006 AC1, AC2; L2-019 AC2; L2-022 AC3; L2-042 AC3; L2-043 AC3, AC6;
  L2-045 AC4; L2-047 AC1, AC2; L2-058 AC1, AC2, AC3, AC4; L2-076 AC1, AC3.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | Runs with the run in progress, at 1440 px in a browser, over the aurora | Run it now, **watch it run.** |
| 0:10 | 5 | `press` | Overview just after "Run now": the `202` and its body, "Collecting…", "Collection started" | Run now, **one request.** |
| 0:23 | 5 | `follow` | Runs as the run is read again (Waiting, 0 of 9, 8 of 9): the row's line 0 of 0 → 0 of 9 → 8 of 9, the tiles Sources OK 0 / failed 0 → 5 / 3; the reads counted | Read again, **every 3 seconds.** |
| 0:36 | 4 | `card` | Overview's status card as another window kept it open: 0 of 0 → 0 of 9 → 8 of 9 sources checked, Sources OK 0/0 → 0/9 → 5/9; "No run has finished yet." | Overview, **counting too.** |
| 0:46 | 4 | `wait` | The requests the silent site received, and the pipeline at 8 of 9 | One site silent, **three tries.** |
| 0:56 | 4 | `again` | The second window after its "Run now": the `409` body, and the run it shows | Already running, **no error.** |
| 1:07 | 4 | `done` | Runs with the finished run (5 OK, 4 failed), its notification and the "Source timed out" issue | It ends, **and says so.** |
| 1:17 | 4 | `overview` | Overview's "Last run" card, the run as the runs list serves it, and the Runs link's badge: 4 | Last run, **started by hand.** |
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
  the run took 1 min 43 s and that source ends as a real "Source timed out" issue. Without it this
  run takes about 8 seconds.
- **The terminals print what was recorded** in [`facts.js`](facts.js): the `202` and `409` bodies,
  the row lines and tiles the screen drew while the run was read again, the number of detail reads
  and their usual gap (the screen's own polling, measured from its requests), each line Overview's
  card drew in a second window kept open on it (with how long after the press), the requests the
  silent site received, and the finished run as the API serves it. While the run was at 8 of 9,
  the API itself served `sources_ok` 5 and `sources_failed` 3.
- **What the tests prove** (`StartRunTests`, `ConcurrentStartRunTests`, `RunProgressTests`,
  `runs-follow.spec.ts`, `overview-running.spec.ts`): a start while a run is in progress is `409`
  `run_in_progress` with that run's id, and no run is made; two starts at the same moment make
  exactly one run; a run read in progress counts each finished source in `sources_ok` and
  `sources_failed`; the running run's row on Runs and Overview's status card advance with each
  read of it. On this machine `dotnet test` passes 1031 tests and `npm test` 617.
- **What the film shows as it is:** the fetches of the eight answering sites finish within a few
  seconds of each other, so the screens' reads caught 0 of 9 and then 8 of 9, not the steps
  between. The "running for" time and the stage times move on the screen's 30-second clock (no
  requirement asks for more), so the first reads show "0m 00s" and a later one "0m 15s". While the
  run is in progress the Runs link already counts the 3 sources failing at the time the shell last
  read the schedule (seen in the widths scene); it reads 4 once the collection ends.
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
