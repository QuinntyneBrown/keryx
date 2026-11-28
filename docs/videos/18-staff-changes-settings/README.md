# Journey 18 · Staff changes settings

Staff change how Keryx collects, scores, places, keeps and alerts on Settings (L2-070): five
sections (Schedule, Relevance, Geography, Storage, Alerts), then Account. In the film Miriam Okafor
chooses "Run every 3 hours" (the line beneath turns to `cron: 0 */3 * * * · next 12:00 PM`), adds
"bootcamp" to Exclude through the "Add an exclusion" dialog (L2-072; "Casino" is refused as already
excluded), moves "Publish automatically above" to 0.65 with the arrow keys, and sets the alert
e-mail. A timeout of 0 and an address with no domain send nothing: "Fix 2 fields to save your
changes" (L2-071 AC3), and the API refuses the same ranges with `400 validation_failed`. Save
changes sends one `PUT`; the bar confirms "Saved at 9:22 AM. Keryx now collects every 3 hours — the
next run is at 12:00 PM." (the time is the recording's). Its "View runs" opens Runs in the same
visit, with no reload, and the header already reads "Scheduled every 3 hours · next at 12:00 PM"
(L2-071 AC9: every screen that shows the schedule, "the shell, Overview and Runs", reads "every 3
hours" and the next time it gives "in the same visit, without a reload"). Temple Fit Studio,
collected after the save, shows the new exclusion at work: its bootcamp item scored 0.10 and is hidden. Leaving with
unsaved changes opens "Leave without saving?" (AC6), and a save over a change made elsewhere is
refused with `409 settings_changed` and "Settings changed elsewhere" (AC7).

- **Film:** [`18-staff-changes-settings.mp4`](18-staff-changes-settings.mp4), 1920×1080, 30 fps,
  2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture; [`captions.vtt`](captions.vtt)
  is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-005 AC3; L2-012 AC5; L2-056 AC1; L2-070 AC1, AC2, AC3, AC5, AC6;
  L2-071 AC3, AC4, AC6, AC7, AC9; L2-072 AC3, AC4, AC5.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | Settings at 1440 px in a browser, over the aurora | Change the settings, **the app follows.** |
| 0:10 | 4 | `open` | The five section names, the Schedule section at 6 hours, and the Runs header before | Five sections, **saved values.** |
| 0:21 | 6 | `words` | Schedule at 3 hours, "Add an exclusion" refusing "Casino", Exclude with "bootcamp" marked new, Relevance at 0.65 | Every three hours, **one more word.** |
| 0:36 | 4 | `invalid` | The error summary, both fields' messages, and the API's `400 validation_failed` | Out of range, **nothing is sent.** |
| 0:46 | 6 | `saved` | The fields that changed, the save confirmation, and the Runs header from "View runs" reading every 3 hours | Saved once, **read by Runs.** |
| 1:02 | 5 | `effect` | Articles after the collection, and the bootcamp item's panel (relevance 0.10) | A new word, **a new score.** |
| 1:15 | 5 | `guard` | "Leave without saving?", "Settings changed elsewhere", and the two saves | Nothing lost, **nothing overwritten.** |
| 1:28 | 4 | `widths` | Settings growing from 390 through 768 and 1024 to 1440 px | One column on a phone, **two from 768.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | Saved, served, **never overwritten.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `saved`, a push into `effect`, a zoom through `widths` into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. The settings shown are the
  seeded row; every change the film is about is made through the screen (a click, the dialog, the
  arrow key, typing, Save changes). No request of the app is answered by a fixture.
- **Off camera, through the admin API as the app calls it:** the out-of-range `PUT` (timeout 200,
  threshold 0.62) that shows the server's own ranges; after the save, Temple Fit Studio
  (`templefit.example`, an invented site served by the stage) added and collected once; and,
  between loading Settings and pressing Save, one save "elsewhere" (`alert_failure_streak` 5) with
  the version the screen had loaded. The screen's own save then got `409 settings_changed`; the
  stored retention stayed 24 and the screen kept its 12.
- **The setting that took effect.** "bootcamp" was added to Exclude and saved before Temple Fit
  Studio was ever collected. Its item "Strength for every body: a six week bootcamp" scored 0.10
  and is hidden, as is the sponsored post (excluded by the seeded "sponsored"); the other two items
  scored 0.80 and are published. 0.10 is the scorer's fixed score for an item that mentions an
  exclusion (`RelevanceScorer`). The film did not collect the same feed without the exclusion, so
  the score that item would otherwise have had is not shown.
- **Runs reads the new schedule at once.** Before the save Runs read "Scheduled every 6 hours ·
  next at 12:00 PM". After it, "View runs" opened Runs in the same document (a mark set on the page
  before the click was still there), and the header read "Scheduled every 3 hours · next at 12:00
  PM": the save that changed the interval made the app read the schedule once more (one schedule
  request recorded from the save to the header). The next time is the same 12:00 PM under both
  intervals only because the recording ran at 9:22 AM; the interval is what changed.
- **What the tests prove** (`SettingsTests`, `settings-schedule.spec.ts`, `settings-save.spec.ts`,
  `settings-invalid.spec.ts`, `settings-leave.spec.ts`, `settings-chips.spec.ts`): after a save to
  3 hours, Runs reads "Scheduled every 3 hours" without a reload, and a save that keeps the interval
  asks for the schedule no more; a save carrying an old version is `409 settings_changed` and
  nothing is overwritten; each value out of range is `400 validation_failed` naming that field
  alone. On this machine `dotnet test` passes 1031 tests and `npm test` 617.
- Not shown: Geography, Storage and the alert switches are changed only by the tests; the alert
  e-mail is saved but no alert is sent in this film (journey 19).

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/18-staff-changes-settings
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/18-staff-changes-settings
node tools/video-build/build.mjs docs/videos/18-staff-changes-settings --crf 25
```
