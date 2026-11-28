# Journey 7 · Staff issues an API key

Staff give each consuming product its own key on the API screen. "New API key" opens a dialog
with "Product name" and the scopes `articles:read`, `events:read` and `sources:read` (L2-068 AC1);
with nothing entered, "Create key" sends nothing and both entries say why (AC2). For "Christian
Fitness" with articles and events, the API returns the key once (L2-035 AC1): the page shows it in
a callout, "Copy it now — it won’t be shown again.", with "Copy" (L2-068 AC3, AC4), and the new
row is first with "New". After a reload the key is gone from the page and the list shows only its
first twelve characters (L2-068 AC5, L2-035 AC2); the database keeps that prefix and the key's
SHA-256 hash, and no column holds the key. A product sends the key as a Bearer token and reads
articles (L2-033 AC2); the same product name again is refused with `client_name_taken`
(L2-035 AC4); a second key with only `articles:read` gets `403 insufficient_scope` on events
(L2-034 AC1). "Revoke" opens a dialog that names the product, gives its requests in the last
24 hours ("Christian Fitness made 3 requests in the last 24 hours; each new one will get 401
Unauthorized."), says it cannot be undone and starts on "Cancel" (L2-069 AC1); confirmed, the row is marked "Revoked" and a warning says "Key revoked" (AC2), and
the key's very next request gets `401 invalid_api_key`, as does a request with no key
(L2-036 AC1, L2-033 AC1).

- **Film:** [`07-staff-issues-an-api-key.mp4`](07-staff-issues-an-api-key.mp4), 1920×1080,
  30 fps, 2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-033 AC1, AC2; L2-034 AC1; L2-035 AC1, AC2, AC4; L2-036 AC1;
  L2-068 AC1 to AC5; L2-069 AC1, AC2.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | The filled New API key dialog, at 1440 px in a browser, over the aurora | One key a product, **shown once.** |
| 0:10 | 5 | `dialog` | The dialog as it opens, its three scopes, and its two errors with nothing entered | A name, **and what it reads.** |
| 0:23 | 5 | `created` | The screen with the key-created callout, the callout close up, and "Key copied" | Shown once, **with Copy.** |
| 0:36 | 6 | `stored` | The `ApiClients` columns, prefix and hash; the row after a reload | Gone on reload, **a hash kept.** |
| 0:52 | 7 | `calls` | Three real requests and their status: 200, 409 `client_name_taken`, 403 `insufficient_scope`; the name refused in the dialog | Bearer in, **status out.** |
| 1:10 | 7 | `revoke` | The Revoke dialog with the key's 3 requests in the last 24 hours, the revoked row and warning, and the next two requests: 401 | Revoked, **from the next call.** |
| 1:28 | 4 | `widths` | The API screen growing from 390 through 768 and 1024 to 1440 px | Every width, **twelve characters.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | Shown once, **kept as a hash.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a push into `stored`, a volt wipe into `revoke`, a zoom through `widths` into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Staff (the invented Miriam
  Okafor) sign in through the app's own OpenID Connect flow. Both keys are made, and the first is
  revoked, through the screen; no request of the app is answered by a fixture.
- **The keys are real and throwaway.** Each exists only in the stage's database, which the next
  recording drops, and both are revoked before the recording ends (the second off camera). The
  callout shows a whole key as the product draws it; `facts.js` keeps only each key's first
  twelve characters and its length (32: `kx_live_` and 24 letters and digits).
- **The terminals print what was recorded.** The table's columns, the stored prefix, the first
  twelve characters of the hash (and that it equals the SHA-256 of the key), the number of rows
  holding the key (0), and each request's status and `code` are in [`facts.js`](facts.js), written
  by `shots.ts` from the stage's database and from requests sent to the API's own address with the
  key read from the page. Before the calls, three stand-in sources (`redeemedrun.example`,
  `templefit.example`, `covenantcycling.example`) were added and collected off camera, so the
  articles endpoint has something to return. The `409` comes from the same create request the
  dialog sends, repeated through the admin API so its `code` could be recorded.
- **What the tests prove** (`CreateApiClientTests`, `RevokeApiClientTests`,
  `ApiKeyAuthenticationTests`, `api-keys.spec.ts`, `revoke-api-key.spec.ts`): a created key is
  returned once as `kx_live_` and 24 characters, the database holds its SHA-256 hash and the list
  never returns it; after a reload or leaving the screen the key is in neither the page, the URL
  nor storage; a revoked key's next request is `401 invalid_api_key`, with the same body as a
  missing, unknown or malformed key. On this machine `dotnet test` passes 1031 tests and
  `npm test` 617.
- **The requests in the Revoke dialog are real.** Christian Fitness's key reads the articles
  endpoint twice and the events endpoint once (all `200`), the second key twice; the API saves
  usage on its own 60-second timer, so `shots.ts` polls `ApiUsageHours` until those five requests
  are saved, then reloads the screen and opens Revoke. The dialog reads the row's last-24-hours
  count: "Christian Fitness made 3 requests in the last 24 hours" (L2-069 AC1), the same 3 the
  database saved and the row shows.
- Not shown: the usage summary and columns beyond the counts on screen (journey 21's film covers
  usage); the blocked-clipboard notification, the failed create
  and the failed revoke are proved by the e2e specs above, not filmed. Keys on this stage start
  `kx_live_` because the API runs in its Production environment; elsewhere they start `kx_test_`
  (L2-035 AC5).

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/07-staff-issues-an-api-key
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/07-staff-issues-an-api-key
node tools/video-build/build.mjs docs/videos/07-staff-issues-an-api-key --crf 25
```
