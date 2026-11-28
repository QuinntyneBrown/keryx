# Journey 11 · Staff reviews articles

Staff open Articles (L2-048): every collected article in a table paged by the server, ten to a
page, newest collected first, under tabs whose counts are the server's totals (L2-049). After one
collection over the stage's nine sites the tabs read "All 18", "Needs review 2", "Published 13" and
"Hidden 3", and "Next" shows "Showing 11–18 of 18 articles". Search waits for a pause and sends
nothing for one character; "5K" finds two articles, and "pickleball" finds none: "No articles
match “pickleball”", with "Clear search" (L2-050). Region and category combine with the tab, and
the address bar carries each choice (`?region=mississauga&category=gyms-studios&status=published`);
Back restores the list before. Opening an article puts a panel beside the list (L2-051) with its id,
status, summary, "Open original (opens in a new tab)", Organisation, Source, Category, Region,
Published, Collected, Relevance and Tags, and the address names it (`?article=art_…`). With the
panel beside the list below 1536 px, the table keeps Article, Relevance and Status and shows
"Region · Category" as a line under each title ("Mississauga · Faith & Wellness"), and titles
break only between words. The panel's
own request returns the article's provenance (L2-011): the Redeemer 5K story, found by two sources,
is one record with both sources, its link and when each first and last saw it (L2-010). A held
article says why and offers "Publish" and "Hide from API"; a hidden one offers only "Publish".

- **Film:** [`11-staff-reviews-articles.mp4`](11-staff-reviews-articles.mp4), 1920×1080, 30 fps,
  2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-048 AC1, AC2; L2-049 AC1, AC2; L2-050 AC1, AC2, AC3, AC4, AC6;
  L2-051 AC1, AC2, AC4, AC5, AC6 (and the design system's table, Responsive behaviour); L2-053 AC5, AC6; L2-010 AC1; L2-011 AC1.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | Articles with the Redeemer 5K open, at 1440 px in a browser, over the aurora | Find it, filter it, **see where it came from.** |
| 0:10 | 6 | `tabs` | The list, its tabs and counts, and the requests it sent for pages 1 and 2 | Every article, **counted by the server.** |
| 0:26 | 6 | `search` | The search for "5K", the requests each search sent, and the no-results state | Search on a pause, **nothing on one letter.** |
| 0:41 | 6 | `filters` | Mississauga and Gyms & Studios on the Published tab, and the address bar at each step | Every choice, **kept in the address.** |
| 0:57 | 6 | `panel` | The panel's top and facts, and the provenance its request returned | One record, **two sources.** |
| 1:12 | 5 | `held` | A held and a hidden article's notes and actions, and how links are stored and drawn | Held says why, **links stay on the web.** |
| 1:25 | 5 | `widths` | Articles with the panel open, growing from 390 through 768 and 1024 to 1440 px; at 1024 px the columns shown, the line under a title, and how far the table reaches past its wrapper | Covers a phone, **beside from 1024.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | Real totals, **text as text.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `filters`, a push from `filters` into `panel`, a zoom through `widths`
into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Staff sign in through the
  app's own OpenID Connect flow. No request of the app is answered by a fixture.
- **Set up off camera, through the admin API as the app calls it:** the nine stand-in sources and
  one collection run (added 18, duplicates 1, held 2, off-topic 3, rejected 1; sources ok 6,
  failed 3, so the Runs link in the navigation carries a badge of 3 failing sources in every
  shot). The review itself
  (tabs, paging, search, filters, opening articles, Back, a shared link) is done through the screen.
- **The sites are stand-ins.** The organizations under `.example` are invented, and served on this
  machine by the stage (`tools/video-record/stage/world.mjs`). Toronto Church Sports Network
  reposts Redeemed Run Club's 5K story with tracking parameters; Keryx stores it once, with both
  sources in its provenance. Its item with a `javascript:` link is not stored: the film prints the
  stored links' schemes (`https: 18`) and the number of stored articles from that item (0), read
  from the stage's database.
- **The terminals print what was recorded.** The requests the screen sent, the address bar's query
  at each step, the range text, the no-results title, the panel's request and its provenance, and
  the link's `href`, `target` and `rel` are in [`facts.js`](facts.js), written by `shots.ts`.
- **What the tests prove** (`AdminArticlesListTests`, `articles-search.spec.ts`,
  `articles-detail.spec.ts`): the counts endpoint returns the whole totals of each status whatever
  the search; region and category combine with the tab and the search and return to page 1; a
  title with markup is shown as text, and an article whose URL is not `http(s)` has no link. On
  this machine `dotnet test` passes 1031 tests and `npm test` 617.
- **At exactly 1024 px the table still scrolls sideways.** With the panel open, the table keeps
  three columns and the region and category under each title, and the page never scrolls sideways,
  but the table is still wider than its wrapper (29 px in this recording; the width depends on the
  first rows' titles) and scrolls inside it. At 1440 px it fits. This is a known leftover with a
  design decision pending; the film shows it as recorded and says so.
- **Which source names the merged story is not fixed.** Both sources find the 5K story in the same
  run; across recordings the record's organisation and summary came from Redeemed Run Club once
  and from Toronto Church Sports Network another time (L2-010 does not say which wins). The film
  shows whichever the recording found.
- Shown only in passing: publishing and hiding (journey 12) appear as the panel's actions, and
  "Export CSV" (journey 22) in the header. Not shown: the loading, empty and error states of
  L2-055, and hostile or right-to-left titles (L2-053 AC1 to AC4), since the stage's sources
  publish none; the tests above prove them.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/11-staff-reviews-articles
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/11-staff-reviews-articles
node tools/video-build/build.mjs docs/videos/11-staff-reviews-articles --crf 25
```
