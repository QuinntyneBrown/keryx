# Journey 16 · Staff retries failed sources

When a collection run finishes with failed sources, its detail on Runs offers "Retry failed
sources" (L2-059). One press sends `POST /admin/v1/runs/{id}/retry` (L2-008 AC3): the API answers
`202` with the same run's id, and the worker fetches only that run's failed sources again, merging
what they find into the same run. No new run is made. The screen says "Retrying 3 failed sources"
and, when the run ends, "2 of 3 sources recovered", naming the two that responded and the one still
blocked, with "Edit source". The recovered sources' issues close; the one still failing stays open, and the
failing-sources badge on the Runs link (L2-042 AC3), read again when the collection ends, drops from
3 to 1.
A run with no failed source offers no retry, and the API answers such a request `409`
`nothing_to_retry`.

- **Film:** [`16-staff-retries-failed-sources.mp4`](16-staff-retries-failed-sources.mp4), 1920×1080,
  30 fps, 2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-008 AC1, AC2, AC3, AC4; L2-021 AC1, AC2; L2-042 AC3; L2-059 AC1, AC2, AC4.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | The failed run's detail, at 1440 px in a browser, over the aurora | Fetch again **only what failed.** |
| 0:10 | 6 | `failed` | The run's card (Sources failed 3), its issues, and what the three sites answered | Six answered, **three did not.** |
| 0:26 | 5 | `press` | "Retry failed sources", the request and its `202`, the run running and the info notification | Two came back: **one press.** |
| 0:39 | 6 | `asked` | Every request the sites received during the retry, and the fetch stage before and after | Only what failed **was asked.** |
| 0:54 | 5 | `recovered` | The run after the retry, the warning notification, the updated tiles and the Runs badge going from 3 to 1 | Two of three, **recovered.** |
| 1:07 | 4 | `same` | The run as the API serves it, before and after, and its issues now | Same run, **issues closed.** |
| 1:17 | 4 | `nothing` | A run that succeeded, with no retry, its "0 new articles" publish stage, and the API's `409` | Nothing failed, **nothing to retry.** |
| 1:28 | 4 | `widths` | The run's detail growing from 390 through 768 and 1024 to 1440 px | Alone on a phone, **beside the list from 1024.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | Only what failed, **into the same run.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `asked`, a push into `nothing`, a zoom through `widths` into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Staff sign in through the
  app's own OpenID Connect flow. No request of the app is answered by a fixture.
- **Set up off camera, through the admin API:** the nine sources and the first collection (the
  stage's `addSource` and `collect`). The retry itself is pressed on the Runs screen; its request
  and response are read from the page's own network traffic.
- **The sites are stand-ins**, invented and served on this machine
  (`tools/video-record/stage/world.mjs`). St. Brendan's starts answering `404`, Harvest Hoops `503`
  and Lakeshore Wellness with a `robots.txt` that disallows Keryx. Before the retry the film's
  script turns St. Brendan's and Harvest Hoops back to normal, as real sites recover; Lakeshore
  still blocks.
- **Only the failed sources are fetched.** The stage logged every request after the press: one feed
  request each to St. Brendan's and Harvest Hoops (both `200`), none to the six healthy sources,
  and none to Lakeshore. Lakeshore gets no request because the worker keeps a site's `robots.txt`
  for 24 hours (L2-021 AC2): the copy read in the first pass still disallows its feed, so it fails
  again as blocked without being asked. Harvest Hoops' `503` was tried three times in the first
  pass (L2-008 AC2, L2-022 AC2); each site's feed request now follows its `robots.txt` request by at
  least a second, like any other request to the host (L2-022 AC1).
- **The same run.** The retry answers with the original run's id; the collection run count is 1
  before and after; the run keeps its `manual` trigger and its end, and its counts grow from
  18 added, 6 OK, 3 failed to 20 added, 8 OK, 1 failed, still `completed_with_issues` (L2-008 AC4).
  While the retry runs, the run reads "Running" and its tiles keep their starting counts (18, 1, 6,
  3) until the retry merges: a normal run's Sources OK and Sources failed advance as each source
  finishes, a retry's deliberately do not. Its publish stage reads "13 new articles available at
  /v1/articles" before the retry and "15" after: it counts only the articles the run newly serves
  there (L2-057 AC2), not held or hidden ones.
- **The Runs badge.** Every staff screen's Runs link carries the number of failing sources
  (L2-042 AC3: "the Runs link carries a badge “2” whose meaning is read with the link as “2 failing
  sources”"). It
  reads 3 after the first run and through the retry, and 1 ("1 failing source") once the retry
  ends, because the app reads the count again when a collection ends.
  The open issues after it are Lakeshore's and the unrelated "Items held for review". Lakeshore's
  `consecutive_runs` stays 1: it is still one run, and `RunRetryTests` asserts that a retry grows
  no streak.
- **Nothing to retry.** To get a run with no failed source, the film removes the Lakeshore source
  off camera (`DELETE /admin/v1/sources/{id}`, `204`) and collects again: 8 of 8 OK, `succeeded`.
  Its detail shows no "Retry failed sources" (L2-059 AC4), its publish stage reads "0 new articles
  available at /v1/articles" (it added none), and the Runs link has no badge. The screen never sends a retry for such
  a run, so the `409` `nothing_to_retry` is shown from a request made directly to the admin API,
  with the app's session; no site received a request for it.
- **What the tests prove** (`RetryFailedSourcesTests`, `RunRetryTests`, `runs-retry.spec.ts`,
  `runs-retry-outcome.spec.ts`): a retry answers `202` with the same run, running over its failed
  sources, and makes no run; only the failed sources are fetched; with one of two recovered the run
  has 1 failed, the recovered issue is closed and the outcome stays `completed_with_issues`; a run
  with no failed source answers `409` `nothing_to_retry` and is unchanged; the button is offered
  for a run with failed sources and not for one that succeeded. On this machine `dotnet test`
  passes 1031 tests and `npm test` 617.
- Not shown: a retry of a run that failed at a stage, which starts a new manual run (L2-008 AC5);
  a retry while another run is in progress (`409` `run_in_progress`, L2-059 AC5); and a retry in
  which none recovers (L2-059 AC3). The tests above prove them.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/16-staff-retries-failed-sources
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/16-staff-retries-failed-sources
node tools/video-build/build.mjs docs/videos/16-staff-retries-failed-sources --crf 25
```
