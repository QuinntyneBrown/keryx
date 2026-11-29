# Journey 26 · Staff opens their dashboard

Staff open Dashboards from the sidebar link directly after Overview (L2-100 AC1). On the first
visit the admin API gives them one dashboard, "My dashboard", marked as their default, with nine
cards in a fixed order and size (L2-100 AC2); opening it again still leaves one (AC3). The cards
sit in a bento grid: four columns from 1280 px, two from 768 px, one below (L2-104 AC1). Each card
reads its own data from its card-data endpoint (L2-106 AC1). Before anything is collected each card
says what it would show and why it is empty (L2-106 AC4); on a slow connection the page shows a
grid of skeletons in the saved sizes, then each card shows its own skeleton, marked busy, until
its data arrives (L2-109 AC1, L2-106 AC2). After one collection the metric cards read real counts
with their window and change in words (L2-102 AC4), and "Next event" shows the published event
that starts soonest, in its own time zone (L2-102 AC3). A card holding more than its box shows
scrolls inside itself: the mouse wheel over Live collection brings its eighteenth item into view
(L2-110 AC7).

- **Film:** [`26-staff-opens-their-dashboard.mp4`](26-staff-opens-their-dashboard.mp4), 1920×1080,
  30 fps, 2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-100 AC1, AC2, AC3; L2-102 AC3, AC4; L2-104 AC1; L2-106 AC1, AC2, AC4;
  L2-109 AC1; L2-110 AC1 (the grid at four widths, no sideways scrolling), AC7.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | The default dashboard with collected data, at 1440 px, over the aurora | Your dashboard, **made on first visit.** |
| 0:10 | 4 | `link` | Overview, and the sidebar's Overview, Dashboards and Articles links | Right after **Overview.** |
| 0:21 | 5 | `first` | The database's dashboards and cards before and after the first visit and a second; the page header; the dashboards list | One dashboard, **nine cards.** |
| 0:34 | 5 | `bento` | The first visit at 1440 px, and the nine cards' titles and sizes | Nine cards, **in a bento.** |
| 0:46 | 4 | `empty` | Five cards' empty states before any collection | Empty, **and saying why.** |
| 0:57 | 5 | `loading` | The page skeleton, then each card's skeleton, on a slowed connection | Skeletons first, **in their sizes.** |
| 1:10 | 7 | `data` | The four metric cards and Next event after one collection; the card data's start and zone; Live collection before and after the wheel | Real numbers, **the next event.** |
| 1:28 | 4 | `widths` | The loaded dashboard growing from 390 through 768 and 1024 to 1440 px | One column, **up to four.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | One default, **nine cards.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `first`, a push from `bento` into `empty`, a zoom through `widths` into
`proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on recording stage 26 (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Miriam Okafor (invented) signs
  in through the app's own OpenID Connect flow and opens Dashboards by clicking its link. No
  request of the app is answered by a fixture.
- **The first visit is real.** The counts in `first` are read from the stage's database
  (`Dashboards`, `DashboardCards`) before the click, after it, and after a reload and a second visit
  to the bare address; the JSON is the admin API's dashboards list as the app read it.
- **The data is real.** Nine stand-in sites (`tools/video-record/stage/world.mjs`) are added and
  collected once off camera through the admin API (journeys 3 and 15 film that): the run added 18
  and finished with 3 failing sources. The metric values and the next event are the screen's, and
  the start and zone printed beside it are what the card-data endpoint answered.
- **The slow connection is Chromium's.** For the loading scene the recording asks Chromium's
  DevTools protocol for 1.8 s of latency on every request (`Network.emulateNetworkConditions`); the
  skeletons are the app's own, shown because its requests really took longer than 300 ms.
- **What the tests prove** (`DefaultDashboardTests`, `dashboards-card-states.spec.ts`): a staff
  member with no dashboard reads the list and gets My dashboard, the default, with the nine cards in
  order and size, and one audit entry; two first reads at once leave one dashboard and nine cards; a
  card whose data is held shows a skeleton, marked busy, then its data in the same box. On this
  machine `dotnet test` passes 1415 tests and `npm test` 824.
- Not shown: a card's error state ("This card didn't load", L2-106 AC3) and the page's error and
  not-found states (L2-109 AC3, AC4), which the journey does not ask the film for; they are proved
  by `dashboards-card-states.spec.ts` and `dashboards-open.spec.ts`. The empty "Failing sources"
  card reads "Every source responded in the last run." before any run has happened; that is the
  app's wording, shown as it is.
- **The scroll is the app's.** The wheel is turned over the Live collection card, as a person
  would; the card's own list scrolls (the page does not move) until its last item, "How one church
  built a wellness habit that lasts", is in view.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/26-staff-opens-their-dashboard
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/26-staff-opens-their-dashboard
node tools/video-build/build.mjs docs/videos/26-staff-opens-their-dashboard --crf 25
```
