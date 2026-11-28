# Journey 25 · Operator observes the system

The API and the worker export traces, metrics and logs over OTLP (HTTP, protobuf) to the
operator's collector (L2-094 AC1). A collection run is one trace in `Keryx.Runs`: `collection.run`,
a span per stage (`collection.fetch`, `parse`, `classify`, `deduplicate`, `store`, which stream
together and so open and close together, then `collection.publish`), and under `collection.fetch`
one `source.fetch` per source, tagged `keryx.source.id`, never its address (AC3). The meter
`Keryx.Runs` records `keryx.run.duration` by outcome, `keryx.run.items` by result,
`keryx.run.sources_failed` and `keryx.fetch.duration` by source id (AC3). A product's requests are
measured (`http.server.request.duration`) and traced by route template and `keryx.client.id` (AC2,
AC4); a refused request's `trace_id` is the trace of its span and of its "Access refused" warning
(AC5, AC6). Searched for the alert address, the staff member's name, the key and its prefix, the
`Authorization` scheme, the query string, a path id, an article title, the session cookie, an
antiforgery token and a feed address, everything the collector received holds none of them.

- **Film:** [`25-operator-observes-the-system.mp4`](25-operator-observes-the-system.mp4),
  1920×1080, 30 fps, 2 min 25 s, H.264 at CRF 25 and AAC. No captions in the picture;
  [`captions.vtt`](captions.vtt) is beside it for a player.
- **Voice:** Kokoro-82M (`af_heart`) from Hugging Face, run locally.
- **Music:** *Beautiful Boom Bap* by Music_Unlimited, from Pixabay
  ([credits](../assets/music/CREDITS.md)). 93 BPM; a bar is 2.58 s.
- **Requirements shown:** L2-094 AC1, AC2, AC3, AC4, AC5, AC6.

## Run sheet

| At | Bars | Scene | Picture | Headline |
|---|---|---|---|---|
| 0:00 | 4 | `hook` | What the collector received, over the aurora | Seen from outside, **nothing private.** |
| 0:10 | 5 | `exported` | The API and the worker → OTLP → the collector, and the counts received | Two services, **one collector.** |
| 0:23 | 7 | `trace` | The run's trace waterfall, drawn from the recorded spans' offsets and durations | One run, **one trace.** |
| 0:41 | 4 | `runs` | Runs with the same run, its card, and the failing-sources badge (3) on the Runs link | The run staff **see on Runs.** |
| 0:51 | 6 | `metrics` | The `Keryx.Runs` metrics as exported, and fetch time by source id | Each run, **counted.** |
| 1:07 | 6 | `requests` | Request duration by route template and client; the refused request's answer, span and log line | By route template, **and by client.** |
| 1:22 | 6 | `private` | Eleven searches through everything received, and their match count | Searched for, **found nowhere.** |
| 1:38 | 4 | `proof` | The local checks, and three cards: what the tests prove | Templates only, **nothing private.** |
| 1:48 | 14 | `close` | The lockup and Keryx's purpose over the aurora | keryx |

Act changes: a wipe into `runs`, a push from `runs` into `metrics`, a zoom through `private` into
`proof`.

## What it proves, and what it does not

- **Everything is the running system.** [`shots.ts`](shots.ts) signs in through the app's own
  OpenID Connect flow on a recording stage (`tools/video-record/`): the real API, worker and a
  PostgreSQL database made for this film. Off camera it sets the alert address to
  `miriam.okafor@keryx.example` (so there is personal data to leak), adds the nine stand-in
  sources, runs one collection, issues a key and sends four product requests: the articles list
  with `?region=toronto&limit=2`, one article, a missing article (404), and the list with no key
  (401). It waits one metric export (the stage exports every 5 s) and reads the collector.
- **The collector is a stand-in.** `tools/video-record/stage/telemetry.mjs` stands in for the
  operator's own (an OpenTelemetry Collector, for example): it receives OTLP over HTTP as protobuf
  from the product's own exporter, decodes it and keeps it. The stage sets the endpoint, the
  protocol and the export intervals through the `OTEL_*` variables; nothing in the product is
  changed. The sites are the stage's invented organizations under `.example`.
- **The pictures print what was recorded.** The waterfall is drawn from each span's recorded start
  offset and duration in [`facts.js`](facts.js); the metric points, the request spans, the log
  line, the trace ids and the eleven search counts are read from it. The host beside the slowest
  fetch is the source id's own (each id was returned when its source was added). Each healthy
  fetch takes about a second: the `robots.txt` request is spaced from the feed like any other
  request to its host; the slowest, `harvesthoops.example` (503), takes about four.
- **The two durations differ, and both are true.** `keryx.run.duration` (and "took 0m 14s" on Runs)
  counts from Run now; the trace covers the worker's execution after it picked the run up.
- **What the tests prove** (`TelemetryAcceptanceTests`, `RunTraceTests`, `RunMetricsTests`,
  `ConsumerMetricsTests`, `AccessRefusalTests`): a request's span carries the route template,
  method and status and nothing of the URL; a run is one trace with a span per stage and per
  source fetch; an unhandled exception is logged by its type and trace id, never its message or
  stack. On this machine `dotnet test` passes 1031 tests and `npm test` 617.
- Not filmed: an unhandled exception's log line. The running API has no way to make one throw on
  purpose (the tests use a test-only route), so the film shows the real log line of the refused
  request instead, and the exception line is proved by the test above. The film does not show an
  OTLP endpoint left unset (AC1's second half); a test proves that too.

## Build it again

From the repository root, with the backend, the stage hook and the admin app built
([`tools/video-record/README.md`](../../../tools/video-record/README.md)):

```shell
node tools/video-record/record.mjs docs/videos/25-operator-observes-the-system
.cache/video-venv/bin/python tools/video-audio/film_audio.py docs/videos/25-operator-observes-the-system
node tools/video-build/build.mjs docs/videos/25-operator-observes-the-system --crf 25
```
