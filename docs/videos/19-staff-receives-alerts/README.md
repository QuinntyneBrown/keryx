# Journey 19 · Staff receives alerts

Staff set where alerts go in the Alerts section of Settings: an e-mail address, "Alert when a
source fails 3 runs in a row", and two switches, "When a whole run fails" and "Daily digest of held
articles" (both on by default). After a collection run the worker e-mails that address once per
streak for each source whose failure streak has reached the threshold, and once for a run whose
outcome is `failed` (L2-077). Each morning at 08:00 Toronto time it sends one digest of the
articles waiting in Needs review, and records that as a run of the `alert_digest` worker (L2-078).
Every e-mail is plain text and links only to the admin app.

- **Film:** [`19-staff-receives-alerts.mp4`](19-staff-receives-alerts.mp4), 1920×1080, 30 fps,
  2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture; [`captions.vtt`](captions.vtt)
  is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-077 AC1, AC4, AC6; L2-078 AC1, AC4; L2-019 AC3.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | Settings after the save, at 1440 px in a browser, over the aurora | When it breaks, **staff are told.** |
| 0:10 | 5 | `address` | The Alerts section with the address saved, the "Saved at …" bar, the stored streak and digest switch | One address, **three in a row.** |
| 0:23 | 6 | `streak` | The three runs and the e-mails each sent (0, 0, 3), and the three subjects the mail sink received | Three runs in a row, **one e-mail each.** |
| 0:38 | 5 | `mail` | The first e-mail in full, and the run its link opens on Runs, "Failing 3 runs in a row" on each issue | Plain text, **a link to the run.** |
| 0:51 | 7 | `failed` | The failed run's card on Runs, the run-failed e-mail in full, and the streak now at 4 with no new e-mail | A whole run fails, **one e-mail says so.** |
| 1:09 | 7 | `digest` | The digest e-mail, Articles filtered to Needs review (its link), the stage clock and the `alert_digest` run | Eight o’clock, **two to review.** |
| 1:27 | 4 | `widths` | The Alerts section growing from 390 through 768 and 1024 to 1440 px | Alerts, **at every width.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | One e-mail, **once per streak.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `streak`, a push into `failed`, a zoom through `widths` into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Miriam Okafor signs in through
  the app's own OpenID Connect flow and types the alert address into Settings; the save is the
  screen's own. No request of the app is answered by a fixture.
- **The mail service stands in.** The worker sends with MailKit over STARTTLS to the stage's mail
  sink (`tools/video-record/stage/mail.mjs`), which keeps what it receives; every e-mail the film
  prints (from, to, subject and each line of the body) is what arrived there, recorded in
  [`facts.js`](facts.js). On the stage the sender also trusts the stage's own certificate:
  `tools/video-record/stage/hook/StageMail.cs` is the product's `SmtpMailSender` line for line,
  plus that trust. The sites are stand-ins too (`tools/video-record/stage/world.mjs`): the three
  that fail every run are `stbrendans.example` (404), `harvesthoops.example` (503) and
  `lakeshorewellness.example` (robots.txt blocks Keryx).
- **Source alerts.** Nine sources were added and three collection runs started off camera. Runs 1
  and 2 sent no e-mail; run 3, where each streak reached 3, sent one per failing source, with the
  subject "Keryx: {organization} has failed 3 runs in a row". The next run sent none about them,
  with their streaks at 4.
- **How the run was made to fail.** Every source failing does not fail a run: the run is
  `completed_with_issues` (`Run.Finish`). A run is `failed` when its store stage cannot save or
  when the run throws. On the stage, once the fourth run had fetched two feeds, the database ended
  the connection that had last committed (`pg_terminate_backend`, through the stage's SQL control):
  the worker's. The run stopped, was recorded failed with the generic reason "The run stopped
  unexpectedly." and a reference, and one e-mail, "Keryx: a collection run failed", was sent.
- **The digest.** The stage clock, which the API, the worker and the stand-ins share, was moved to
  07:59:30 Toronto time on the next day and the worker restarted, so its wait for 08:00 was
  computed on the new time; nothing else was changed. At 08:00 one e-mail arrived, "Keryx: 2
  articles need review", with the two titles Faith & Fitness Weekly's items were held under and a
  link to Articles filtered to Needs review, which the film opens. Its run is recorded with worker
  `alert_digest` and outcome `succeeded`, read from the admin API: the Runs screen lists only
  collection runs, so it is not on screen.
- **What the tests prove** (`SourceFailingAlertTests`, `RunFailedAlertTests`, `DigestTests`,
  `MailFailureTests`): with a threshold of 3 one e-mail is sent after the third failure and none
  after the fourth; a muted issue sends none; a run failed at its store stage or by throwing sends
  one, naming the stage or giving the generic reason and its reference, and none with the switch
  off; the digest lists the count, the newest 20 titles and a link, and sends nothing when no
  article waits. On this machine `dotnet test` passes 1007 tests and `npm test` 616.
- **Seen, not hidden:** on Runs, the run that failed by throwing shows its pipeline stages still
  as running ("0 of 0 sources fetched", with spinners) beside its Failed badge, because only the
  outcome is recorded when a run throws. The film shows its card and its e-mail, not its
  pipeline.
- Not shown: a source that recovers and fails again (AC2), a muted issue (AC3), a refused send
  (AC5), the switches turned off (AC4, L2-078 AC3) and a morning with nothing held (L2-078 AC2);
  the tests above prove them.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/19-staff-receives-alerts
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/19-staff-receives-alerts
node tools/video-build/build.mjs docs/videos/19-staff-receives-alerts --crf 25
```
