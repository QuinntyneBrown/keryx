# 0022. Calendars are a source kind of their own, read by a bounded parser

## Status

Accepted, 28 November 2026 (calendar sources, L2-099).

## Context

Until now an event was made only from an RSS item carrying the RSS 1.0 event module
(`ev:startdate`, `ev:location`). That module is a 2002 draft that no church calendar checked
publishes: The Events Calendar, LiveWhale, Trumba and Localist export iCalendar (RFC 5545)
instead. An example is Little Trinity Anglican Church in Toronto, whose calendar at
`https://littletrinity.org/events/?ical=1` answers `text/calendar` with one `VEVENT` per event
(`SUMMARY`, `DTSTART;TZID=America/Toronto`, `LOCATION`, `URL`) after `VTIMEZONE` blocks whose own
`DTSTART` lines are not events.

Two questions had to be settled.

**How is a calendar source represented?**

1. *The `rss` kind also reads a `text/calendar` response.* No new kind and no contract change.
   But a source's kind is what it is and so how it is read (`SourceKind`, L2-001): staff choose
   it, the Sources screen shows and filters by it, and the fetcher accepts only the content types
   the kind expects (L2-023 AC2). Reading the parser off the response's content type would make
   `rss` mean two formats, hide calendars from the kind filter, and let a feed address that starts
   answering `text/calendar` change format silently.
2. *A new kind, `ical`.* The kind says what the source is; the fetcher expects `text/calendar`
   for it and nothing else; the parser is chosen by kind as it is today. It adds one value to
   the `kind` that `/v1/sources` serves and to the admin app's Type choices and kind chips.

**Who parses iCalendar?**

1. *A library (Ical.Net).* It models all of RFC 5545, including recurrence expansion, and brings
   NodaTime with it. Keryx needs seven properties of one component, and the library gives no
   bound on what it builds from untrusted input.
2. *A parser of Keryx's own,* as `FeedParser` reads RSS with the framework's XML reader rather
   than a feed library: line unfolding, text unescaping, the `DTSTART`, `DTEND`, `SUMMARY`,
   `DESCRIPTION`, `LOCATION`, `URL`, `CREATED` and `STATUS` properties of `VEVENT`, zones by the
   platform's IANA database, and the bounds of L2-023.

## Decision

- **A calendar is a source of kind `ical`** (`SourceKind.Ical`). The fetcher accepts only
  `text/calendar` for it; any other type fails with `invalid_content`. It is collected by every
  run and can be added, tested, edited and removed like an `rss` source.
- **`CalendarParser`** (Infrastructure, behind `IFeedParser`) reads it: a bounded subset of RFC
  5545, described in [Read calendar sources](../detailed-designs/sources/read-calendar-sources/README.md).
  Each `VEVENT` that has not ended becomes a `FeedItem` with its `ItemEvent`, so ingestion,
  scoring, identity (source and URL), provenance and the region's zone apply unchanged.
- **No new package.** Recurrence rules are not expanded: an event is read at its own `DTSTART`.
  Most exporters write one `VEVENT` per occurrence, each with its own URL.
- **The `/v1` contract grows by one value, additively.** `/v1/sources` may now serve
  `kind: "ical"`. The OpenAPI document lists the kinds and says the list may grow, so a product
  treats an unknown kind as another kind rather than an error (L2-025 AC3). Before this change
  the Christian Fitness repository (`christian-fitness`, `main` at `171230c6`, and every local
  branch) was searched: it does not call the Keryx API yet, so nothing there reads `kind`.

## Consequences

- The admin app offers "iCalendar" in the Add a source dialog's Type choices and as a kind chip
  on Sources; the mocks change first (L2-062, L2-064).
- A calendar answered with `X-Robots-Tag: noindex` stores nothing (L2-080 AC4), as any other
  source would. Little Trinity's calendar is answered that way today (The Events Calendar sends
  the header with its export), so adding it fetches successfully and stores nothing until the
  church allows indexing.
- **An event with no page of its own is linked to the calendar it was published in.** Many
  calendars (ChurchSuite, Google Calendar's public export) give an event a `UID` but no `URL`.
  Keryx stores facts and a link to where they were published (L2-080); for such an event that
  place is the calendar itself, so its link is the source's address with the `UID` as a fragment
  (RFC 3986 §3.5: a part of that resource). Nothing is invented: the link opens what Keryx read.
  The fragment makes each event's link distinct, so identity (source and link, L2-009) is in
  effect source and `UID`, and a moved event is an update, not a new record. Links keep dropping
  fragments when canonicalized for every other item; only this composed link carries one.
  An event with neither a `URL` nor a `UID` has nothing to be known by and is rejected.
- A weekly series written as one `VEVENT` with an `RRULE` is read at its first occurrence and
  is skipped once that has ended. Expanding recurrences is a later change, and would revisit the
  package question.
