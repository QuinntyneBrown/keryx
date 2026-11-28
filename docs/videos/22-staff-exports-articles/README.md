# Journey 22 · Staff exports articles

Staff download the articles of the current tab, search and filters as a CSV file (L2-054). On
Articles they narrow the list (here the Published tab and the Toronto region: five articles), then
press "Export CSV". An info notification reads "Export started" and "articles-2026-11-28.csv will
download when it’s ready — 5 rows." (the file is named for today's date in Toronto), and the
browser saves the file the API streamed: a header row of ten columns (id, title, organization,
category, region, relevance, status, published_at, collected_at, url) and the same five rows the
list shows. With no filter the file holds all nineteen articles. A title a spreadsheet would run as
a formula is written with a single quote in front, and every value is quoted (RFC 4180). More than
50,000 matching rows are refused with `400` and `export_too_large`.

- **Film:** [`22-staff-exports-articles.mp4`](22-staff-exports-articles.mp4), 1920×1080, 30 fps,
  2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture; [`captions.vtt`](captions.vtt)
  is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-054 AC1, AC2, AC3 (from its test), AC4; L2-050 (the filters).

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | Articles with "Export started", at 1440 px in a browser, over the aurora | The list you see, **as a file.** |
| 0:10 | 4 | `filter` | Articles filtered to Published and Toronto, the tabs, the filters and the range | Narrow it **on the screen.** |
| 0:21 | 5 | `started` | The screen after "Export CSV", the "Export started" notification and the file name | Export started, **named for today.** |
| 0:34 | 6 | `file` | The request, the response and the saved file; the file's header and five rows | Ten columns, **the same five.** |
| 0:49 | 4 | `all` | The export with no filter: nineteen rows, by status, and its notification | No filter, **every row.** |
| 0:59 | 6 | `formula` | The formula title as text in the list, and its cell as the file wrote it | A formula, **never run.** |
| 1:15 | 5 | `bound` | What `ExportBoundTests` asserts, and the screen's words for a refusal | Fifty thousand, **then narrow it.** |
| 1:28 | 4 | `widths` | The filtered list growing from 390 through 768 and 1024 to 1440 px | Export CSV, **at every width.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | Same rows, **guarded cells.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `file`, a push into `formula`, a zoom through `widths` into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Staff sign in through the
  app's own OpenID Connect flow. No request of the app is answered by a fixture.
- **Set up off camera:** the nine stand-in sites added as sources and one collection run through
  the admin API (added 19, published 14, needs review 2, hidden 3). Before the run, the stage's
  `redeemedrun.example` (an invented site, served on this machine by
  `tools/video-record/stage/world.mjs`) published one more item whose title is
  `=HYPERLINK("https://example.com","click")`, as any site might.
- **Done through the screen:** the Published tab, the Toronto region, and "Export CSV" twice. Each
  file is the browser's real download (Playwright's `download` event), saved outside the film's
  folder and read back; the terminals print its request, status, content type, file name, size,
  header and rows from [`facts.js`](facts.js). The film checks that the file's row count equals
  the list's (5 and 5, then 19 and 19).
- **The formula is guarded.** The list shows the title as text, with no link; the file writes the
  cell as `"'=HYPERLINK(""https://example.com"",""click"")"`, and the row still reads as ten cells.
- **The 50,000 bound is not filmed.** The stage holds nineteen articles, and the film does not
  fake fifty thousand. The `bound` scene says what `ExportBoundTests` asserts (50,001 matching:
  `400` with `export_too_large`; exactly 50,000: every row), and the screen's words for a refusal
  are quoted from `exportTooLargeNotice` in the domain library, which
  `articles-export-failed.spec.ts` asserts.
- **What the tests prove** (`ExportArticlesTests`, `ExportBoundTests`, `articles-export.spec.ts`,
  `articles-export-failed.spec.ts`): for each status, region, category or search the file holds
  the titles the list shows; a value beginning with `=` or `+` is prefixed with a quote and every
  value is quoted; the bound as above. On this machine `dotnet test` passes 1031 tests and
  `npm test` 617.
- Not shown: the failed-export notification with "Try again", the disabled button in the
  list's loading, error and empty states, and the revoked object URL (L2-054 AC5, AC6); the e2e
  specs above prove them.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/22-staff-exports-articles
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/22-staff-exports-articles
node tools/video-build/build.mjs docs/videos/22-staff-exports-articles --crf 25
```
