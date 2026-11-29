# Journey 29 · Staff resizes and reorders cards

Staff arrange the cards of their dashboard (L2-104). "Size" in a card's menu offers small, wide,
tall, large and full width, with the current one checked; a choice takes effect at once and is
announced politely ("Needs review is now large"). "Edit layout" turns on edit mode: the button
reads "Done" with `aria-pressed="true"`, a notice says how to arrange, and every card shows a grip
and a resize corner. In edit mode the card menu adds "Move earlier" and "Move later"; on the first
card "Move earlier" is unavailable (`aria-disabled`). A move keeps focus on the card's options
button and is announced ("Next event moved to place 2 of 9"). With a pointer, a card dragged by its
grip and dropped on another takes that place; a corner dragged snaps the card to the nearest of the
five sizes. Each change is one save with the dashboard's version (L2-105); quick changes are saved
in order, and the layout is the same after a reload and in another browser.

- **Film:** [`29-staff-resizes-and-reorders-cards.mp4`](29-staff-resizes-and-reorders-cards.mp4),
  1920×1080, 30 fps, 2 min 22 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-104 AC2, AC3, AC4, AC5, AC6, AC7; L2-105 AC1, AC4.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | The dashboard in edit mode, at 1440 px in a browser, over the aurora | Any size, **any order.** |
| 0:10 | 5 | `size` | The card menu with Small checked, then Large checked, and the card made large | Five sizes, **one checked.** |
| 0:23 | 5 | `edit` | "Done" pressed, a card with its grip and corner, and the dashboard in edit mode | Edit layout, **grips and corners.** |
| 0:36 | 6 | `move` | The first card's menu with "Move earlier" unavailable, and what each move announced | Earlier, later, **announced.** |
| 0:52 | 7 | `drag` | A card lifted by its grip, a corner pulled to small, and the small event card | By the grip, **by the corner.** |
| 1:10 | 6 | `saved` | Five quick sizes and their versions, the reloaded page and another browser | Saved in order, **the same anywhere.** |
| 1:25 | 4 | `widths` | Edit mode growing from 390 through 768 and 1024 to 1440 px | 1 column, then 2, **then 4.** |
| 1:35 | 4 | `proof` | The local checks, and three cards: what the tests prove | Every move, **kept in order.** |
| 1:46 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `move`, a push from `drag` into `saved`, a zoom through `widths` into
`proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Staff sign in through the
  app's own OpenID Connect flow. No request of the app is answered by a fixture. The nine sources
  and the one collection that give the cards their data are set up off camera through the admin
  API; every size, move and drag is a click, a menu choice or a mouse gesture on the screen.
- **The sites are stand-ins.** The nine sources are invented organizations under `.example`,
  served on this machine by the stage (`tools/video-record/stage/world.mjs`).
- **The terminals print what was recorded.** Each announcement, the focused element, and each
  layout save with its `If-Match`, status and `ETag` are in [`facts.js`](facts.js), written by
  `shots.ts` from the page and its requests. "Sizes as shown" compares the dashboard the admin API
  serves after the five quick sizes with the sizes on the screen.
- **The same layout elsewhere** is a reload of the page, then a second browser context with no
  shared cookies, signed in on its own as the same staff member; both read the same order and
  sizes as last saved.
- **The pointer drags are the mouse**, moved in small steps by Playwright as a hand would; the
  pictures of the lifted card and of the corner are taken with the button still held.
- **What the tests prove** (`SaveLayoutTests`, `dashboards-drag-cards.spec.ts`): nine cards saved
  reversed with the first full are read by another session as that layout at version 2; five
  resizes of one card, each sent with the last answer's version, store the last at version 6; a
  card dragged by its grip takes the place it is dropped and one save sends the whole order. On
  this machine `dotnet test` passes 1415 tests and `npm test` 824.
- Not shown on screen: Escape ending edit mode (L2-104 AC3) was done and recorded (the button read
  "Edit layout" again, `aria-pressed="false"`) but is not pictured; choosing the unavailable
  "Move earlier" (which does nothing) is not filmed.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/29-staff-resizes-and-reorders-cards
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/29-staff-resizes-and-reorders-cards
node tools/video-build/build.mjs docs/videos/29-staff-resizes-and-reorders-cards --crf 25
```
