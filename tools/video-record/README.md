# video-record: the recording stage

Records the screenshots and facts of a journey film ([`docs/videos/README.md`](../../docs/videos/README.md))
from the real system. It is not a test and not a sweep: it compares nothing, and neither
`npm run e2e` nor CI reads it.

```shell
node tools/video-record/record.mjs docs/videos/NN-journey-name            # start stage NN, run shots.ts, stop it
node tools/video-record/record.mjs docs/videos/NN-journey-name --keep     # leave the stage running
node tools/video-record/record.mjs docs/videos/NN-journey-name --attach   # use a stage already running
node tools/video-record/stage/stage.mjs NN                                # a stage on its own (Ctrl+C stops it)
```

## Build first

```shell
dotnet build backend
dotnet build tools/video-record/stage/hook -o tools/video-record/stage/hook/out
cd frontend && npm ci && npx ng build admin
```

PostgreSQL runs locally and the current user may create databases; `psql`, `openssl` and `ffmpeg`
are on the path.

## What a stage is

Stage `n` is the whole product on loopback ports of its own, from a database made for it:

| What | Address | Real or stand-in |
|---|---|---|
| Admin app (production build) and `/admin/v1` | `http://localhost:43nn` | real; the proxy adds `X-Forwarded-Proto: https`, as a TLS-ending proxy would |
| API, with `/v1` for products | `http://localhost:52nn` | real (`Keryx.Api`, unchanged) |
| Worker | | real (`Keryx.Worker`, unchanged) |
| Database `keryx_film_nn` | local PostgreSQL | real: dropped, created, migrated and seeded by `Keryx.Cli` |
| Identity provider | `http://localhost:53nn` | stand-in (`stage/identity.mjs`): OpenID Connect, code flow with PKCE, two people |
| The web Keryx collects from | `54nn` (http), `55nn` (https) | stand-in (`stage/world.mjs`): invented organizations under `.example` |
| Mail service | `25nn` | stand-in (`stage/mail.mjs`): SMTP with STARTTLS, keeps what it receives |
| Telemetry collector | `44nn` | stand-in (`stage/telemetry.mjs`): OTLP over HTTP, keeps spans, metrics and logs |
| Control | `http://localhost:45nn` | what `shots.ts` drives through `tools/video-record/shots.ts` |

The API and the worker are the product's own builds. `stage/hook` is a .NET startup hook
(`DOTNET_STARTUP_HOOKS`) that replaces three services after the product has registered its own:
the name resolver (names come from the stage's `hosts.json`), the fetcher's sockets (a connection
to a public address goes to the stand-in web on loopback, after the product's own address check)
and the clock (real time plus the stage's offset). It also points the OpenID Connect handler's
metadata at the stand-in identity provider. Nothing else is changed: robots, rate limits,
time-outs, parsing, scoring, storing, sign-in, sessions, antiforgery and mail are the product's.
No request leaves the machine.

## The stand-in web

`stage/world.mjs` lists the sites: nine invented GTA organizations with RSS feeds whose items are
written to land as published, held for review and hidden, with events, a repost of another
source's story, a `javascript:` link, and three sites in trouble (`gone` 404, `error` 503, `robots`
blocks Keryx). `intranet.example` and `metadata.example` resolve to private addresses. A film
changes a site through `stage.site(host, { mode, addItem, editItem, removeItem })`, as a real site
changes.

## The people

Miriam Okafor (`staff`) is on the staff list; Daniel Reyes (`visitor`) is not. Both are invented.
The identity provider asks for no password.
