# Journey 6 · Worker scores and publishes

Every item a collection run finds is scored for relevance (L2-012) from the topics, exclusions and
geography in Settings, then given a status from that score (L2-013): published at or above the
publish threshold (0.60 by default), held for review from the review floor 0.45 up to it, hidden
below the floor. The rule is `RelevanceScorer`: an item that mentions an exclusion scores 0.10;
otherwise 0.6 × (distinct topics matched, at most 3) / 3 + 0.4 × geography, and an item that matches
no topic scores 0.3 × geography. Geography is 1.0 in a focus area (named in the item or the source's
region), 0.6 in Ontario with "Ontario-wide organisations" on, 0.5 in Canada with "National Canadian
news" on (off in the seeded settings), and 0.2 anywhere else. Words match whole, without regard to
case. Articles shows every score and status, a held article says why, the run's Classify stage
counts the decisions, its Publish to API stage counts only the articles the run newly made
available to products ("9 new articles available at /v1/articles": the 9 it published, not the
held or hidden ones; L2-057 AC2), a source with held items raises an "Items held for review" warning (L2-020)
and reads "Needs a look: 2 held for review" on Sources (L2-004), and a product's key is served
published articles only (L2-026 AC5, L2-027 AC2).

- **Film:** [`06-worker-scores-and-publishes.mp4`](06-worker-scores-and-publishes.mp4), 1920×1080,
  30 fps, 2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-004 AC3; L2-007 AC4; L2-012 AC1, AC4; L2-013 AC1, AC4; L2-020;
  L2-026 AC5; L2-027 AC2; L2-048 AC1, AC6; L2-049 AC1; L2-051; L2-057 AC2.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | Articles after the run, at 1440 px in a browser, over the aurora | Scored, then published, **held or hidden.** |
| 0:10 | 4 | `list` | Articles with relevance bars and status badges, and the tabs with their counts | Every item, **a score and a status.** |
| 0:21 | 5 | `rule` | The seeded settings and the rule, in a terminal | Topics and place, **weighed the same way.** |
| 0:34 | 6 | `worked` | The working of three real items beside the product's score: 0.68, 0.48, 0.10 | Worked out, **to the hundredth.** |
| 0:49 | 5 | `three` | One published, one held and one hidden row, and what the held and hidden articles say | Held or hidden, **it says why.** |
| 1:02 | 5 | `run` | The run's Classify and Publish to API stages (9 relevant, 2 held, 3 off-topic; 9 new articles available), its issue, the Overview's card and the source's health | Counted in the run, **flagged on its source.** |
| 1:15 | 5 | `served` | What the articles endpoint served the product's key, and a held article read by its id | 9 served, **none held back.** |
| 1:28 | 4 | `widths` | Articles growing from 390 through 768 and 1024 to 1440 px | Stacked narrow, **scored wide.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | Each decision kept, **only published served.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `run`, a push from `run` into `served`, a zoom through `widths` into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Staff sign in through the
  app's own OpenID Connect flow. No request of the app is answered by a fixture.
- **Set up off camera, through the admin API as the app calls it:** the four sources
  (`redeemedrun.example`, `templefit.example`, `shepherdstable.example`,
  `faithfitnessweekly.example`), one collection run, and the product's API key. The run is the real
  worker fetching the stand-in sites through the product's own fetcher: 14 items, 9 published,
  2 held, 3 hidden.
- **The sites are stand-ins**, invented and served on this machine by the stage
  (`tools/video-record/stage/world.mjs`). Faith & Fitness Weekly is global, so its items score low
  on geography: two are held, and the one that mentions "Casino" is hidden.
- **The working is checked, not typed.** For every article, `shots.ts` read the title, summary and
  region the system served, worked the score by the rule above, and stopped the recording unless the
  working gave the product's own score. The terminals print the product's score, the topics and
  exclusion that matched, and the geography, all from [`facts.js`](facts.js).
- **What the tests prove** (`PublishDecisionsTests`, `ListArticlesTests`, `SourceIssueTests`):
  published, held and hidden articles each carry their score, status, `status_reason` and the
  threshold in force; held and hidden articles never appear in a product's list; a source with
  held items gives its run an `items_held` warning. The case tables of `RelevanceScorerTests` and
  `PublicationPolicyTests` cover every row of the rule. On this machine `dotnet test` passes 1031
  tests and `npm test` 617.
- **Not shown:** the Ontario-wide (0.6) and national (0.5) geography, and a threshold changed in
  Settings (L2-012 AC3, AC5; L2-013 AC2, AC3): no stand-in site is in Ontario outside the focus
  areas, and changing settings is journey 18. They are proved by the tests above.
- **Publish to API counts what products can now read.** The run's "Publish to API" stage reads
  "9 new articles available at /v1/articles": the 9 articles the run added as published, the same
  9 the articles endpoint then served the product's key. The 2 held and 3 hidden are not counted
  (L2-057 AC2). `shots.ts` stops the recording unless the stage's words name the number of
  published articles the run added.
- **The Runs link's failing-sources badge** does not appear: none of these four sources is failing
  (Faith & Fitness Weekly only holds items for review), and the recording read no badge on the link.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/06-worker-scores-and-publishes
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/06-worker-scores-and-publishes
node tools/video-build/build.mjs docs/videos/06-worker-scores-and-publishes --crf 25
```
