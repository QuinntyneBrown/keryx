# Journey 17 · Staff maintains sources

Sources lists every source with its health in words, region, articles in the last 30 days and
last fetch, failing first (L2-062, L2-004): after one collection over the nine stand-in sites the
header reads "10 sources across the GTA · 3 failing · 1 need a look", the failing rows read
"Refused", "Blocked by robots.txt" and "404 Not Found", Faith & Fitness Weekly "2 held for
review", and the footer "Showing 1–10 of 10 sources, failing first.". The kind chips narrow the
list and keep the kind in the URL (`?kind=rss`: 9; `?kind=news_query`: 1; `?kind=eventbrite`: "No
Eventbrite sources"). Each row's menu holds "Edit source", "Test fetch now", "Open <host>" and
"Remove source" (L2-063): a test reports by notification and leaves the health as it was. "Edit
source" opens with the last failed fetch, tests the address again on save and the row shows the
saved name (L2-065, L2-003). When St. Brendan's site answers again, a test finds one item and the
next run makes it Healthy (L2-004 AC4). "Remove source" names what stays, starts on Cancel, and
its notification's "Undo" adds the same source back (L2-065 AC3, AC4; L2-003 AC3).

- **Film:** [`17-staff-maintains-sources.mp4`](17-staff-maintains-sources.mp4), 1920×1080, 30 fps,
  2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture; [`captions.vtt`](captions.vtt)
  is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-003 AC1, AC3; L2-004 AC1–AC5; L2-062 AC1–AC5, AC7; L2-063 AC1, AC3;
  L2-065 AC1–AC4.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | Sources after a collection, at 1440 px in a browser, over the aurora | Health, edit, **remove, undo.** |
| 0:10 | 6 | `list` | The list, its failing and needs-a-look rows, the header and the footer | Failing first, **in words.** |
| 0:26 | 4 | `kinds` | The RSS chip pressed, each chip's address and range, and the Eventbrite no-results state | One kind **at a time.** |
| 0:36 | 6 | `test` | A row's menu, Test fetch now on a healthy and a failing source, what the sites received | Test it now, **health waits.** |
| 0:52 | 4 | `edit` | "Edit source" with the last failed fetch, "Source saved", the renamed row | Edit it, **tested on save.** |
| 1:02 | 4 | `back` | The site answers again: the test, the health after it, the row after the next run | Back online, **then healthy.** |
| 1:12 | 6 | `remove` | The remove dialog, "Source removed" with Undo, the `Sources` row before and after Undo | Removed, **articles kept.** |
| 1:28 | 4 | `widths` | Sources growing from 390 through 768 and 1024 to 1440 px | Stacked on a phone, **a table wide.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | Failing first, **nothing lost.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `test`, a push into `remove`, a zoom through `widths` into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Staff sign in through the
  app's own OpenID Connect flow. No request of the app is answered by a fixture.
- **Set up off camera:** the nine stand-in sites are added through the admin API (`addSource`)
  and collected once (`collect`); the seeded news query "Toronto church fitness" is the tenth
  source, never fetched ("Not yet"). Between "Test fetch now" on the site that came back and the
  list showing it Healthy, a second run is started the same way, off camera.
- **Through the screen:** the chips, the row menus, both tests, the edit, the removal and Undo.
- **The sites are stand-ins.** Every organization is invented and served on this machine by the
  stage (`tools/video-record/stage/world.mjs`); St. Brendan's is switched from 404 to answering
  with `stage.site('stbrendans.example', { mode: 'ok' })`, as a real site comes back.
- **The terminals print what was recorded** in [`facts.js`](facts.js): the chips' addresses and
  ranges, the requests the sites received for the two tests, the health after a test, and the
  `Sources` row of the removed source read from the database (`RemovedAt` set while removed, null
  after Undo; listed 9, then 10) with the article provenance still linked to it (4 both times).
- **What the tests prove** (`ListSourcesTests`, `RemoveSourceTests`, `EditSourceTests`,
  `sources-menu.spec.ts`, `remove-source.spec.ts`): failing first, then needs a look, then
  healthy, each group by organization; a removed source is neither listed nor fetched and its
  article is served unchanged; Undo returns `200` with the same source, which the next run
  fetches. On this machine `dotnet test` passes 1007 tests and `npm test` 616.
- **Not shown:** a removal that fails, an edit that collides with another source (`409
  source_exists`), and the skeleton and error states of L2-066: none happens on a working stage,
  and they are proved by the tests above. The row menu's keyboard behaviour (L2-063 AC2) and
  "Open <host>" in a new tab are named but not filmed. Health a test does not change waits for a
  run, as the notification says. At 390 px the app's top navigation runs past the right edge of
  the shot (its later items are off screen); the film does not measure whether the page scrolls
  sideways at that width.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/17-staff-maintains-sources
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/17-staff-maintains-sources
node tools/video-build/build.mjs docs/videos/17-staff-maintains-sources --crf 25
```
