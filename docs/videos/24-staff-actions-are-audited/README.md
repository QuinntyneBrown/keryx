# Journey 24 · Staff actions are audited

Every state-changing staff action that succeeds is recorded for audit (L2-085): the staff member's
subject id, the action, the target's public id and the time, in UTC. **Keryx has no audit screen
and no audit endpoint.** The record is one table, `AuditEntries` (`Id`, `SubjectId`, `Action`,
`TargetId`, `ChangedFields`, `OccurredAt`), so this film does each action through its screen and
then reads the table's newest rows from the stage's database, the only honest view there is.

Miriam Okafor adds a source in the "Add a source" dialog (`source_added`), is refused when she adds
the same feed written another way (`409 source_exists`, and no row), edits it (`source_edited`),
starts a collection with Run now (`run_started`), publishes a held article (`article_published`),
mutes the Lakeshore Wellness Collective issue (`issue_muted`), saves the alert address and the
failure streak on Settings (`settings_saved`, with `["alert_email","alert_failure_streak"]` and no
address), creates and revokes a key for Christian Fitness (`api_key_created`, `api_key_revoked`,
each naming the client id), and removes Temple Fit Studio (`source_removed`). Every row's subject is
`staff-miriam`, the `sub` claim of her session; her name is not in the entry, it is on the staff
list (`StaffMembers`), which the film shows beside the first row. The twelve rows hold no key or
key prefix, no `kx_`, no alert address, no `@`, no name and no feed address.

- **Film:** [`24-staff-actions-are-audited.mp4`](24-staff-actions-are-audited.mp4), 1920×1080,
  30 fps, 2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-085 AC1, AC2; L2-001 AC3.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | Settings just saved, at 1440 px in a browser, over the aurora | Every staff action, **written down.** |
| 0:10 | 5 | `table` | The columns of `AuditEntries`, and no rows before any action | No audit screen, **one table.** |
| 0:23 | 5 | `add` | Sources with the new row and "Source added"; the request and the row it wrote | One action, **one row.** |
| 0:36 | 5 | `refused` | The dialog's "This source is already in the list."; 409, sources 2 and 2, no new row | Refused, **not recorded.** |
| 0:49 | 6 | `actions` | Edit, Run now, Publish, Mute: each request and its row, with the screen's notification | Each action, **its own row.** |
| 1:04 | 5 | `settings` | Settings saved; the stored row with the changed fields' names | Names of fields, **never the values.** |
| 1:17 | 4 | `keys` | The key's row, new then revoked, and "Source removed"; three requests and their rows | A key, by its id, **never the key.** |
| 1:27 | 4 | `trail` | All twelve rows, and what none of them holds | Twelve rows, **nothing secret.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | Once each, **never a refusal.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `refused`, a push from `actions` into `settings`, a zoom through `trail`
into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Miriam signs in through the
  app's own OpenID Connect flow, and every action the film is about is a click in its screen or
  dialog. No request of the app is answered by a fixture.
- **The table is read from the database.** After each action `shots.ts` reads the rows of
  `AuditEntries` newer than the last one it saw (`stage.sql`), and the request and status the
  screen sent; the film prints those, from [`facts.js`](facts.js). The "what the rows hold" checks
  search every row's text for the key's first twelve characters, `kx_`, the alert address, `@`,
  "Miriam" and the feed's host.
- **Off camera:** three sources (Temple Fit Studio, Faith & Fitness Weekly, Lakeshore Wellness
  Collective) were added through the admin API with the same staff session, so there is a held
  article and an issue to act on. Their three `source_added` rows (#3 to #5) are real and are in
  the trail the film shows.
- **Same change, or not at all.** The handlers call `IAuditTrail.Record` just before their own
  `SaveChangesAsync`, and `Record` only adds to the context: the entry is committed with the change
  or not at all (`backend/src/Keryx.Application/Audit/AuditTrail.cs`). The film shows the visible
  half: a refused add writes no row.
- **The sites are stand-ins.** The feeds are invented organizations under `.example`, served on this
  machine by the stage (`tools/video-record/stage/world.mjs`); the identity provider is the stage's
  stand-in, which names Miriam `staff-miriam` and gives no e-mail claim.
- **What the tests prove** (`AuditTests` in `backend/tests/Keryx.Api.Tests/Audit/`): each article,
  source, key, issue, run and settings action that succeeds stores exactly one entry with the
  subject, action, target id and UTC time; a repeat, a missing article, a closed issue, a duplicate
  source or a stale settings save stores none; a settings entry names `alert_email` and
  `alert_failure_streak` and holds no address; no entry holds the key's prefix. On this machine
  `dotnet test` passes 1031 tests and `npm test` 617.
- **Not shown:** there is no screen or endpoint to show the trail on, so the film reads the table.
  Undo (`article_reverted`), unmute, restore and retry are audited too (proved by the tests, not
  filmed). AC3 (refused requests and failed sign-ins counted in a metric) and AC4 (retention
  deletes old entries) are not part of this film.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/24-staff-actions-are-audited
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/24-staff-actions-are-audited
node tools/video-build/build.mjs docs/videos/24-staff-actions-are-audited --crf 25
```
