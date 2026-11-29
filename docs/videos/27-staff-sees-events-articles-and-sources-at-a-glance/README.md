# Journey 27 · Staff sees events, articles and sources at a glance

The dashboard's list and status cards, each reading its own data from its card-data endpoint over
what Keryx really collected (L2-102 AC2). Before any run, each says what it would show and why it
is empty (L2-106 AC4): "No upcoming events in the next 7 days", "No articles yet", "No items from
Toronto Church Sports Network yet", "No failing sources", "No collection is running · next at
6:00 AM". After one collection: Upcoming events · 7 days lists the one event inside the week, at its
start in its own zone; Latest articles lists the five newest of the twenty stored, each with its
status, organization, region and age, as bounded by its count (L2-106 AC5); Failing sources names
each failing source with its open issue; Collection reads the last run and the next. A card holding
more than its box shows scrolls inside itself: the mouse wheel over Latest articles brings its fifth
article into view, and over Failing sources its third source (L2-110 AC7). A source feed
card lists one source's newest items, each title text and each link an `https` address (L2-102
AC7). When that source is removed, only its card changes: "This card's source was removed", with
"Configure card" (L2-102 AC6).

- **Film:** [`27-staff-sees-events-articles-and-sources-at-a-glance.mp4`](27-staff-sees-events-articles-and-sources-at-a-glance.mp4),
  1920×1080, 30 fps, 2 min 6 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-102 AC2, AC6, AC7; L2-106 AC4, AC5; L2-110 AC7.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | The dashboard after one collection, at 1440 px, over the aurora | At a glance, **what matters.** |
| 0:10 | 5 | `events` | Upcoming events · 7 days before and after the run; the card data's title, start and zone | None this week, **then one.** |
| 0:23 | 6 | `articles` | Latest articles before and after the wheel; what the endpoint served against what is stored | The five newest, **of twenty.** |
| 0:39 | 6 | `sources` | Failing sources before and after the wheel; Collection | What's failing, **and the last run.** |
| 0:54 | 5 | `feed` | The Toronto Church Sports Network feed card; its links | One source, **as text.** |
| 1:07 | 5 | `removed` | The dashboard with the feed card's source removed; that card's state | Its source gone, **one card says so.** |
| 1:20 | 4 | `proof` | The local checks, and three cards: what the tests prove | Own data, **bounded.** |
| 1:30 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `sources`, a push from `sources` into `feed`, a zoom through `removed`
into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on recording stage 27 (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Miriam Okafor (invented) signs
  in through the app's own OpenID Connect flow. No request of the app is answered by a fixture.
- **Set up off camera, through the admin API**, because other journeys film them: the nine
  stand-in sources (journey 3), one collection (journey 15), the two cards the default dashboard
  does not hold, Latest articles and a source feed of Toronto Church Sports Network, added with
  the version in `If-Match` as the Add card dialog sends them (journey 28), and the removal of that
  source (journey 17). Before the run two sites publish, as real sites do: Redeemed Run Club an
  event four days out, Toronto Church Sports Network a story whose title carries `<b>` markup. The
  run added 20 and finished with 3 failing sources.
- **The terminals print what was recorded**: the card-data endpoint's answers, the stage's article
  count, and the source feed's links, read from the page. The feed's `javascript:` item ("Photo
  gallery") was not stored, so no card offers it; the markup in the other title arrives as text,
  with the tags gone, so the card shows plain words.
- **The sites are stand-ins** (`tools/video-record/stage/world.mjs`), served on this machine.
- **What the tests prove** (`LatestArticlesCardDataTests`, `SourceHealthCardDataTests`,
  `SourceFeedCardDataTests`): a card of three over five articles reads the three newest in any
  status; each failing source comes with its most severe open issue; a feed card whose source was
  removed reads `source_removed` and keeps the name. On this machine `dotnet test` passes 1415 tests
  and `npm test` 824.
- **The scroll is the app's.** The wheel is turned over each card, as a person would; the card's own
  list scrolls (the page does not move) until its last item is in view.
- Harvest Hoops League answers `503`; Keryx records that as `source_blocked` ("Source blocked
  Keryx"; the run's detail reads "The site refused the request"), as Overview and Runs do.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/27-staff-sees-events-articles-and-sources-at-a-glance
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/27-staff-sees-events-articles-and-sources-at-a-glance
node tools/video-build/build.mjs docs/videos/27-staff-sees-events-articles-and-sources-at-a-glance --crf 25
```
