# Journey 2 · Staff signs in

Staff sign in through the organisation's identity provider with OpenID Connect, the authorization
code flow with PKCE (L2-039); Keryx stores no password. Signed out, every admin route opens "Sign
in to Keryx" and every admin endpoint answers `401` (L2-040 AC1). "Sign in" sends the browser to
the provider with a `state`, a `nonce` and an S256 code challenge; the callback creates a session
held in one cookie that is `HttpOnly`, `Secure` and `SameSite=Lax`, and the browser lands where it
asked to go (the `return` query of `/sign-in`, carried by the API through the provider and back;
only a path inside the app, otherwise Overview). The shell shows the person's initials, name and
role (L2-042 AC1). A person the provider signs in who is not on the staff list gets `403` with
`code` `not_staff` and the Access denied screen, "This account can’t open Keryx admin", with no
navigation (L2-040 AC2). "Sign out", in Settings › Account, ends the session on the server and
clears the cookie; the admin API answers `401` again. Back then lands on
`/sign-in?return=%2Fsettings` with no admin data, and, as L2-041 AC4 now reads, "the Sign in screen
it lands on shows the state its address names (the default state, not “You’re signed out”)": the
plain Sign in card, with no notice (L2-041 AC3, AC4). A session also ends after 60 idle minutes or 12 hours (both configurable,
L2-041 AC1); the film states it in its proof and does not film it.

- **Film:** [`02-staff-signs-in.mp4`](02-staff-signs-in.mp4), 1920×1080, 30 fps, 2 min 25 s,
  H.264 at CRF 25 and AAC. No captions in the picture; [`captions.vtt`](captions.vtt) is beside it
  for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-039 AC1, AC2, AC4, AC5; L2-040 AC1, AC2; L2-041 AC3, AC4; L2-042 AC1.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | Sign in at 1440 px in a browser, over the aurora | Staff come in, **others don’t.** |
| 0:10 | 4 | `signin` | The Sign in card, and the admin API answering `401` signed out | Signed out, **only Sign in.** |
| 0:21 | 6 | `provider` | Every hop of the sign-in, what the provider was sent, and the stand-in's account chooser | One redirect, **to the provider.** |
| 0:36 | 6 | `landed` | Overview as Miriam Okafor, her name and role, `/admin/v1/me` and the cookie's flags | Miriam is in, **by name.** |
| 0:52 | 4 | `deeplink` | `/runs` asked signed out, Sign in keeping it, and Runs after sign-in | Asked for Runs, **back on Runs.** |
| 1:02 | 5 | `refused` | Access denied for Daniel Reyes, and `403 not_staff` from the admin API | Not on the list, **not let in.** |
| 1:15 | 5 | `signout` | Settings › Account, the signed-out card, sessions 1 → 0, `401` again, then the plain Sign in card Back lands on (0 notices) | Sign out, **and the door shuts.** |
| 1:28 | 4 | `widths` | Sign in growing from 390 through 768 and 1024 to 1440 px | One card, **every width.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | Staff in, **others out.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `landed`, a push from `deeplink` into `refused`, a zoom through `widths`
into `proof`.

## What it proves, and what it does not

- **Everything on screen is the running system.** [`shots.ts`](shots.ts) drives the admin app's
  production build in Chromium on a recording stage (`tools/video-record/`): the real API, worker
  and a PostgreSQL database made, migrated and seeded for this film. Each step of the sign-in is
  driven on screen: the Sign in button, the account chosen at the provider, the callback. No
  request of the app is answered by a fixture.
- **The identity provider is a stand-in.** The account chooser at `localhost:5302`, titled "Stage
  identity provider", stands in for the organisation's real provider
  (`tools/video-record/stage/identity.mjs`). It speaks OpenID Connect (discovery, keys, the code
  flow with PKCE) and signs in one of two invented people with no password: Miriam Okafor, who
  carries the staff role, and Daniel Reyes, who does not. The API's sign-in, callback, session,
  cookie, staff check and sign-out are the product's own.
- **Off camera,** before the film's browser opens, a second window signs in as staff, adds four
  stand-in feeds and runs one collection through the admin API, so Overview and Runs have
  something to show; it then signs out.
- **The terminals print what was recorded** in [`facts.js`](facts.js): the status and `code` of
  `/admin/v1/me` and `/admin/v1/runs` signed out, as staff and as the visitor (read by `fetch` in
  the page, no body kept but the profile's three fields); every document hop of the sign-in
  (status, host and path, never a query); what the provider was sent, with `state`, `nonce` and
  the challenge as lengths, never values; each cookie's name and flags, never a value; the rows of
  `StaffSessions` before and after sign-out; after Back, the address, its `state` (none) and the
number of notices on the card (0).
- **What the tests prove** (`SignInTests`, `StaffCallbackTests`, `SignOutTests`,
  `CurrentStaffTests`, `sign-in.spec.ts`, `forbidden.spec.ts`): the provider receives
  `response_type=code`, an S256 challenge, a `state` and a `nonce`; the callback returns to the
  route asked for with a cookie that is `HttpOnly`, `Secure` and `SameSite=Lax`; after 60 idle
  minutes the same cookie gets `401 session_expired`; after sign-out the old cookie gets `401`;
  without the staff role `/admin/v1/me` is `403 not_staff`, and the app signs that account out
  before asking the provider to offer the choice again. On this machine `dotnet test` passes 1031
  tests and `npm test` 617.
- **Not filmed:** the button's busy state ("Redirecting…"): it lasts only until the browser
  leaves the page, and holding the request freezes the page for every screenshot call, so it is
  proved by `sign-in.spec.ts` instead. The provider's error and a mismatched `state` (L2-039 AC3),
  the session-expired screen (L2-041 AC1, AC2) and antiforgery (L2-040 AC3) are proved by tests,
  not filmed.
- **No failing-sources badge:** the Runs link carries a badge while sources fail (L2-042 AC3); the
  four feeds collected for this film all succeed, so the shell shows none (recorded: 0 badges).

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/02-staff-signs-in
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/02-staff-signs-in
node tools/video-build/build.mjs docs/videos/02-staff-signs-in --crf 25
```
