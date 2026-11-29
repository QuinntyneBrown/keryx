# 0026. The live feed reads its 50 newest items, each at the time it was staged

## Status

Accepted, 29 November 2026 (journey 31, staff watches live cards). Amends the consequences of
[ADR 0016](0016-live-dashboard-cards-poll-the-card-data-endpoint.md) and settles the two gaps
the Live cards design carried.

## Context

A live card is read again through the card-data endpoint, whose request carries no query of its
own: the server reads the card's saved settings (L2-106 AC1, decision 18). L2-106 AC5 bounded
every list card's answer to 10 items, and ADR 0016 accepted that "when more than 10 items are
stored between two reads, the feed shows the newest 10". L2-107 AC1 asks that every item a
running collection stores appear on the feed, and AC2 that the feed hold its 50 newest. A run
stores one source's items in one save, and a source can publish dozens, so 10 per 3-second read
loses items the card should hold.

The publish stage collected every new article and event with the run's start time, and the
staged rows, which are the only record of when each item was stored, are removed when it
publishes. After a run, every item of that run would read the same time, while the mocks show
each its own (6:01 to 6:03 AM).

Three ways were weighed for the first gap:

- **A cursor** (`?after=<key>`): each read returns what was stored since the last item held. It
  sends the least, but it is a query of the client's own against L2-106 AC1, it needs a second
  shape of answer for the first read and for the read after a run publishes (the staged rows and
  their ids are gone), and a client that lost its place must read from the start anyway.
- **Keep 10, poll faster**: a shorter interval narrows the gap but never closes it, and doubles
  the requests ADR 0016 counted.
- **Answer the 50 newest**: the card holds 50 (L2-107 AC2), so an answer of the 50 newest holds
  everything the card would keep, however many arrived since the last read. Anything older than
  the 50 newest is what the card releases anyway.

## Decision

- **A `live_feed` read returns its 50 newest items** (`FEED_MAX`), newest first, filtered by its
  Show setting: during a run, the run's newly added staged items by `StagedAt`; otherwise, the
  articles and events the last finished collection run first collected. The request is unchanged
  and carries no query. L2-106 AC5 names the live feed's bound.
- **Each item has a stable `key`**, a hash of its canonical link, the same in its staged and its
  published form, so the client merges answers without duplicates (`mergeFeed`).
- **`StagedArticle.StagedAt`** is the store stage's time for each row, from `TimeProvider`. The
  migration `StagedArticleStagedAt` adds the column and gives the rows of a run still staged its
  start. The publish stage creates and sees each record at its row's `StagedAt`, not the run's
  start: an article's `CollectedAt` and every provenance entry's first and last seen are when the
  item was stored, so each item keeps its own time after the run.

## Consequences

- One `live_feed` read is at most 50 short items (a title, a source name, a time and a key):
  about 12 KB every 3 seconds while a card is watched, and nothing while it is paused, hidden or
  out of view. L2-112 adds each item's `url`, the link it was fetched from, which a staged row
  already carries (`StagedArticle.Url`), so a staged item links to its page before it is
  published: about 17 KB a read.
- A card that misses reads (paused, hidden, out of view) catches up with one read on return.
- `CollectedAt`, `listed_at` (for an item without a published date) and provenance times move
  from the run's start to within the run's own minutes. The consumer API serves `collected_at`
  with the same meaning, "when Keryx first collected it", so no field changes; Christian Fitness
  reads none of these times (checked against its repository). The 24-hour metrics and retention
  compare these times over hours and days, so their counts do not change in practice.
- A cursor remains the better choice if a feed ever holds far more than 50 items; this ADR is
  then superseded.
