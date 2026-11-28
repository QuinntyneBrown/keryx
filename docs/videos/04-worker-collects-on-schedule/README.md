# Journey 4 · Worker collects on schedule

The collection worker starts a run by itself at each slot of the schedule (L2-005): every 1, 3, 6,
12 or 24 hours counted from midnight in Toronto, the interval chosen under "Run every" in Settings
(6 hours by default). The worker sleeps until the next slot or a minute, whichever comes first, and
a worker started between slots counts the slot already past as handled, so it waits for the next.
Each run passes its items through six stages in order (L2-007): Fetch sources, Parse & extract,
Classify relevance, Deduplicate, Store and Publish to API, each with its status, duration and
counts on the Runs screen. One source failing stops no other (L2-008). Every site is asked for its
`robots.txt` before its feed, with a `User-Agent` naming Keryx, its version and a contact URL
(L2-021); requests to one host are made one at a time, and a failing feed is retried with back-off
(L2-022). A host that resolves to a private address is refused when added and never requested
(L2-024).

- **Film:** [`04-worker-collects-on-schedule.mp4`](04-worker-collects-on-schedule.mp4), 1920×1080,
  30 fps, 2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-005 AC1, AC2; L2-007 AC2, AC4; L2-008 AC1; L2-019 AC1; L2-021 AC1,
  AC3; L2-022 AC1, AC2; L2-024 AC1; L2-087 (the run finished in 5.0 s).

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | The finished scheduled run on Runs, in a browser, over the aurora | On schedule, **by itself.** |
| 0:10 | 5 | `slots` | Settings' "Run every" choices, the schedule as the API serves it, the Runs header before | On a grid, **from Toronto midnight.** |
| 0:23 | 5 | `clock` | The stage's clock moved to 11:59:30 AM, and Runs saying "in under a minute" | Thirty seconds **before noon.** |
| 0:36 | 5 | `started` | Runs with the 12:00 PM run, its row, its trigger, start, duration and outcome | At noon, **it starts.** |
| 0:49 | 7 | `pipeline` | The six stages with the run's counts (18 stored, 13 published), the Pipeline and the run card | Six stages, **in order.** |
| 1:07 | 6 | `polite` | Every request each site received during the run, with the gaps between them as recorded, and the User-Agent | Robots first, **one at a time.** |
| 1:22 | 6 | `trouble` | The run's issues, and what the three troubled sites and `intranet.example` received | Three fail, **the run goes on.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | One run a slot, **robots obeyed.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `started`, a push into `polite`, a zoom from `trouble` into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Nobody pressed "Run now": the
  run was started by the worker's own schedule, with trigger `schedule`, at 12:00:00 PM Toronto
  time, the slot the Runs header had named.
- **The stage's clock was moved forward, and nothing else.** The recording began at about 9:51 AM.
  To reach the noon slot without waiting two hours, the stage's clock, which the API, the worker
  and the stand-in sites share, was moved forward by 2 h 7 m to 11:59:30 AM, and the worker was
  restarted so its sleep was computed on the new time (its lease still named the 6:00 AM slot as
  the last one handled, so the noon slot was due). After half a second, the time the stage's hook
  takes to read a new clock, the admin app was opened in a new window
  whose clock agrees with the stage's. The schedule, the run, its stages and every request are
  the product's own.
- **The sites are stand-ins.** The nine sources are invented organizations under `.example`,
  served on this machine by the stage (`tools/video-record/stage/world.mjs`); three are in trouble
  on purpose (`stbrendans.example` answers 404, `harvesthoops.example` 503, `lakeshorewellness.example`
  blocks Keryx in its `robots.txt`). The API's `POST /admin/v1/sources` refused
  `https://intranet.example/feed` with `400` and code `unsafe_address` (film 03 shows the same
  refusal in the dialog), and the stage recorded no request for that host. The sources were added
  through the admin API off camera; the film is about the run.
- **The terminals print what was recorded** in [`facts.js`](facts.js): the schedule the API served,
  the clock change, the run as `GET /admin/v1/runs/{id}` served it, and every request the stand-in
  sites received during the run, with the gap between successive requests to one host computed
  from their recorded times.
- **What the tests prove** (`ScheduleCollectionTests`, `RunCollectionTests`,
  `RespectfulFetchTests`): with six hours and a fake clock at 05:59:59, one second later exactly
  one run starts, with trigger `schedule`, and a worker started between slots waits for the next;
  with two of four sources failing, the others' items are classified, `fetch` is
  `done_with_warnings` and the run is `completed_with_issues`; a path `robots.txt` disallows is
  `blocked_by_robots` and never requested. On this machine `dotnet test` passes 1031 tests and
  `npm test` 617.
- **Requests to one host are a second apart (L2-022 AC1).** L2-022 AC1 reads: "at most 1 request
  is in flight to that host at a time and successive requests are at least 1 second apart". The
  fetcher now spaces `robots.txt` like any other request (`d6e4aa4`) and counts the second from
  the end of the last exchange with the host (`45f72cd`). The stand-in sites received each feed
  1.016 to 1.017 s after its `robots.txt` (Harvest Hoops' first feed request 1.008 s after it), and
  Harvest Hoops' retries 1.003 s and 2.001 s apart: no gap under a second. The film prints the
  gaps as recorded.
- **The Runs link carries a badge** with the number of failing sources: none before the run, 3
  after it (the closing pictures of the Runs screen).
- **Not shown:** the Runs screen following the run while it was in progress (the run finished in
  about five seconds, before the screen showed it), a skipped start while a run is still going
  (L2-005 AC5), a clock change day (AC4), the 30-second time-out, `Crawl-delay`, and the limit of
  eight hosts at once; these are proved by the tests, not filmed. Harvest Hoops' 503 is reported on
  screen as "Source blocked Keryx · The site refused the request", which is the product's wording.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/04-worker-collects-on-schedule
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/04-worker-collects-on-schedule
node tools/video-build/build.mjs docs/videos/04-worker-collects-on-schedule --crf 25
```
