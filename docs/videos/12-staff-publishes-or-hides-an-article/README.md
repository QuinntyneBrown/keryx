# Journey 12 · Staff publishes or hides an article

Staff overrule the score from the article's panel on Articles (L2-052): "Publish" serves a held or
hidden article, "Hide from API" stops serving a published one (L2-014 AC1, AC2). Each decision is
reported by a notification with "Undo" that stays eight seconds (`TOAST_MS = 8000`); Undo returns the
article to the status it held and to whoever had set it (L2-014 AC4). Only the session that decided
may undo, only once: anything else is `409 revert_unavailable`. A later run that collects the article
again updates its facts and leaves staff's status alone (L2-014 AC3).

- **Film:** [`12-staff-publishes-or-hides-an-article.mp4`](12-staff-publishes-or-hides-an-article.mp4),
  1920×1080, 30 fps, 2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-014 AC1, AC2, AC3, AC4; L2-052 AC1, AC2, AC3.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | Articles with the published article's panel and its notification, over the aurora | Staff overrule the score, **with Undo.** |
| 0:10 | 4 | `held` | The tab counts, the held article's panel, and what a product is served (7 articles, its id 404) | Held by the score, **not served.** |
| 0:21 | 6 | `publish` | After Publish: counts, the "Article published" notification, the request, and the product's 8 articles | Published, **and served.** |
| 0:36 | 5 | `hide` | After Hide from API on a Temple Fit story: the notification, counts, the product's 7 and a 404 | Hidden, **and not served.** |
| 0:49 | 5 | `undo` | After Undo: the revert request, published and decided by the system again, served again | Undo: **as it was.** |
| 1:02 | 6 | `once` | The notification gone after 8 s; a second Undo and a second session's Undo, both 409 | One Undo, **in one session.** |
| 1:17 | 4 | `outlasts` | The published story after the next run (updated 1, unchanged 11): score 0.48, still published by staff, its corrected summary | The next run **leaves it published.** |
| 1:28 | 4 | `widths` | The panel growing from 390 through 768 and 1024 to 1440 px, then the list's row beside it: "Global · Faith & Wellness" under the title | Full screen below 1024, **beside the list above.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | Staff decide, **the run respects it.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `hide`, a push from `undo` into `once`, a zoom through `widths` into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made for this film. Staff sign in through the app's own OpenID Connect
  flow. Publish, Hide from API and Undo are pressed on the screen; after each, the film asks `/v1`
  with a real API key, as Christian Fitness would, what it now serves.
- **Set up off camera:** three sources (`redeemedrun.example`, `templefit.example`,
  `faithfitnessweekly.example`) added through the admin API, one collection run (12 added, 2 held,
  3 off-topic), and a key issued for "Christian Fitness".
- **"Once, same session", as filmed.** The screen offers Undo only in the notification of the
  decision. A second revert of the same decision, sent as the page sends requests, is answered
  `409 revert_unavailable`; so is a revert from a second session of the same person, whose screen
  offers no Undo. Both calls are made with `adminCall` (the screen has no button for them) and their
  answers are printed as recorded.
- **The next run** follows a correction of the story on the stand-in site. It reports 1 updated
  (the corrected story) and 11 unchanged, as recorded; the film prints those counts.
- **The sites are stand-ins**, served on this machine by the stage (`tools/video-record/stage/world.mjs`).
- **What the tests prove** (`DecideOnArticleTests`, `RevertArticleDecisionTests`,
  `PublishDecisionsTests`, `articles-decide.spec.ts`, `articles-decide-hide.spec.ts`): a held article
  staff publish is served on the next request; a hidden one is absent from lists and its id is 404;
  a revert from another session, to another status or a second time is `409 revert_unavailable`;
  when the source changes a decided article, its facts update and its status stays. On this machine
  `dotnet test` passes 1031 tests and `npm test` 617.
- Not filmed: a decision that fails (L2-052 AC4) and a second press while one is in flight (AC5);
  the e2e specs above prove them with a fixture.
- **Beside the panel** (1024 to 1535 px), the list shows Article, Relevance and Status; Category
  and Region move to a line under the title ("Global · Faith & Wellness"), and titles break only
  between words. Measured at 1024 and 1440 px: no word split, the page never scrolls sideways. At
  exactly 1024 px the table is still 6 px wider than its wrapper (the "Needs review" badge), so
  the wrapper scrolls sideways by that much; at 1440 px it fits. The film shows this as recorded.
- No source is failing on this stage, so the Runs link carries no failing-sources badge in any shot.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/12-staff-publishes-or-hides-an-article
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/12-staff-publishes-or-hides-an-article
node tools/video-build/build.mjs docs/videos/12-staff-publishes-or-hides-an-article --crf 25
```
