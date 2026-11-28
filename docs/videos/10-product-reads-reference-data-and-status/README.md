# Journey 10 · Product reads reference data and status

A consuming product (here Christian Fitness, with a key staff issued it) reads the three reference
endpoints of the consumer API (L2-030): `GET /v1/categories` (each category's `slug`, `name` and
`article_count` of published articles), `GET /v1/regions` (the region list of L2-018, Toronto
first and `global` last, each with its `time_zone` and `article_count`) and `GET /v1/status`
(`last_run_at`, `status`, `next_run_at` and `articles_total`, and nothing about any source). Any
valid key reads all three, whatever its scopes; no key is `401` with `code` `invalid_api_key`
(L2-031). This journey has no screen of its own: the film shows the requests and the answers, and
the admin screens only as context, where staff read the same names and the same next run.

- **Film:** [`10-product-reads-reference-data-and-status.mp4`](10-product-reads-reference-data-and-status.mp4),
  1920×1080, 30 fps, 2 min 4 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-030 AC1, AC2, AC3; L2-018 AC1; L2-026 AC3; L2-031 AC1; L2-043 AC1;
  L2-050 AC3.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | The status answer after one collection, in a terminal, over the aurora | What it holds, **and how fresh.** |
| 0:10 | 5 | `before` | Status, categories and regions read before any collection: no run, 0 articles, the next slot | Before any run, **it says so.** |
| 0:23 | 6 | `lists` | The six categories and the fourteen regions as served, with their counts and zones | Six categories, **fourteen regions.** |
| 0:39 | 5 | `filter` | The articles endpoint with a region and a category slug; Articles filtered the same way, and its two menus | Same slugs, **same two.** |
| 0:52 | 6 | `status` | Status after the run; Overview's status card and its next run beside `next_run_at` | As fresh as the run, **naming no source.** |
| 1:07 | 4 | `nokey` | A key with only `events:read` reads all three; no key is 401 on each | Any key reads them; **no key, no answer.** |
| 1:17 | 4 | `proof` | The local checks, and three cards: what the tests prove | Counted, in order, **naming nothing.** |
| 1:28 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `filter`, a push into `status`, a zoom from `nokey` into `proof`. No
`widths` scene: the journey has no screen of its own.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) runs on a recording
  stage (`tools/video-record/`): the real API, worker and a PostgreSQL database made, migrated and
  seeded for this film. Staff sign in through the app's own OpenID Connect flow and issue the key
  through the admin API; every `/v1` request is sent to the API's own address with that key, as a
  consuming product sends it, and every answer printed is in [`facts.js`](facts.js). Keys are
  printed as their first twelve characters only.
- **The story is the difference a collection makes.** Status is read before any source exists
  (`last_run_at` and `status` null, `articles_total` 0, the next slot already set; both lists
  served with every count 0), then nine stand-in sites are added and one collection runs, off
  camera, and the three are read again: six categories and fourteen regions whose counts add up to
  the 13 published articles, and a status of `completed_with_issues` at the run's start.
- **The sites are stand-ins.** The nine `.example` sites are invented and served on this machine by
  the stage (`tools/video-record/stage/world.mjs`); three of them fail on purpose, which is why the
  run completes with issues. The API reaches them through its own fetcher.
- **Context, not the subject:** the Articles screen's Region and Category menus list the same
  names as the two endpoints, and choosing the same two values on the Published tab shows the same
  two articles; Overview's "Next run" is the clock time of `next_run_at` in Toronto.
- **What the tests prove** (`ReferenceApiTests`, `StatusApiTests`): the six categories and the
  fourteen regions come in order with their published counts, Toronto first and Global last; after
  a run with a failing source, status is `completed_with_issues` at the run's start and names no
  source, feed or reason; a failed run reads `failed` while articles are still served; no valid key
  is `401 invalid_api_key` on each of the three. On this machine `dotnet test` passes 1031 tests and
  `npm test` 617.
- Not shown: a failed or running last run (L2-030 AC4), proved by the tests above, not filmed. The
  API screen's example response is the screen's own illustration, not a recorded answer, so the
  film does not show it.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/10-product-reads-reference-data-and-status
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/10-product-reads-reference-data-and-status
node tools/video-build/build.mjs docs/videos/10-product-reads-reference-data-and-status --crf 25
```
