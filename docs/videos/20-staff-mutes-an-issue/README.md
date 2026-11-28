# Journey 20 · Staff mutes an issue

Staff silence a known issue from a run's detail on Runs (L2-060, L2-020). Here the issue is
Lakeshore Wellness Collective's: its `robots.txt` asks Keryx to stay out, which is a known state.
"Mute" marks it "Muted", puts "Unmute" in its place with focus, and the notification reads
"Issue muted" and "“Source blocked Keryx” no longer raises alerts for Lakeshore Wellness
Collective." with "Undo". The open issues go from 4 to 3, and Overview's Needs attention goes from
"4 open" to "3 open", while the navigation's Runs badge stays at "3" ("Runs , 3 failing sources"):
it counts failing sources, and a mute does not change one (L2-060 AC1: "The navigation badge counts
failing sources, L2-042 AC3, which a mute does not change."). "Undo" opens the issue again. Muted again and left, the issue keeps its
streak: two runs later it is "Failing 3 runs in a row" and still muted. Two alert e-mails go out
for the other failing sources and none for Lakeshore (L2-077 AC3). A mute has no timer. Unmuted,
the issue is open again (Needs attention "4 open", the badge still "3"), and the next run sends
its alert ("has failed 4 runs in a row"). When St. Brendan's comes back its issue is over: the
Runs badge, open on the Runs screen while that run went, is read again when the run ends and drops
from "3" to "2" without a reload (with the notification "Collection finished with 2 failing
sources"); the run shows no Mute for the issue, and the API answers a mute with `409`
`issue_closed` (L2-020 AC4).

- **Film:** [`20-staff-mutes-an-issue.mp4`](20-staff-mutes-an-issue.mp4), 1920×1080, 30 fps,
  2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture; [`captions.vtt`](captions.vtt)
  is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-020 AC1, AC2, AC3, AC4; L2-060 AC1, AC2; L2-042 AC3; L2-077 AC1, AC3;
  L2-045.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | Runs with the issue just muted and its notification, in a browser, over the aurora | A known issue, **muted.** |
| 0:10 | 4 | `issues` | The first run's four issues, each with Mute, and their kinds | Four issues, **one already known.** |
| 0:21 | 5 | `mute` | The muted row, the "Issue muted" notification, and the issue as the API serves it | Mute, **and it goes quiet.** |
| 0:34 | 4 | `undo` | The row after Undo, and the state after Undo and after Mute again | Undo, **then mute it again.** |
| 0:44 | 5 | `attention` | Overview's Needs attention and the Runs badge, before and after the mute: 4 → 3 open, badge 3 → 3 | Needs attention: **3 open.** |
| 0:57 | 6 | `quiet` | The muted row after two more runs, and the e-mails the alert address received | It keeps counting, **and sends nothing.** |
| 1:12 | 5 | `unmute` | The unmuted row, Needs attention with it again, the badge unchanged, and the next run's e-mail | No timer. **Unmute when ready.** |
| 1:25 | 5 | `over` | St. Brendan's closed issue with no Mute, the Runs badge down to 2, and the API's 409 | Over is over: **nothing to mute.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | Muted, listed, **silent.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `attention`, a push into `quiet`, a zoom through `over` into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Staff sign in through the
  app's own OpenID Connect flow. No request of the app is answered by a fixture. Mute, Undo, Mute
  again and Unmute are pressed on the Runs screen.
- **Set up off camera, through the admin API:** the nine sources, the alert address
  (`alerts@keryx.example`, with the seeded streak of 3), and the four collection runs, which the
  worker really executes. The 409 is one admin request, since the screen offers no Mute on an
  issue that is over.
- **The world outside is a stand-in.** The sites are invented and served on this machine by the
  stage (`tools/video-record/stage/world.mjs`); St. Brendan's is switched from `gone` to `ok`
  before the fourth run, as a real site comes back. The alert e-mails are the worker's own, sent
  over SMTP to the stage's mail sink, and the film prints the subjects it received.
- **The terminals print what was recorded** in [`facts.js`](facts.js): each issue's state, `muted`
  and streak from `GET /admin/v1/runs/{id}`, the open total from `GET /admin/v1/issues?state=open`,
  the e-mails, the 409 body, and the Runs link's badge digit and accessible name as the page
  showed them.
- **What the tests prove** (`MuteIssueTests`, `SourceFailingAlertTests`, `OpenIssuesTests`,
  `runs-mute.spec.ts`, `runs-mute-failed.spec.ts`): a muted issue is not counted open and its run
  still lists it with `muted: true`; unmuted, it is open again; a muted issue whose source keeps
  failing sends no e-mail; an issue that is over answers `409` `issue_closed` and stays closed.
  On this machine `dotnet test` passes 1031 tests and `npm test` 617. (The badge itself is proved
  by `shell.spec.ts` and `run-end.spec.ts`.)
- **Not filmed:** the failed mute and its "Try again" (L2-060 AC3) are
  proved by `runs-mute-failed.spec.ts`, not filmed.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/20-staff-mutes-an-issue
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/20-staff-mutes-an-issue
node tools/video-build/build.mjs docs/videos/20-staff-mutes-an-issue --crf 25
```
