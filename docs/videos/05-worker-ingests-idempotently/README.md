# Journey 5 · Worker ingests idempotently

The collection worker matches every item it fetches against what Keryx already holds
(`ArticleIngestion`). An item's identity is its source and its canonical link (L2-009): the scheme,
the host lower-cased, the default port, a trailing slash, the fragment and the tracking parameters
(`utm_*`, `fbclid`, `gclid`) removed, with the path and other parameters kept as they are
(`ItemUrl.Canonical`). A known item with the same fingerprint (title, summary, tags, event and
publish time) is **unchanged**; with a different one it is **updated**, and keeps its id and
first-seen time. The same canonical link from another source is a **duplicate**: no second article,
and the article's provenance gains that source (L2-010 AC1, L2-011). With "merge duplicates" on in
Settings (the default), a headline at least 0.90 alike to an article of the same organization
collected in the last 14 days is a duplicate too (L2-010 AC2). A link that is not http(s) is
**rejected** and not stored (L2-011 AC2).

- **Film:** [`05-worker-ingests-idempotently.mp4`](05-worker-ingests-idempotently.mp4), 1920×1080,
  30 fps, 2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-009 AC1, AC2, AC3, AC4; L2-010 AC1, AC2; L2-011 AC1, AC2, AC3.

## What was run

Six collections on one stage, each started as "Run now" starts it and done by the real worker
(counts as the admin API serves them; articles counted in the database after each run):

| Run | What changed at the sites | added | updated | unchanged | duplicates | rejected | articles |
|---|---|---|---|---|---|---|---|
| 1 | Redeemed Run Club, Temple Fit Studio, Covenant Cycling added | 11 | 0 | 0 | 0 | 0 | 11 |
| 2 | nothing | 0 | 0 | 11 | 0 | 0 | 11 |
| 3 | Temple Fit corrects the summary of "second studio" | 0 | 1 | 10 | 0 | 0 | 11 |
| 4 | Toronto Church Sports Network added: the 5K story with `utm_` parameters, and a `javascript:` link | 1 | 0 | 11 | 1 | 1 | 12 |
| 5 | Temple Fit publishes "Temple Fit Opens a Second Studio in Mississauga!" at a new address | 0 | 0 | 13 | 1 | 1 | 12 |
| 6 | nothing | 0 | 0 | 14 | 0 | 1 | 12 |

The `javascript:` link is rejected again on runs 5 and 6: it is never stored, so each run that reads it
counts it (L2-011 AC2). The Publish stage counts only articles a run newly serves at `/v1/articles`
(L2-057 AC2): 9 on run 1 (its two off-topic articles are not served), 0 on run 2, 0 on run 3 (the
corrected article was already served), 1 on run 4, and 0 on runs 5 and 6.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | Runs, on the run that changed nothing, over the aurora | Collect it again, **nothing twice.** |
| 0:10 | 4 | `first` | Runs on run 1, and its tiles | Run one: **11 new articles.** |
| 0:20 | 6 | `again` | Run 2's counts and the article count before and after; its Deduplicate and Store stages | Run two: **nothing changed.** |
| 0:36 | 6 | `corrected` | Run 3's update: same id and first seen, later last seen, the new summary; the article's panel | A correction, **one update.** |
| 0:51 | 7 | `repost` | The network's links, what was dropped and rejected, run 4's counts, one row for the 5K | Same story, **one record.** |
| 1:09 | 4 | `provenance` | The 5K's two provenance entries from the admin API, and Articles with its one row | Every fact, **its sources.** |
| 1:20 | 7 | `ledger` | The merged headline, its article's provenance with both links, the six runs side by side, run 6's tiles and Deduplicate stage on Runs | Six runs, **real changes only.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | Nothing twice, **every source kept.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `again`, a push from `corrected` into `repost`, a zoom from `ledger` into
`proof`. No `widths` scene: the journey is the worker's, and has no screen of its own.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. No request of the app is
  answered by a fixture.
- **The sites are stand-ins.** `redeemedrun.example`, `templefit.example`,
  `covenantcycling.example` and `tcsn.example` are invented and served on this machine
  (`tools/video-record/stage/world.mjs`). The correction and the repeated headline are changes made
  to those sites through the stage's control, as a real site changes.
- **The terminals print what was recorded** in [`facts.js`](facts.js): each run as
  `GET /admin/v1/runs/{id}` served it, article counts, ids, provenance times and the 5K's rows
  from the stage's database, the 5K's and the second studio's provenance from
  `GET /admin/v1/articles/{id}`.
- **Provenance on screen:** the Articles panel shows one Source (the first, as L2-051 specifies);
  both entries of the 5K's provenance, and both links of the second studio's, are shown from the
  admin API, not from a screen.
- **What the tests prove** (`IngestArticlesTests`, `MergeAcrossSourcesTests`): two runs over the
  same five items report added 0, updated 0, unchanged 5 and five articles; a link with tracking
  parameters and a fragment matches its article; an alike headline the same source republishes at a
  new link merges, the rerun counts added 0, updated 0, duplicates 0, and the article's provenance
  lists both links. On this machine `dotnet test` passes 1031 tests and `npm test` 617.
- **Not shown:** merging switched off (L2-010 AC3), the 14-day window, event and organization
  merging (L2-010 AC4, AC5) and removed sources (L2-011 AC4) are proved by the tests, not filmed.
- **The same headline at a new address, run again:** run 5 merges Temple Fit's repost into the
  article it repeats (duplicates 1, no row at the new address), and the article's provenance gains
  a second entry, Temple Fit Studio at `/news/second-studio-update`. Run 6, with nothing changed,
  reports added 0, updated 0, unchanged 14 and **duplicates 0**, and Runs shows "Duplicates
  skipped 0" and "0 duplicates merged with existing articles · 1 rejected". The repost is now known
  by its own address; the article keeps the facts of its own item.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/05-worker-ingests-idempotently
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/05-worker-ingests-idempotently
node tools/video-build/build.mjs docs/videos/05-worker-ingests-idempotently --crf 25
```
