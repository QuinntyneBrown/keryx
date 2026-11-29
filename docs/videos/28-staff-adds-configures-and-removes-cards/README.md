# Journey 28 · Staff adds, configures and removes cards

Staff change their dashboard one card at a time (L2-103). "Add card" opens "Add a card": the eight
card types of the catalogue (L2-102), each with one line of what it shows; after "Next", the chosen
type's settings with their defaults, a title hint that follows them, and the size, small by default.
"Add card" saves the card with the dashboard's version in `If-Match` (L2-105); it is placed last,
the dialog closes and focus moves to its heading. "Configure…" in a card's menu opens the same
settings with the card's saved values; once saved, only that card's data is read again and the
card shows its new settings and its new made title. "Remove" takes a card off at once and "Card
removed" offers "Undo", which puts it back at its place with its settings and size. The header
reads "Saving…" and then "Saved". When another tab has saved first, the change is refused with
`412 dashboard_conflict`, nothing is overwritten, and the screen says "This dashboard changed in
another tab" with "Reload dashboard". Each saved change is one audit entry.

- **Film:** [`28-staff-adds-configures-and-removes-cards.mp4`](28-staff-adds-configures-and-removes-cards.mp4),
  1920×1080, 30 fps, 2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-102 AC1, AC5; L2-103 AC1, AC2, AC4, AC5; L2-105 AC1, AC2, AC5.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | The dashboard with the added card, at 1440 px in a browser, over the aurora | Add it, change it, **take it off.** |
| 0:10 | 6 | `types` | "Add a card" with its eight types, then Latest articles' settings | Eight types, **then its settings.** |
| 0:26 | 5 | `added` | The request and its versions, the dashboard, and the new card last | Added last, **its heading focused.** |
| 0:39 | 6 | `configure` | "Configure", then the card at 7 days and at 90 days, and the one card read again | New settings, **one card read again.** |
| 0:54 | 6 | `removed` | "Card removed" with Undo, "Saving…" then "Saved", and the card back at place 2 | Gone at once, **back with Undo.** |
| 1:10 | 7 | `conflict` | The two tabs' requests, the conflict notice, and the audit entries | Another tab first, **nothing overwritten.** |
| 1:28 | 4 | `widths` | The filled Add a card dialog growing from 390 through 768 and 1024 to 1440 px | A sheet on a phone, **a dialog from 640.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | Versioned, **never overwritten.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a push from `added` into `configure`, a wipe into `conflict`, a zoom through `widths`
into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Staff sign in through the
  app's own OpenID Connect flow. No request of the app is answered by a fixture. The nine sources
  and the one collection that give the cards their data are set up off camera through the admin
  API; adding, configuring, removing, Undo and the other tab's change are clicks on the screen.
- **The sites are stand-ins.** The nine sources are invented organizations under `.example`,
  served on this machine by the stage (`tools/video-record/stage/world.mjs`).
- **The terminals print what was recorded.** Each request the page sent to the dashboards
  endpoints, with its `If-Match`, status, `ETag` and problem code, the card ids whose data was
  read after "Save card", and the audit rows (from the stage's `AuditEntries` table, which no
  screen or endpoint serves) are in [`facts.js`](facts.js), written by `shots.ts`.
- **"Saving…" is slowed down, not staged.** On loopback the API answers a save in a few
  milliseconds, faster than a screenshot. For the removal and its Undo only, `shots.ts` turns on
  Chromium's own network emulation (1.5 s of latency, through the DevTools protocol), as a slow
  connection would; the requests still go to the real API, which answers them. The status texts
  the header showed, in order, were recorded: Saved, Saving…, Saved, Saving…, Saved.
- **The conflict is real.** A second tab of the same session opened the dashboard and changed a
  card's size through its own card menu (version 5 to 6); the first tab, still at version 5, then
  resized another card and was answered `412 dashboard_conflict`. "Reload dashboard" showed the
  other tab's change.
- **Focus on the heading** is not drawn as a ring (the heading is focused by script, so the
  browser shows no focus-visible ring); the film prints the focused element recorded from the page.
- **What the tests prove** (`AddCardTests`, `UpdateCardTests`, `dashboards-configure-card.spec.ts`):
  a card added to a dashboard at version 1 is last with its defaults, the answer is version 2 and
  one `card_added` entry is audited; a stale version is `412 dashboard_conflict` and none is
  `428 if_match_required`, and nothing changes; a configured card shows its new settings and only
  its data is read again. On this machine `dotnet test` passes 1415 tests and `npm test` 824.
- Not shown: the 24-card limit (L2-103 AC3) and a refused setting (L2-103 AC6), which the tests
  above and `dashboards-add-card.spec.ts` prove; a save that fails for another reason (L2-105 AC3).

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/28-staff-adds-configures-and-removes-cards
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/28-staff-adds-configures-and-removes-cards
node tools/video-build/build.mjs docs/videos/28-staff-adds-configures-and-removes-cards --crf 25
```
