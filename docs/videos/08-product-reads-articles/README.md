# Journey 8 · Product reads articles

A consuming product, Christian Fitness, reads Keryx's published articles with its own API key
(L2-026, L2-027). This journey has no screen of its own: its user is another product calling
`/v1`, so the film is mostly terminals of real responses. `GET /v1/articles?limit=3` returns
`{ data, next_cursor }`, newest first; following the cursor gives five pages holding all 13
published articles, each once, and the last `next_cursor` is `null`. The filters `region`,
`category`, `org` and `since` narrow the list, alone or together (L2-026 AC3).
`GET /v1/articles/{id}` adds `tags`, `collected_at`, `event_id` and `sources`: the Redeemer 5K
story, reported by Redeemed Run Club and reposted by the Toronto Church Sports Network, is one
record with two sources, and its `url` is the source's own page (L2-027 AC3). Every success
carries an `ETag`, `Cache-Control: private, max-age=60` and `RateLimit-Limit/Remaining/Reset`
(L2-032 AC1, L2-038 AC5); sending the `ETag` back gives `304` with no body for an article, for a
list without a next page and for a page with a `next_cursor` (L2-032 AC2: "Given the same request
with `If-None-Match` equal to the current `ETag`, when nothing has changed, then the response is
`304` with no body"). The cursor's text differs on every read, but the page keeps its `ETag`.
A `/v1` body over 1 KB is compressed for a client that accepts it (L2-086 AC5): the 5176-byte
`GET /v1/articles` went as 2110 bytes of `br` to `Accept-Encoding: gzip, br`, as 2275 bytes of
`gzip` to `gzip` alone, and as it is with no `Accept-Encoding`, with `Vary: Accept-Encoding`. A wrong request is a ProblemDetails body with a `code`
(L2-031, L2-033, L2-034): `invalid_api_key`, `invalid_limit`, `invalid_cursor`,
`insufficient_scope`. An article held for review, hidden or unknown is the same `404`
`article_not_found` (L2-027 AC2). The API serves its OpenAPI document at `/openapi/v1.json`,
which lists both articles paths and the bounds of `limit` (L2-025 AC2).

- **Film:** [`08-product-reads-articles.mp4`](08-product-reads-articles.mp4), 1920×1080, 30 fps,
  2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-025 AC2; L2-026 AC1, AC3, AC5, AC6; L2-027 AC1, AC2, AC3;
  L2-031 AC1; L2-032 AC1, AC2; L2-033 AC1; L2-034; L2-038 AC5; L2-086 AC5.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | The first page of articles, as a product receives it, over the aurora | Articles, served **with a key.** |
| 0:10 | 4 | `flow` | Sources → worker → database → API → Christian Fitness; the API screen's two articles endpoints; the OpenAPI document | Collected once, **read by a product.** |
| 0:21 | 5 | `pages` | The first page of three, and the five pages that following `next_cursor` reads | Three at a time, **newest first.** |
| 0:34 | 4 | `filters` | Each filter with its real value, and both together | Narrow it by place, **kind, who, when.** |
| 0:44 | 5 | `article` | One article's body: its two sources and its link to the source's page | One article, **every source.** |
| 0:57 | 6 | `cache` | The headers of a success; the same three requests sent with `If-None-Match`, each `304`; one list sent with and without `Accept-Encoding`, with the bytes sent | A tag to ask again, **a minute to keep.** |
| 1:12 | 6 | `refused` | Four refusals and their codes; the whole ProblemDetails body of the first | Refused, **with a code.** |
| 1:28 | 4 | `served` | Articles on its Published tab (13), and the same 404 for held, hidden and unknown | Published is **what is served.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | Every page, **every refusal.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `filters`, a push into `cache`, a zoom through the Articles screen into `proof`.

## What it proves, and what it does not

- **Every response on screen is the running system.** [`shots.ts`](shots.ts) runs on a recording
  stage (`tools/video-record/`): the real API, worker and a PostgreSQL database made, migrated and
  seeded for this film. Off camera, staff sign in through the app's own OpenID Connect flow, add
  the six healthy stand-in sites as sources, run one collection (18 added, 13 published, 2 held,
  3 hidden) and issue Christian Fitness its key through the admin API. Every `/v1` request is then
  sent to the API's own address with that key, as a product sends it, and what came back (status,
  headers, body) is in [`facts.js`](facts.js). The key is never printed: only its first twelve
  characters.
- **The sites are stand-ins.** The six organizations under `.example` are invented and served on
  this machine by the stage (`tools/video-record/stage/world.mjs`); so is the identity provider.
- **The admin screens are context.** The API screen is shown before any product call, so its
  usage reads 0. Its example request and response are the screen's fixed sample, not a recorded
  answer; the film shows only its base URL and endpoint list.
- **What the tests prove** (`ListArticlesTests`, `ReadArticleTests`, `ApiKeyAuthenticationTests`):
  25 published articles read 10 a page come back in three pages, each once, newest first, and the
  last `next_cursor` is `null`; a held, hidden, unknown or malformed id is the same `404`
  `article_not_found`; no key, another scheme, an unknown or a revoked key is `401`
  `invalid_api_key`. On this machine `dotnet test` passes 1031 tests and `npm test` 617.
- **Caching and compression are measured, not described.** Each conditional request is sent twice
  to the API, once plainly and once with the first answer's `ETag`; the compressed sizes are the
  bytes on the wire, read with `node:http` (which does not decompress) and decompressed again to
  check they hold the same 5176 bytes. Admin responses are never compressed (BREACH); this journey
  does not call them as a product, so the film does not show that.
- **Not shown:** the rate limit itself (`429 rate_limited`) is not reached; the film prints the
  headers only. The performance targets of L2-086 AC1 to AC4 are not a film's to show.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/08-product-reads-articles
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/08-product-reads-articles
node tools/video-build/build.mjs docs/videos/08-product-reads-articles --crf 25
```
