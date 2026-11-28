# Read calendar sources

## Overview

Churches and ministries publish their events as calendars in iCalendar (RFC 5545): The Events
Calendar, LiveWhale, Trumba and Localist all export one. Until this feature an event was made
only from an RSS item carrying the RSS 1.0 event module, which no real calendar publishes. This
feature reads a calendar as a source of its own kind, `ical`, so that Keryx collects real, dated
events ([ADR 0022](../../../adr/0022-calendars-are-a-source-kind-of-their-own.md)).

- **calendar** — `text/calendar` document: a `VCALENDAR` holding `VEVENT`, `VTIMEZONE` and
  other components, one property per content line
- **folded line** — content line continued on the next physical line, which starts with one
  space or tab
- **floating time** — date-time with neither `Z` nor a `TZID`, meaning the same wall-clock time
  wherever it is read
- **ended** — an event whose end (its `DTEND`, else its start) is at or before the clock's now;
  a floating time or a date counts as ended only once it has ended in every zone, that is, read
  at UTC−12

The feature has no endpoint of its own. A calendar is added, tested, edited and removed through
the endpoints of [Add a source](../add-source/README.md),
[Test a source fetch](../test-source-fetch/README.md) and
[Edit and remove a source](../edit-and-remove-source/README.md), with `kind` `ical`. It is
fetched under every rule of [Fetch respectfully and safely](../fetch-respectfully-and-safely/README.md),
and its items are ingested by [Ingest idempotently](../../collection/ingest-idempotently/README.md)
and [Store records](../../catalogue/store-records/README.md) without change.

## Description

**Domain (`Keryx.Domain`)**

- **`SourceKind.Ical`** — the kind, served as `ical`. Stored as that word, which fits the
  existing 16-character column, so no migration is needed.
- **`ItemUrl.Keyed(canonical, key)`** — the link of an item with no page of its own: the
  canonical link of the page it was published in, `#`, and its key escaped (RFC 3986 §3.5). Null
  past 2,048 characters. `ArticleIngestion` uses it for an item with a `Key`, so the identity of
  a calendar event without a `URL` is its source and its `UID`.

**Application (`Keryx.Application`)**

- **`SourceWords`** — maps `Ical` to and from `ical`, so the create, list, test and
  `/v1/sources` endpoints accept and serve it. Only `news_query` stays not creatable.
- **`CollectionPipeline.Fetchable`** — gains `Ical`, so every run fetches calendars.
- **`ItemEvent`** — unchanged in shape: the start and end as text and the place. A calendar's
  start is written as ISO 8601 with its offset for a zoned or UTC time, and without one for a
  floating time or a date, so `EventTime.From` gives it the region's zone exactly as an RSS item
  (L2-016 AC2).

**API (`Keryx.Api`)**

- **`ConsumerOpenApi`** — a schema transformer lists the kinds on `kind` of `PublicSourceDto`
  (`rss`, `ical`, `website`, `instagram`, `eventbrite`, `news_query`) and describes the list as
  one that may grow, so a product treats an unknown kind as another kind (L2-099 AC9, L2-025
  AC3).

**Infrastructure (`Keryx.Infrastructure`)**

- **`HttpSourceFetcher`** — expects `text/calendar` for `ical` and nothing else (L2-023 AC2).
  It hands a calendar's bounded octets to `CalendarParser.Decode`, which removes each fold (CRLF
  or LF, then a space or tab) before decoding: RFC 5545 folds at octets, so a fold may split a
  UTF-8 character, as ChurchSuite's export splits a no-break space (`C2` | fold | `A0`).
- **`FeedParser`** — chooses the parser by kind: `rss` as before, `ical` through
  `CalendarParser`. It takes `TimeProvider` to give the calendar parser its clock.
- **`CalendarParser`** — reads the bounded content (at most 5 MB, L2-023 AC1):
  - strips a byte-order mark, splits on CRLF or LF, and unfolds each line that starts with a
    space or tab into the one before it, dropping that one character;
  - requires the first line to be `BEGIN:VCALENDAR`, pairs each `BEGIN` with its `END`, and
    refuses nesting deeper than 8 (`MaxDepth`): any breach returns `null`, which the pipeline
    and the test fetch report as `invalid_content`;
  - reads the properties of a `VEVENT` only when it sits directly in a `VCALENDAR`; a
    `VTIMEZONE`, a `VALARM` inside an event, a `VTODO` or an `X-` component contributes nothing;
  - splits a content line into name, parameters and value at the first colon outside a quoted
    parameter value; the first occurrence of a property wins;
  - unescapes `TEXT` values (`\\` `\,` `\;` `\n` `\N`) and bounds them with `TextSanitizer` as
    the feed parser does: `SUMMARY` to 300 characters, `DESCRIPTION` to 2,000, `LOCATION` to
    200;
  - reads `DTSTART` and `DTEND` as `yyyyMMdd` (with or without `VALUE=DATE`) or
    `yyyyMMddTHHmmss` with an optional `Z`. A `TZID` (quotes removed) found by
    `TimeZoneInfo.TryFindSystemTimeZoneById` gives the offset, the autumn overlap taking its
    first occurrence and the spring gap the standard offset, as `EventTime` does; an unknown
    `TZID` is read as floating. A `VTIMEZONE` definition is never consulted;
  - skips an event with no readable `DTSTART`, with `STATUS:CANCELLED`, or that has ended, and
    counts none of them; rejects and counts under `rejected` an event whose `URL` is not `http`
    or `https`, or that has neither a `URL` nor a `UID` of 1 to 255 characters (`MaxUidLength`);
  - links an event with no `URL` to the calendar it was published in (the source's address,
    passed to `IFeedParser.Parse`) and sets the item's `Key` to its `UID`;
  - takes `CREATED` as the item's published time, and never `DTSTAMP` or `LAST-MODIFIED`, so the
    fingerprint of an unchanged event does not move between exports;
  - keeps the 200 events that start soonest.

**Out of scope**

- `RRULE`, `RDATE`, `EXDATE` and `RECURRENCE-ID` are not interpreted: an event is read at its own
  `DTSTART`. `DURATION` is not read: an event with no `DTEND` ends at its start.
- The event's own `TZID` is not served as its `time_zone`; the region's zone is, as for every
  event (L2-016).
- An event with its own `URL` is known by that link, as every item is (L2-009); its `UID` is not
  read.

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a level-1 (L1) requirement, cited by identifier. Their acceptance criteria are in [L2.md](../../../specs/L2.md).

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-099` | `L1-005` | Calendar sources — A source of kind `ical` is read as an iCalendar calendar; each event in it that has not ended is an item with a start, an end and a place. |
| `L2-001` | `L1-001` | Source record — the kinds gain `ical`. |
| `L2-023` | `L1-007` | Fetched content is untrusted — `text/calendar` is the type an `ical` source expects. |

## Diagrams

### Class structure

`FeedParser` hands an `ical` source's content to `CalendarParser`, which returns the same
`ParsedFeed` of `FeedItem`s and `ItemEvent`s that ingestion already reads.

![Class diagram for reading calendar sources](diagrams/class-structure.png)

### Behaviour — read a calendar source in a run

The fetcher accepts only `text/calendar`; the parser checks the calendar's structure, takes each
`VEVENT` that has not ended and has a web link, and hands them to ingestion unchanged.

![Sequence diagram for reading a calendar source](diagrams/sequence-read-calendar.png)
