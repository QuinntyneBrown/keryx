# Journey 23 · Worker applies retention

Staff set how long Keryx keeps what it collects on Settings, under Storage: "Keep articles for",
1 to 120 months, 24 by default (L2-070). Every night at 03:00 Toronto time the worker's retention
loop, with no one asking and no button to press, deletes what is older than that (L2-079): articles
whose collected time is before the cutoff, with their provenance; events linked to them; runs that
started before it, with their stages and issues; organizations nothing refers to any more; audit
entries before the cutoff; and API usage older than 30 days. It records its run with worker
`retention`, trigger `schedule` and the number deleted, as a number. The period is read at the
start of every run, so a shortened one applies the next night.

- **Film:** [`23-worker-applies-retention.mp4`](23-worker-applies-retention.mp4), 1920×1080, 30 fps,
  2 min 6 s, H.264 at CRF 25 and AAC. No captions in the picture; [`captions.vtt`](captions.vtt)
  is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-079 AC1, AC2, AC3, AC4, AC5; L2-070; L2-005; L2-048 AC1.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | Settings with "Keep articles for" saved at 1 month, in a browser, over the aurora | Kept for a while, **then let go.** |
| 0:10 | 5 | `collected` | Articles after the first collection, its tabs (All 9), and the run's line | Nine articles, **one run on record.** |
| 0:23 | 5 | `period` | Storage at 24 months, then at 1 month with "Saved at 8:42 AM" | One month, **set on Settings.** |
| 0:36 | 6 | `later` | The stage's clock, before and after; the scheduled collection; Articles with All 13 | A month on, **new stories in.** |
| 0:52 | 6 | `night` | The retention run as `GET /admin/v1/runs/{id}` serves it, and the rows before and after | At three, **retention runs.** |
| 1:07 | 5 | `after` | Articles with the four new ones; Runs with the new collection only; the old run's 404 | November’s gone, **January’s kept.** |
| 1:20 | 4 | `proof` | The local checks, and three cards: what the tests prove | Past the cutoff, **deleted and counted.** |
| 1:30 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a push into `later`, a wipe into `night`, a zoom through `after` into `proof`. There is
no `widths` scene: retention has no screen of its own.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Staff sign in through the
  app's own OpenID Connect flow. No request of the app is answered by a fixture. "Keep articles
  for" is changed and saved through the Settings screen.
- **The stage's clock was moved forward; nothing else was faked.** To reach a month later without
  waiting one, the stage's clock (shared by the API, the worker and the stand-in sites) was moved
  from 28 November 2026, 08:42 to 7 January 2027, 02:56 Toronto time, and the worker was
  restarted so that its sleep was computed on the new time. The worker's own schedule then
  collected, and its own retention loop ran at 03:00:00 Toronto time; nobody started either.
- **The sites are stand-ins.** `redeemedrun.example`, `covenantcycling.example` and
  `shepherdstable.example` are invented and served on this machine
  (`tools/video-record/stage/world.mjs`). A month on, `shots.ts` replaced their items with four
  new ones through the stage's control, as feeds roll over.
- **The terminals print what was recorded.** The clock, the scheduled run, the retention run as
  `GET /admin/v1/runs/{id}` served it, and the row counts of the stage's database before and after
  are in [`facts.js`](facts.js). The recording checked that the run's `deleted` (18) is the sum of
  what went from the counted tables: 9 articles, 3 events, 1 run and 5 audit entries (the 9
  provenance rows went with their articles and are not counted). The three organizations were
  kept because a source still names each.
- **The Runs screen shows collection runs only** (L2.md, decision 3): the retention run itself is
  read through the admin API, as its design says (`docs/detailed-designs/catalogue/apply-retention`).
  The screen shows its effect: November's collection run is gone, and asking for it by id answers
  404.
- **What the tests prove** (`RetentionTests`, `RetentionWorkerTests`): an article collected a tick
  before the cutoff is deleted and one at the cutoff is kept, and the run is recorded with worker
  `retention` and `deleted` as a number; an event goes with its expired article and an
  organization is kept while an article, an event or a source refers to it; at 03:00 Toronto the
  worker runs retention on its own and the next run waits a day. On this machine `dotnet test`
  passes 1007 tests and `npm test` 616.
- Not shown, because the tests prove them: batches of at most 1,000 and a failed batch keeping
  the ones saved, usage hours after 30 days, and the 1 to 120 range of the field.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/23-worker-applies-retention   # about 4.5 minutes: it waits for 03:00 on the stage's clock
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/23-worker-applies-retention
node tools/video-build/build.mjs docs/videos/23-worker-applies-retention --crf 25
```
