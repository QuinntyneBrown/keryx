# Journey 13 · Staff checks the Overview

Overview is the admin app's first screen (`/`). Its status card says how the last run went, in
words and an icon, with the run's time, duration and id, and three stats: New articles, Sources OK
and Next run with a countdown (L2-043); while a run is in progress it follows that run, its "N of M
sources checked" advancing with each read of the run, without a reload (L2-043 AC3). Below it, "New articles per run · last 14 runs" draws one
bar per collection run, oldest first, each labelled with its time and count (L2-044). "Latest
articles" lists the seven newest articles of any status and marks the held ones "Review"; "Needs
attention" counts the open issues and shows at most five, errors before warnings, and reads
"Nothing needs attention" when every source answered, with "No run has finished yet." while the
first run is still in progress (L2-045 AC4). Until a run exists the whole screen is the empty state
(L2-046 AC2, as it now reads: "Given no run exists…"): "Nothing has been collected yet", ending "The
first run starts on schedule, or press Run now to start it." when a source exists. The Runs link
carries a badge counting the failing sources (L2-042 AC3).

- **Film:** [`13-staff-checks-the-overview.mp4`](13-staff-checks-the-overview.mp4), 1920×1080,
  30 fps, 2 min 25 s (11 scenes, 56 bars), H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-042 AC3; L2-043 AC1, AC2, AC3, AC5, AC7; L2-044 AC1, AC2, AC3;
  L2-045 AC1, AC2, AC4, AC7; L2-046 AC2.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | Overview after the last run, at 1440 px in a browser, over the aurora | The day’s runs, **at a glance.** |
| 0:10 | 4 | `fresh` | Overview on a fresh stage: the empty state, and what the admin API served for it | Before the first run, **nothing collected yet.** |
| 0:21 | 5 | `running` | The first run in progress: the card at 1 and then 4 of 5 sources checked, and "No run has finished yet." | The first run, **followed as it runs.** |
| 0:34 | 4 | `clear` | Overview after five clean runs: its stats and "Nothing needs attention" | Every source answered, **all clear.** |
| 0:44 | 5 | `card` | The status card after the run with problems, and its stats beside the API's run | Completed with 3 failing sources, **said in words.** |
| 0:57 | 4 | `chart` | The run chart, and each bar's label as a screen reader hears it | One bar a run, **oldest first.** |
| 1:07 | 4 | `latest` | Latest articles, and each one's status as the API serves it | Seven newest, **Review marked.** |
| 1:17 | 4 | `attention` | Needs attention, the open issues as the API serves them, and the Runs link's badge | Errors first, **then warnings.** |
| 1:28 | 4 | `widths` | Overview growing from 390 through 768 and 1024 to 1440 px | Stats in a row, **lists stacked.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | The run followed, **errors first.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `clear`, a push into `card`, a zoom through `widths` into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Staff sign in through the
  app's own OpenID Connect flow. No request of the app is answered by a fixture.
- **The first run is followed on screen.** Off camera, five healthy sources are added and a run is
  started as "Run now" starts one, through the admin API. The stand-in sites answer at their own
  pace: three ask for a Crawl-delay (4, 8 and 12 s) in robots.txt, and Redeemed Run Club's feed
  does not answer at first (stage mode `slow`) and answers again before the fetcher's second
  attempt, made after the first times out at 30 s. Overview, opened once, reads "Current run", "Collecting news now…", with
  "Collecting…" in place of Run now; with no reload (the recording marks the document and checks
  it was kept) its meta goes from "Started 9:38 AM · 1 of 5 sources checked" to "4 of 5", Sources
  OK from 1/5 to 4/5 and the progress bar's value from 1 to 4 of 5, while Needs attention reads
  "Nothing needs attention" and "No run has finished yet." The run then succeeds with 14 new
  articles.
- **The day's history is real runs.** After that first run (14 new articles), and between four further runs the stand-in sites publish new stories, as real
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
- **What the tests prove** (`OverviewStatusTests`, `OpenIssuesTests` and
  `overview-running.spec.ts`): with only the first run in progress, the status says a run exists
  and serves no last run; the card goes from "38 of 64 sources checked" to "52 of 64" as the run is
  read, with the status read once; open issues come errors first, then the longest streak, with
  muted and closed issues left out. On this machine `dotnet test` passes 1031 tests and `npm test`
  617.
- **The fresh screen is the empty state.** The seed adds one `news_query` source ("Toronto church
  fitness"), so the API serves `has_sources: true`, `has_runs: false` and no last run, and Overview
  shows "Nothing has been collected yet" with "Add a source" and "Review the schedule", its text
  ending "The first run starts on schedule, or press Run now to start it." No status card, list or
  issue is shown.
- **The Runs badge.** After the run with problems the Runs link carries the badge "3", read with
  the link as "Runs, 3 failing sources" (L2-042 AC3); it is in every shot taken after that run.
- Not shown: a failed run, the end-of-run notification and the loading and error states (L2-043
  AC4, AC6; L2-045 AC5; L2-046 AC1, AC3), more than five open issues (L2-045 AC6), and the countdown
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
