# Journey 13 · Staff checks the Overview

Overview is the admin app's first screen (`/`). Its status card says how the last run went, in
words and an icon, with the run's time, duration and id, and three stats: New articles, Sources OK
and Next run with a countdown (L2-043). Below it, "New articles per run · last 14 runs" draws one
bar per collection run, oldest first, each labelled with its time and count (L2-044). "Latest
articles" lists the seven newest articles of any status and marks the held ones "Review"; "Needs
attention" counts the open issues and shows at most five, errors before warnings, and reads
"Nothing needs attention" when every source answered (L2-045). With no source and no run, the
screen should show "Nothing has been collected yet" (L2-046 AC2).

- **Film:** [`13-staff-checks-the-overview.mp4`](13-staff-checks-the-overview.mp4), 1920×1080,
  30 fps, 2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-043 AC1, AC2, AC5, AC7; L2-044 AC1, AC2, AC3; L2-045 AC1, AC2, AC4,
  AC7; L2-046 AC2 (as it really behaves: see below).

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | Overview after the last run, at 1440 px in a browser, over the aurora | The day’s runs, **at a glance.** |
| 0:10 | 5 | `fresh` | Overview on a fresh stage, and what the admin API served for it | Before the first run, **empty lists.** |
| 0:23 | 5 | `clear` | Overview after five clean runs: its stats and "Nothing needs attention" | Every source answered, **all clear.** |
| 0:36 | 5 | `card` | The status card after the run with problems, and its stats beside the API's run | Completed with 3 failing sources, **said in words.** |
| 0:49 | 6 | `chart` | The run chart, and each bar's label as a screen reader hears it | One bar a run, **oldest first.** |
| 1:04 | 4 | `latest` | Latest articles, and each one's status as the API serves it | Seven newest, **Review marked.** |
| 1:14 | 5 | `attention` | Needs attention, and the open issues as the API serves them | Errors first, **then warnings.** |
| 1:27 | 4 | `widths` | Overview growing from 390 through 768 and 1024 to 1440 px | Stats in a row, **lists stacked.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | The run’s numbers, **errors first.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `clear`, a push into `card`, a zoom through `widths` into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Staff sign in through the
  app's own OpenID Connect flow. No request of the app is answered by a fixture.
- **The day's history is real runs.** Off camera, five healthy sources are added and collected
  (14 new articles), and between four further runs the stand-in sites publish new stories, as real
  sites do (2, 5, 1 and 3 new). Then Faith & Fitness Weekly and the three sites in trouble
  (`stbrendans.example` 404, `harvesthoops.example` 503, `lakeshorewellness.example` robots) join
  for a sixth run: completed with issues, 6 new, 6 of 9 sources OK. Each run was started as "Run
  now" starts one, through the admin API; "Run now" itself is journey 15.
- **The sites are stand-ins.** Every organization is invented and served on this machine by the
  stage (`tools/video-record/stage/world.mjs`); the new stories are written in `shots.ts` the same
  way. The API reaches them through its own fetcher; nothing leaves the machine.
- **The screen's numbers are the runs' own.** `shots.ts` reads what each part of Overview shows and
  what the admin API serves for it (`overview/status`, `runs`, `articles`, `issues`), keeps both in
  [`facts.js`](facts.js), and stops the recording if the stats, the bars, the latest titles and
  their Review marks, or the open count differ.
- **What the tests prove** (`OverviewStatusTests`, `ListRunsTests`, `OpenIssuesTests`, and the
  `overview-*.spec.ts` specs): a run that completed with 2 failing sources is served as the last
  run with its added, sources OK and total; of 16 collection runs and a retention run, the newest
  14 collection runs come, newest first; open issues come errors first, then the longest streak,
  with muted and closed issues left out. On this machine `dotnet test` passes 1007 tests and
  `npm test` 616.
- **The empty state is not shown, because the product does not show it on a fresh install.** The
  seed adds one `news_query` source ("Toronto church fitness"), so `has_sources` is `true` before
  any run, and the designed "Nothing has been collected yet" never appears. The fresh screen shows
  "View all 0", an empty list, no status card and no next run, and "Every source responded in the
  last run." although there has been no run. The film shows that screen as it is.
- Not shown: the run in progress, a failed run and the loading and error states (L2-043 AC3, AC4,
  AC6; L2-045 AC5; L2-046 AC1, AC3), more than five open issues (L2-045 AC6), and the countdown
  moving on (it is worked out again every 30 seconds; the film does not wait for it). Each is
  proved by the specs above, not filmed. Harvest Hoops' 503 is filed as "Source blocked Keryx"
  (kind `source_blocked`, detail "The site refused the request"), which is what the film shows.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/13-staff-checks-the-overview
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/13-staff-checks-the-overview
node tools/video-build/build.mjs docs/videos/13-staff-checks-the-overview --crf 25
```
