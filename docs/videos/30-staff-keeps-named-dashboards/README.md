# Journey 30 · Staff keeps named dashboards

Staff keep dashboards of their own on the Dashboards screen (L2-100, L2-101). The header's
switcher lists the person's dashboards by name, oldest first, the one shown checked and the default
marked "Default" in words. "New dashboard" asks for a name and whether to start "Empty" or "From the
default layout"; "Create dashboard" opens the new one at its own address with "Dashboard created".
The More menu offers Rename ("Dashboard renamed"), Set as default (the mark moves, and the bare
`/dashboards` opens it from then on) and Delete, whose confirmation names the dashboard and its
number of cards with Cancel focused ("Dashboard deleted"). The only dashboard's Delete is disabled
with "Your only dashboard can’t be deleted", and the API answers `409 last_dashboard` if asked
anyway. Choosing another dashboard in the switcher is a history entry: Back returns to the one before.

- **Film:** [`30-staff-keeps-named-dashboards.mp4`](30-staff-keeps-named-dashboards.mp4),
  1920×1080, 30 fps, 2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-100 AC6, AC7; L2-101 AC1, AC5, AC6, AC7, AC8.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | The switcher open on three dashboards, at 1440 px in a browser, over the aurora | Named dashboards, **their own.** |
| 0:10 | 4 | `switcher` | The switcher's menu, and its three choices with the default marked | By name, **Default in words.** |
| 0:21 | 6 | `created` | The New dashboard dialog, the two dashboards it made, and "Dashboard created" | Empty, or **the default layout.** |
| 0:36 | 4 | `renamed` | The Rename dashboard dialog, the renamed dashboard, and "Dashboard renamed" | A new name, **everywhere.** |
| 0:46 | 5 | `default` | More with Set as default, the heading marked Default, the switcher, and the bare address | One default, **marked in words.** |
| 0:59 | 4 | `back` | The switcher chosen by keyboard, then Back; the three addresses | Another one, **and Back again.** |
| 1:10 | 7 | `deleted` | The Delete confirmation, "Dashboard deleted", the only dashboard's disabled Delete, and the API's refusal | Named, counted, **then deleted.** |
| 1:28 | 4 | `widths` | The switcher open, growing from 390 through 768 and 1024 to 1440 px | Stacked on a phone, **in a row from 768.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | Twenty at most, **no one else’s.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `renamed`, a push from `back` into `deleted`, a zoom through `widths` into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Staff sign in through the
  app's own OpenID Connect flow. No request of the app is answered by a fixture.
- **What the film is about is done through the screen.** Miriam's first visit makes "My
  dashboard"; "Events desk" (from the default layout) and "Sunday checks" (empty) are made in the
  New dashboard dialog; "Sunday checks" is renamed "Sunday morning checks" in the Rename dialog;
  "Events desk" is made the default from More; another dashboard is chosen by the arrow keys and
  Enter, and Back is the browser's own; "My dashboard" and then "Sunday morning checks" are deleted
  through the confirmation. The one call made outside the screen is the delete the API refuses
  (`409 last_dashboard`), sent with the app's own session and antiforgery token to show the
  refusal the disabled menu item stands for.
- **The data in the cards is real, and set up off camera.** The nine stand-in sites
  (`tools/video-record/stage/world.mjs`, invented organizations under `.example`, served on this
  machine) are added as sources and collected once through the admin API, so the cards have
  something to show; that run is not what the film is about.
- **The terminals print what was recorded.** Each address, notification, dialog sentence, the
  refusal and the dashboards left in the database are in [`facts.js`](facts.js), written by
  `shots.ts` from the page, the API and the stage's database.
- **What the tests prove** (`CreateDashboardTests`, `DeleteDashboardTests`,
  `AnotherPersonsDashboardTests`, and `dashboards-new-dashboard.spec.ts`,
  `dashboards-rename-dashboard.spec.ts`, `dashboards-set-default.spec.ts`,
  `dashboards-delete-dashboard.spec.ts`, `dashboards-switcher.spec.ts`): a 21st dashboard is
  `409 dashboard_limit` and creates nothing; deleting the default makes the oldest remaining
  dashboard the default; renaming, setting as default or deleting another staff member's dashboard
  is `404 dashboard_not_found` and changes nothing. On this machine `dotnet test` passes 1415 tests
  and `npm test` 824.
- Not shown: a blank or long name, a name already used (`dashboard_name_taken`) and the
  20-dashboard limit are proved by the tests above, not filmed; nor is another staff member's
  dashboard, since the stage signs in one staff member.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/30-staff-keeps-named-dashboards
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/30-staff-keeps-named-dashboards
node tools/video-build/build.mjs docs/videos/30-staff-keeps-named-dashboards --crf 25
```
