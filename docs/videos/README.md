# Keryx journey films

One short film per user journey of [`docs/journeys.md`](../journeys.md): what the journey is, shown
working. Every film is made the same way, from text files in its folder, and every picture in it is
the running system.

## What every film is

- **1920 × 1080, 30 fps, about two minutes**, H.264 and AAC, built frame by frame from `slides.html`.
- **The real system, for real.** Every app picture is a screenshot of the admin app's production
  build in front of the real API, worker and a PostgreSQL database, on a recording stage
  ([`tools/video-record/`](../../tools/video-record/README.md)). No fixture answers a request.
  Every status, header, count, sentence or response a film prints was read from the running system
  by the film's `shots.ts` into `facts.js`; nothing is typed from memory.
- **The world outside is a stand-in, and the film says so.** The sites Keryx collects from are
  invented organizations under `.example`, served on this machine; so are the identity provider,
  the mail service and the telemetry collector. The product reaches them through its own fetcher,
  sign-in, mail sender and exporter. Each film's README says what stood in.
- **No captions in the picture.** `captions.vtt` is written beside the film for a player.
- **Voice:** Kokoro-82M, voice `af_heart`, run locally. **Music:** *Beautiful Boom Bap*
  ([credits](assets/music/CREDITS.md)), 92.99 BPM: a bar is 2.58 s, and every cut is on its grid.
- **Keryx's look:** the design system's tokens ([`tokens.css`](../design-system/tokens/tokens.css)):
  ink neutrals, volt `#c6f135`, Geist and Geist Mono, the K mark in the corner of every scene but
  the first and the last.
- **The shape:** a hook over the aurora (4 bars); five to seven scenes of 4 to 7 bars, each with a
  kicker naming the requirement it shows, a two-part headline and pictures that land on the words;
  where the journey has a screen, the screen growing from 390 to 1440 px; "What the tests prove";
  and the close, which is Keryx's purpose from `AGENTS.md` word for word (14 bars).
- **Transitions:** hard cuts inside an act; between acts a volt wipe, a push, or a zoom through a
  picture. Words rise one by one on the beat; close-ups pop on the word that names them.

## Folder

```text
docs/videos/NN-journey-name/
  narration.json   the voice's lines, scene by scene, and the bars each scene lasts   (written)
  film.js          the scenes: markup as a pure function of time                     (written)
  slides.html      loads tokens, film.css, timing.js, facts.js, the runtime, film.js (written)
  shots.ts         drives the real app on a stage; saves shots/ and facts.js         (written)
  script.md        the narration for a reader                                        (written)
  README.md        what the film shows, run sheet, what it proves and does not       (written)
  shots/*.png      screenshots at double density                                     (recorded)
  facts.js         what the recording read from the running system                   (recorded)
  timing.js        when each scene and line starts                                   (generated)
  captions.vtt     the narration as cues                                             (generated)
  NN-journey-name.mp3 / .mp4                                                         (generated)
```

`docs/videos/assets/` holds what every film shares: `film.css`, `film-runtime.js`, `film-kit.js`
and the music. A film changes none of them.

## Build a film

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/NN-journey-name          # shots/ and facts.js, on stage NN
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/NN-journey-name   # mp3, timing.js, captions.vtt
node tools/video-build/build.mjs docs/videos/NN-journey-name --check    # the schedule, and every picture found
node tools/video-build/build.mjs docs/videos/NN-journey-name --frame 42 .cache/f42.png   # one frame, to look at
node tools/video-build/build.mjs docs/videos/NN-journey-name --crf 25   # the mp4
```

## Screenshots: `shots.ts`

A Playwright file with one test, run by `record.mjs` against a stage started for it (a new
database every time). It imports plain `@playwright/test` (never the e2e fixture, which answers
requests itself), the page objects of `frontend/e2e/page-objects/admin/`, and the helpers of
[`tools/video-record/shots.ts`](../../tools/video-record/shots.ts):

- `frame(page, 'XS' | 'M' | 'L' | 'XL')`, `shot(page, name)`, `detail(locator, name, pad)`,
  `detailAll([locators], name)`, `bringToTop(locator)`.
- `signIn(page, 'staff' | 'visitor', returnTo)`: the app's own sign-in through the stage's
  identity provider.
- `addSource(page, host)`, `collect(page)`, `runFinished(page, id)`, `issueKey(page, name, scopes)`,
  `adminGet`, `adminCall`: the admin API, called as the app calls it, for what a film needs but is
  not about. What a film is about, it does through the screen.
- `product(route, key)`: one request to `/v1`, as a consuming product sends it.
- `stage.site(host, change)`, `stage.sites()`, `stage.hits()`, `stage.host(name, addresses)`,
  `stage.mail()`, `stage.telemetry()`, `stage.clock(change)`, `stage.sql(query)`, `stage.log(name)`,
  `stage.process(name, action)`, `stage.cli(command)`: the world around Keryx.
- `fact(name, value)`: keeps a value for the film to print. Never an API key: its first twelve
  characters at most.

## Slides and motion: `film.js`

Scenes are `Film.scene(id, (S) => markup, { before, after })`, one per scene of `narration.json`,
in order; `Film.kit` has the moves (see [`assets/film-kit.js`](assets/film-kit.js), and
[`03-staff-adds-a-source/film.js`](03-staff-adds-a-source/film.js) for each in use):

- `opening(id, { kicker, words, accent, device })` and `closing(id, { kicker })`.
- `title(S, kicker, words, accent, x, y, w, size)`; fields `field--ink`, `--panel`, `--paper`,
  `--white`, `--volt`, `--blue` on the scene's root `<div class="fill field--…">`, alternating.
- `onBrowser`, `onTablet`, `onPhone` (a device around a shot), `closeup(src, style, pop(S, when))`
  (a `detail()` picture that pops), `S.grow(shots, p, …)` (one screen at four widths).
- `terminal(S, title, lines, from, style, { every })` with `prompt`, `ok`, `bad`, `warn`, `dim`,
  `key`, `volt`, and `json(value, { max, only })` for a recorded response; `flow(S, nodes, …)` for
  what no screen shows; `pill`, `fact` (a numbered card), `counter`.
- Timing: `S.beat(k)`, `S.bar(k)`, and `onBeat(S, part(id, line, fraction))`: the beat at which that
  fraction of a narration line has been spoken. Pictures land on their words.
- `wipeInto(id)`, `push(S)`, `zoomOut(S, x, y)` / `zoomIn(S)` between acts; `bug()` once.

Every position is a pure function of the scene's time: no CSS animation, no timer, no `Math.random`.
Keep words clear of the mark in the top-right corner (x > 1780, y < 130).

## Narration: `narration.json`

`voice`, `bpm`, `music` and the close's four lines are the same in every film (copy them from film
03). A scene has `id`, `bars` and `lines`; write about five spoken words a bar, and say what is on
screen. `film_audio.py` prints each line's speed: every line stays at `x1.00`, so give a scene
another bar or fewer words rather than a faster voice. Numbers the voice says are the recorded ones.

## Check before calling it done

- `record.mjs` passed; every shot is the state the film says it is (look at them).
- Every line at `x1.00`; `--check` clean; frames looked at across every scene: nothing clipped,
  overlapping, off the frame or under the corner mark; close-ups readable.
- `ffprobe` gives 1920 × 1080, h264 and aac, and the mp3's duration.
- The README's run sheet matches `--check`, and "what it proves, and what it does not" is true.

## The films

| # | Journey | Film | Length |
|---|---|---|---|
| 1 | Scaffolding | [`01-scaffolding`](01-scaffolding/README.md) | 2:24 |
| 2 | Staff signs in | [`02-staff-signs-in`](02-staff-signs-in/README.md) | 2:24 |
| 3 | Staff adds a source | [`03-staff-adds-a-source`](03-staff-adds-a-source/README.md) | 2:16 |
| 4 | Worker collects on schedule | [`04-worker-collects-on-schedule`](04-worker-collects-on-schedule/README.md) | 2:24 |
| 5 | Worker ingests idempotently | [`05-worker-ingests-idempotently`](05-worker-ingests-idempotently/README.md) | 2:24 |
| 6 | Worker scores and publishes | [`06-worker-scores-and-publishes`](06-worker-scores-and-publishes/README.md) | 2:24 |
| 7 | Staff issues an API key | [`07-staff-issues-an-api-key`](07-staff-issues-an-api-key/README.md) | 2:24 |
| 8 | Product reads articles | [`08-product-reads-articles`](08-product-reads-articles/README.md) | 2:24 |
| 9 | Product reads events and organizations | [`09-product-reads-events-and-organizations`](09-product-reads-events-and-organizations/README.md) | 2:24 |
| 10 | Product reads reference data and status | [`10-product-reads-reference-data-and-status`](10-product-reads-reference-data-and-status/README.md) | 2:03 |
| 11 | Staff reviews articles | [`11-staff-reviews-articles`](11-staff-reviews-articles/README.md) | 2:24 |
| 12 | Staff publishes or hides an article | [`12-staff-publishes-or-hides-an-article`](12-staff-publishes-or-hides-an-article/README.md) | 2:24 |
| 13 | Staff checks the Overview | [`13-staff-checks-the-overview`](13-staff-checks-the-overview/README.md) | 2:24 |
| 14 | Staff reviews run history | [`14-staff-reviews-run-history`](14-staff-reviews-run-history/README.md) | 2:24 |
| 15 | Staff starts a collection now | [`15-staff-starts-a-collection-now`](15-staff-starts-a-collection-now/README.md) | 2:24 |
| 16 | Staff retries failed sources | [`16-staff-retries-failed-sources`](16-staff-retries-failed-sources/README.md) | 2:24 |
| 17 | Staff maintains sources | [`17-staff-maintains-sources`](17-staff-maintains-sources/README.md) | 2:24 |
| 18 | Staff changes settings | [`18-staff-changes-settings`](18-staff-changes-settings/README.md) | 2:24 |
| 19 | Staff receives alerts | [`19-staff-receives-alerts`](19-staff-receives-alerts/README.md) | 2:24 |
| 20 | Staff mutes an issue | [`20-staff-mutes-an-issue`](20-staff-mutes-an-issue/README.md) | 2:24 |
| 21 | Staff monitors API usage | [`21-staff-monitors-api-usage`](21-staff-monitors-api-usage/README.md) | 2:24 |
| 22 | Staff exports articles | [`22-staff-exports-articles`](22-staff-exports-articles/README.md) | 2:24 |
| 23 | Worker applies retention | [`23-worker-applies-retention`](23-worker-applies-retention/README.md) | 2:06 |
| 24 | Staff actions are audited | [`24-staff-actions-are-audited`](24-staff-actions-are-audited/README.md) | 2:24 |
| 25 | Operator observes the system | [`25-operator-observes-the-system`](25-operator-observes-the-system/README.md) | 2:24 |
| 26 | Staff opens their dashboard | [`26-staff-opens-their-dashboard`](26-staff-opens-their-dashboard/README.md) | 2:25 |
| 27 | Staff sees events, articles and sources at a glance | [`27-staff-sees-events-articles-and-sources-at-a-glance`](27-staff-sees-events-articles-and-sources-at-a-glance/README.md) | 2:06 |
| 28 | Staff adds, configures and removes cards | [`28-staff-adds-configures-and-removes-cards`](28-staff-adds-configures-and-removes-cards/README.md) | 2:25 |
| 29 | Staff resizes and reorders cards | [`29-staff-resizes-and-reorders-cards`](29-staff-resizes-and-reorders-cards/README.md) | 2:22 |
| 30 | Staff keeps named dashboards | [`30-staff-keeps-named-dashboards`](30-staff-keeps-named-dashboards/README.md) | 2:25 |
| 31 | Staff watches live cards | [`31-staff-watches-live-cards`](31-staff-watches-live-cards/README.md) | 2:17 |
