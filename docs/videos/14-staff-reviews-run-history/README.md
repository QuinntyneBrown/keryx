# Journey 14 · Staff reviews run history

Staff open Runs to see what each collection run did (L2-056, L2-057). The history lists the runs
newest first, each with its outcome as an icon and a word, its start, "N new", its duration,
"· manual" when staff started it and "N failed" when sources failed; "With problems" keeps only the
runs that had one, and the choice is kept in the address. The newest run is shown beside the list:
its outcome badge, its id, trigger and duration, four tiles (New articles, Duplicates skipped,
Sources OK, Sources failed), the six pipeline stages in order with their status, time and summary,
and "Issues in this run", each with its severity, subject, detail and actions. Choosing a run names
it in the address (`/runs?run=<id>`), and opening that address shows that run. The admin runs
endpoint serves the same run as numbers (L2-019); its issues carry a kind of the fixed list (L2-020).
While sources are failing, the Runs link in the navigation carries a badge, "3", read with the link
as "3 failing sources" (L2-042 AC3).

- **Film:** [`14-staff-reviews-run-history.mp4`](14-staff-reviews-run-history.mp4), 1920×1080,
  30 fps, 2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-056 AC1, AC2, AC4, AC5, AC7; L2-057 AC1, AC2, AC4; L2-019 AC1, AC5;
  L2-020 (issue kinds); L2-042 AC3.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | Runs at 1440 px in a browser, over the aurora | Every run, **on the record.** |
| 0:10 | 5 | `list` | The history, the newest run's line piece by piece, and the Runs link's badge | Newest first, **one line a run.** |
| 0:23 | 5 | `detail` | The newest run's card: badge, id, trigger, duration and four tiles | The newest run, **opened beside it.** |
| 0:36 | 5 | `pipeline` | The six stages, with their status words, and publish's "0 new articles" | Six stages, **in order.** |
| 0:49 | 6 | `issues` | Issues in this run, and each issue's kind | What went wrong, **source by source.** |
| 1:04 | 5 | `address` | With problems, the failed run chosen, and its address opened anew; what the address bar said | A run has **an address.** |
| 1:17 | 4 | `api` | The failed run as the admin runs endpoint serves it, beside its pipeline | The same run, **as numbers.** |
| 1:28 | 4 | `widths` | Runs with the newest run named, growing from 390 through 768 and 1024 to 1440 px | On a phone, **the run alone.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | Every run, **read the same.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `pipeline`, a push into `address`, a zoom through `widths` into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Staff sign in through the
  app's own OpenID Connect flow. No request of the app is answered by a fixture.
- **The history is real work, made off camera.** Before the screen is filmed, `shots.ts` adds the
  six healthy stand-in sites as sources through the admin API and starts a run (the worker
  executes it: `succeeded`, 18 new); then `redeemedrun.example` publishes one more item and a
  second run collects it (`succeeded`, 1 new); a third run is cut short: once the endpoint reports
  it running with sources checked, the stage stops the worker process and starts it again, and the
  worker, before any new run, records it `failed` with reason `interrupted`; then the three sites in
  trouble are added and a fourth run reports `completed_with_issues` with 3 sources failed. All four
  were started as "Run now" starts a run, so each reads "manual"; no scheduled slot came due while
  the film was recorded.
- **A run cut short, as it now reads.** L2-019 AC5 now says: "before any new run begins, that run is
  recorded as `failed` with reason `interrupted` and every stage it had not finished is `not_run`".
  The film shows it on the screen (a Failed badge over six stages reading "Not run", "—" and
  "Skipped", publish "Skipped — API still serving previous run"; its tiles 0, 0, 0, 0) and through
  the endpoint (`failure_reason: "interrupted"`, every stage `not_run`). The pipeline records its
  stages when they all end, so a run stopped while fetching has no finished stage to keep.
- **The badge.** Every staff screen after the fourth run carries "3" on the Runs link; the
  recording read its accessible text as "Runs , 3 failing sources". Before any run there is none.
- **Publish counts only what a run newly serves.** The newest run, over feeds already collected,
  reads "0 new articles available at /v1/articles", as its New articles tile reads 0.
- **The sites are stand-ins.** Every organization is invented and served on this machine by the
  stage (`tools/video-record/stage/world.mjs`): `stbrendans.example` answers 404,
  `harvesthoops.example` 503 and `lakeshorewellness.example` has a `robots.txt` that blocks Keryx.
  The API reaches them through its own fetcher; nothing leaves the machine.
- **The terminals and pills print what was recorded.** The history's lines, the tiles, the stages,
  the issues, the addresses and the endpoint's response are in [`facts.js`](facts.js), written by
  `shots.ts` from the page and from `GET /admin/v1/runs/{id}`.
- **What the tests prove** (`ListRunsTests`, `GetRunTests`, `runs-detail.spec.ts`): the newest 14
  collection runs come newest first, and `problems=true` keeps only failed and
  completed-with-issues runs; a run read by its id has every count as a number and the six stages
  in order; choosing a run marks it current and names it in the URL, and a URL that names a run
  opens it; a run a stop cut short is `failed`, `interrupted`, with every unfinished stage `not_run`
  (`RunRecordingTests`). On this branch `dotnet test` passes 1031 tests and `npm test` 617.
- **Only collection runs.** The stage has no retention or alert digest run, so the film shows
  none; the list asks for `worker=collection` by default. A run in progress (L2-058: its tiles and
  list row advancing as sources finish) is journey 15's film, not this one; a streak chip (an error on several runs in a row) and the
  loading, empty and error states (L2-061) are proved by their tests, not filmed. Mute, Edit source
  and Retry failed sources appear on screen but are other journeys (20, 17, 16).
- **What the run cut short shows besides.** It lists one issue, "Items held for review · Faith &
  Fitness Weekly", although its Classify relevance stage reads "Not run": the pipeline classifies
  each source's items as it fetches them and records the stages only at the end (see the report).
- A 503 is reported with the kind `source_blocked` ("Source blocked Keryx", "The site refused the
  request"), as the fixed list of L2-020 has no kind for a server error.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/14-staff-reviews-run-history
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/14-staff-reviews-run-history
node tools/video-build/build.mjs docs/videos/14-staff-reviews-run-history --crf 25
```
