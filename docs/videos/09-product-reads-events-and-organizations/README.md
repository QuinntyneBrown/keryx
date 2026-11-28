# Journey 9 · Product reads events and organizations

A consuming product (Christian Fitness) reads three lists from `/v1` with its key. `GET /v1/events`
(L2-028) serves upcoming, served events soonest first, each with `starts_at` and `ends_at` in UTC,
the `time_zone` to show them in, `place_name`, `region`, its organization, its `url` and the
`article_id` of the article it came from; `from`, `to`, `region` and `org` narrow it. An event that
has already started is not listed, but it is stored and still reads by its id.
`GET /v1/organizations` (L2-029, L2-017) serves each organization with something published, once,
by name, with a `kind` taken from the name: the first of church, ministry, gym, club, network and
business whose words the name holds, otherwise `other`. `GET /v1/sources` serves each active source
as `name`, `kind`, `organization` and `region` only. A key with only `articles:read` is refused on
events, organizations and sources with `403` `insufficient_scope`, naming the scope it needs (L2-034).
This journey has no screen of its own: the film shows the real responses, and admin screens for
context. Paging, caching and rate limits belong to journey 8.

- **Film:** [`09-product-reads-events-and-organizations.mp4`](09-product-reads-events-and-organizations.mp4),
  1920×1080, 30 fps, 2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-017; L2-018 AC3; L2-028 AC1, AC2, AC3, AC4, AC5; L2-029 AC1, AC2, AC4;
  L2-034 AC1.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | `GET /v1/events` and its three events, over the aurora | Coming up, **and who.** |
| 0:10 | 4 | `flow` | Sites → worker → database → API → Christian Fitness, and the API screen's endpoints | No screen, **three lists.** |
| 0:21 | 6 | `events` | The three events in order of `starts_at`, and the Redeemer 5K as served | Upcoming, **soonest first.** |
| 0:36 | 4 | `published` | The feed's `ev:` fields beside the API's UTC times, and the article in the admin panel | Toronto time, **served in UTC.** |
| 0:46 | 7 | `filters` | A date range, a region and an organization; the past event: not listed, read by id | Narrowed, **never past.** |
| 1:05 | 5 | `organizations` | The six organizations with their kinds | A kind, **from the name.** |
| 1:17 | 4 | `sources` | `GET /v1/sources` beside the Sources screen staff see | Four fields, **nothing more.** |
| 1:28 | 4 | `scope` | A key with only `articles:read`: three `403 insufficient_scope`, articles `200` | The wrong key, **told why.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | Upcoming only, **four fields.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `filters`, a push into `organizations`, a zoom from `scope` into `proof`.

## What it proves, and what it does not

- **Everything printed is the running system.** [`shots.ts`](shots.ts) runs on a recording stage
  (`tools/video-record/`): the real API, worker and a PostgreSQL database made, migrated and seeded
  for this film. Off camera, staff (Miriam Okafor) sign in, add the six healthy stand-in sites as
  sources, start one collection and issue Christian Fitness a key with `articles:read`,
  `events:read` and `sources:read`; then every `/v1` request is sent to the API's own address with
  that key, and its answer is kept in [`facts.js`](facts.js). Keys appear only as their first twelve
  characters.
- **The sites are stand-ins.** The six feeds are invented organizations under `.example`, served on
  this machine by the stage (`tools/video-record/stage/world.mjs`); the API reaches them through its
  own fetcher. Before the collection, the film adds one item to Redeemed Run Club's feed, a fun run
  three days ago (`stage.site(…, { addItem })`), as a real site would publish a report: Keryx stores
  it, `/v1/events` leaves it out, `/v1/events/{id}` reads it with `200`. The feed lines printed in
  `published` are the feed as the stand-in site serves it.
- **The admin pictures are context:** the API screen's endpoint list, the Redeemer 5K article
  opened through the Articles search (its id is the event's `article_id`), and the Sources screen.
  The API screen's example panel is a fixed sample in the app, not a response, so the film does not
  show it.
- **What the tests prove** (`EventsApiTests`, `OrganizationsApiTests`, `SourcesApiTests`): upcoming,
  served events only, soonest first, each once across pages; a source is listed with exactly its four
  public fields and never its health, address or query text; a key without `events:read` or
  `sources:read` gets `403` `insufficient_scope`. On this machine `dotnet test` passes 1007 tests
  and `npm test` 616.
- **Seen on the stage, not a requirement breach:** the Redeemer 5K story is published by Redeemed
  Run Club and reposted by Toronto Church Sports Network. The event's organization is Redeemed Run
  Club, while its article (the same link, merged as one) shows Toronto Church Sports Network as its
  organization and source, the source that reached it first in the run.
- Not shown: `GET /v1/organizations/{id}`, the `q` filter and the `404` codes are proved by the
  tests above, not filmed; paging, caching and rate limits are journey 8's film.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/09-product-reads-events-and-organizations
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/09-product-reads-events-and-organizations
node tools/video-build/build.mjs docs/videos/09-product-reads-events-and-organizations --crf 25
```
