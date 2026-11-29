# Journey 31 · Staff watches live cards

A dashboard's live cards follow a collection while it runs (L2-107). With the dashboard open in
one tab, staff start a collection with "Run now" on Overview in another. The "Live collection" card
(`live_feed`, L2-102 AC2) is read every 3 seconds: while a run is in progress it shows the run's id,
"storing as it collects", a "Live" mark, and each article or event the run has stored, newest
first, with its time, its kind and its source. The "Collection" card (`run_status`) is read on the
same 3-second timer and shows the run's progress, then how it ended. "Pause live updates" stops a
live card's reads and reads "Resume live updates"; Resume reads it at once. When the run ends, the
cards read only at a run's end (Next event, Upcoming events · 7 days, Failing sources) are read
again; a metric card is read again 60 seconds after its last answer.

- **Film:** [`31-staff-watches-live-cards.mp4`](31-staff-watches-live-cards.mp4), 1920×1080,
  30 fps, 2 min 17 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-107 AC1, AC3, AC4, AC5; L2-102 AC2 (`live_feed`); L2-043.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | The dashboard during the run, at 1440 px in a browser, over the aurora | A run, **watched live.** |
| 0:10 | 5 | `start` | Overview just after "Run now", the button, and "Collection started · Checking 6 sources." | Run now, **dashboard open.** |
| 0:23 | 6 | `live` | Live collection on two reads of the run, and its newest items | Stored, **then shown.** |
| 0:39 | 4 | `progress` | The collection card at 3 and 4 of 6 sources checked | The same run, **followed.** |
| 0:49 | 6 | `paused` | Live collection paused, then resumed, and the reads counted meanwhile | Paused **means quiet.** |
| 1:05 | 6 | `ended` | The collection card's end, Next event read again, and the metric a minute later | Read again **when it ends.** |
| 1:20 | 4 | `widths` | The dashboard after the run, growing from 390 through 768 and 1024 to 1440 px | On a phone, **one column.** |
| 1:30 | 4 | `proof` | The local checks, and three cards: what the tests prove | Fifty at most, **each on its timer.** |
| 1:41 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `progress`, a push from `paused` into `ended`, a zoom through `widths` into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Staff sign in through the
  app's own OpenID Connect flow. No request of the app is answered by a fixture.
- **The run is real, and started through the screen.** "Run now" is clicked on Overview in a
  second tab of the same session, while the dashboard stays open in the first; the worker runs the
  collection (`run_wpjvbkdyr7e5`, manual, `completed_with_issues`, 32 s) over six stand-in sites
  (`tools/video-record/stage/world.mjs`, invented organizations under `.example`, served on this
  machine), one of which (`stbrendans.example`) answers 404.
- **The live cards run on their real timers.** Nothing moves a clock: the recording waits for the
  card's 3-second reads and for the metric's 60-second read, as a person would. So that a run of
  six small feeds stores its items over several reads rather than in one, three of the stand-in
  sites ask for a pause between requests in their `robots.txt` (`Crawl-delay` 9, 16 and 24 s), as
  a real site may, and the product's fetcher honours it.
- **The terminals print what was recorded.** The items and their times, the run's progress, the
  reads of each card counted from the page's own requests while it was paused and after the run
  ended, and the number of items the run had stored by then (read from the stage's database) are in
  [`facts.js`](facts.js), written by `shots.ts`.
- **What the tests prove** (`LiveFeedCardDataTests`, and `dashboards-live-polling.spec.ts`,
  `dashboards-live-pause.spec.ts`, `dashboards-live-cadence.spec.ts`,
  `dashboards-live-run.spec.ts`, `dashboards-live-feed.spec.ts`): a live feed keeps its 50 newest
  items and releases the rest; a paused live card makes no request and Resume reads it once; a
  metric is read again 60 seconds after its answer, and the other types once when a run ends. On
  this machine `dotnet test` passes 1415 tests and `npm test` 824.
- Not shown: an hour of items (the 50-item bound, proved by the tests and the heap sweep), a
  hidden tab or a card scrolled out of view (L2-107 AC6), and the polite announcement of new items
  (AC7), which is spoken to assistive technology and has no picture. Every item in this run was
  stored within the same minute, so the times the card shows are all 2:05 AM or 2:06 AM.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/31-staff-watches-live-cards
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/31-staff-watches-live-cards
node tools/video-build/build.mjs docs/videos/31-staff-watches-live-cards --crf 25
```
