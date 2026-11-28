# Journey 3 · Staff adds a source

Staff add a feed through the "Add a source" dialog on Sources (L2-064): the type (RSS, Website,
Instagram, Eventbrite), the address, the organisation as it publishes its name, and its region.
When the address field loses focus the API fetches the address once (L2-002), under the rules of a
run: `robots.txt` first, then the feed, both with a `User-Agent` that names Keryx, its version and a
contact URL (L2-021). The dialog reads the result: "Test fetch found 4 items — 3 look relevant.",
or why the address cannot be read. "Add source" stores the source (L2-001) and the list shows it,
with "Source added". The same address written another way (scheme or host case, a trailing slash)
is the same source and is refused with "This source is already in the list."; an entry that is not
an address is never sent. A name that resolves to a private address gets no request at all (L2-024).

- **Film:** [`03-staff-adds-a-source.mp4`](03-staff-adds-a-source.mp4), 1920×1080, 30 fps,
  2 min 17 s, H.264 at CRF 25 and AAC. No captions in the picture; [`captions.vtt`](captions.vtt)
  is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-001 AC1, AC3, AC4; L2-002 AC1, AC2; L2-021 AC1, AC3; L2-024 AC1;
  L2-064 AC1, AC2, AC3, AC5, AC7, AC8.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | The dialog with a tested address, at 1440 px in a browser, over the aurora | Add a source, **tested first.** |
| 0:10 | 5 | `dialog` | The dialog as it opens, and its four types | What it is, **whose, and where.** |
| 0:23 | 6 | `test` | The two requests the site received, with their User-Agent, and the dialog's result | Fetched once, **as a run would.** |
| 0:39 | 4 | `saved` | Sources with the new row, and the "Source added" notification | One more row, **checked next run.** |
| 0:49 | 7 | `refused` | The dialog's three refusals, and what each site was asked | When it won’t work, **it says why.** |
| 1:07 | 5 | `same` | The duplicate and the invalid entry, in the dialog | Same feed, **same source.** |
| 1:20 | 4 | `widths` | The filled dialog growing from 390 through 768 and 1024 to 1440 px | A sheet on a phone, **a dialog from 640.** |
| 1:30 | 4 | `proof` | The local checks, and three cards: what the tests prove | Every reason, **nothing stored.** |
| 1:41 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `saved`, a push into `refused`, a zoom through `widths` into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Staff sign in through the
  app's own OpenID Connect flow. No request of the app is answered by a fixture.
- **The sites are stand-ins.** `redeemedrun.example`, `stbrendans.example`,
  `lakeshorewellness.example` and `intranet.example` are invented, and served on this machine by
  the stage (`tools/video-record/stage/world.mjs`). The API reaches them through its own fetcher,
  robots check and address check; the stage replaces only the name resolver and the socket, so
  nothing leaves the machine. `intranet.example` resolves to `10.0.0.12`, and the film prints the
  number of requests the stage received for it: none.
- **The terminals print what was recorded.** The requests, their status and `User-Agent`, the
  saved address, and each sentence of the dialog are in [`facts.js`](facts.js), written by
  `shots.ts` from the stage's request log, its database and the page.
- **What the tests prove** (`TestSourceFetchTests`, `UnsafeSourceAddressTests`,
  `DuplicateSourceTests`, `add-source.spec.ts`): a reachable feed reports `items_found` and
  `items_relevant` as numbers and stores nothing; each failure of the fixed list (`not_found`,
  `timeout`, `blocked_by_robots`, `refused`, `invalid_content`) is `200` with `reachable: false`
  and its reason; a host that is not public is `unsafe_address` and nothing is requested. On this
  machine `dotnet test` passes 1007 tests and `npm test` 616.
- Not shown, because not built: a Website source is fetched but no page parser reads it yet, so
  its test reports that the address answered with nothing Keryx can read; Instagram and Eventbrite
  report that platform access is not set up (L2-021 AC4). The time-out and the remaining reasons
  are proved by the tests above, not filmed.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/03-staff-adds-a-source
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/03-staff-adds-a-source
node tools/video-build/build.mjs docs/videos/03-staff-adds-a-source --crf 25
```
