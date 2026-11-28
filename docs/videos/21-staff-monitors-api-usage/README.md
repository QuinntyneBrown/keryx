# Journey 21 · Staff monitors API usage

Staff open API in the admin app and see how the consumer API is used (L2-067, L2-037): the base
address, three tiles ("Requests · 24h", "p95 latency", "Error rate") and, in "Consumers & keys", a
row per product with its key prefix, its requests and error rate over the last 24 hours and its
last call. The API counts each `/v1` request by the client its key names, in memory, and its
`ApiUsageFlushService` saves the counts to one row per client per hour every 60 seconds. A status
from 500 to 599 is an error; a `4xx` is a request and not an error; a request with no valid key is
counted for no one.

In the film, two products' real keys send real requests to the API's own address: Christian
Fitness 270 (258 `200`, 8 `400 invalid_limit`, 4 `404 article_not_found`) over nine endpoints,
Parish Bulletin 60 (55 `200`, 3 `400`, 2 `404`), and a key Keryx never issued 5 (`401
invalid_api_key`). Right after the traffic the screen still reads the 3 requests of the last flush;
the next tick of the timer saves the rest, and the screen and `GET /admin/v1/api-usage` read 330
requests, a p95 of 10 ms and an error rate of 0, with 270 and 60 in the products' rows.

- **Film:** [`21-staff-monitors-api-usage.mp4`](21-staff-monitors-api-usage.mp4), 1920×1080,
  30 fps, 2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-037 AC1, AC2, AC3, AC4; L2-067 AC1, AC2, AC9.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | API after the traffic, at 1440 px in a browser, over the aurora | Who calls the API, **and how it goes.** |
| 0:10 | 4 | `screen` | API before the traffic: 3 requests, two products, and the tiles' labels | Three tiles, **a row per product.** |
| 0:21 | 6 | `traffic` | The requests sent, by product and status, the refusals' codes, and the routes | Real keys, **real requests.** |
| 0:36 | 5 | `flush` | The usage tiles right after the traffic (3) and after the next flush (330) | Counted in memory, **saved each minute.** |
| 0:49 | 5 | `counted` | The usage tiles, and `GET /admin/v1/api-usage` as recorded | 330 requests, **10ms, 0% errors.** |
| 1:02 | 6 | `products` | Consumers & keys, and what each product sent beside what Keryx counted | What each sent, **what each counts.** |
| 1:17 | 4 | `stored` | The `ApiUsageHours` columns and rows, and the 24-hour window | A count per product, **per hour.** |
| 1:28 | 4 | `widths` | API growing from 390 through 768 and 1024 to 1440 px | Tiles in a row, **a line per product.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | Counted once, **never lost.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `flush`, a push into `stored`, a zoom through `widths` into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Staff sign in through the
  app's own OpenID Connect flow. No request of the app is answered by a fixture.
- **Set up off camera:** six healthy stand-in sites (`.example`, served on this machine by
  `tools/video-record/stage/world.mjs`) added as sources and collected once, so the endpoints have
  articles, events and organizations to serve; and the two keys, issued through the admin API.
  The products and their names are invented. Keys are printed by their first 12 characters.
- **The traffic is real.** Every request went to the API's own address with a real key, and
  `shots.ts` kept each answer's status; the film's "sent" figures are those, and the "counted"
  figures are what the screen, `GET /admin/v1/api-usage`, `GET /admin/v1/api-clients` and the
  `ApiUsageHours` table then held, all in [`facts.js`](facts.js). The 330 requests took about 1.5 s.
- **The flush is the product's own timer.** `shots.ts` waits, polling the stage's database, until
  the API's next 60-second flush has saved the counts; it does not move the clock or flush by hand.
- **What the tests prove** (`ApiUsageTests`, `ApiUsageSummaryTests`, `ApiUsageFlushTests`,
  `ApiUsageRuleTests`, `api-usage.spec.ts`): of a `200`, a `404` and a `500`, only the `500` is an
  error, and a request with no valid key is not counted; ten requests from two clients read 10
  requests, a p95 of 375 ms and an error rate of 0.1, as numbers; usage is saved when the clock
  moves 60 s or the API stops, and a flush the database refuses joins the next. On this machine
  `dotnet test` passes 1031 tests and `npm test` 617.
- **Not shown: a server error.** No consumer endpoint fails on demand on a healthy stage, so the
  film shows that `4xx` responses are not errors (0% with 17 of them) and leaves the `500` case to
  the tests above, which use a test-only probe endpoint. The error rate tile therefore reads 0%.
- **Not shown:** deletion of usage older than 30 days (L2-037 AC5, journey 23), revoking a key
  (journey 7), and the usage tiles' error and loading states.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/21-staff-monitors-api-usage
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/21-staff-monitors-api-usage
node tools/video-build/build.mjs docs/videos/21-staff-monitors-api-usage --crf 25
```
