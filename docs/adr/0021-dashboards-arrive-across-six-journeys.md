# 0021. Dashboards arrive across six journeys: cards whose type is not built yet, and the header's actions

## Status

Accepted, 28 November 2026 (journey 26, staff opens their dashboard). Amended 28 November 2026
(journey 27, staff sees events, articles and sources at a glance): see "Journey 27" below.
Amended 28 November 2026 (journey 28, staff adds, configures and removes cards): see "Journey
28" below. Amended 29 November 2026 (journey 29, staff resizes and reorders cards): see "Journey
29" below. Amended 29 November 2026 (journey 30) and 29 November 2026 (journey 31, staff watches
live cards): see "Journey 30" and "Journey 31" below.

## Context

Journey 26 opens the Dashboards screen. On a staff member's first visit the API creates "My
dashboard", the nine cards of L2-100 AC2. Journey 26 builds the data of two card types, `metric`
and `latest_event`; the other five on that dashboard arrive later: `events_list`, `run_status` and
`source_health` in journey 27, `live_feed` in journey 31 (and `latest_articles` and
`source_feed`, which the default does not use, in journey 27).

The page header of L2-100 AC6 holds the switcher (journey 30), "Add card" (journey 28), "Edit
layout" (journey 29) and the More menu (journey 30). Each card's options button (L2-110 AC3)
opens a menu of Configure and Remove (journey 28) and the sizes and moves (journey 29). The
empty state of L2-109 AC2 offers "Add card". The header's "Saving…" and "Saved" (L2-105 AC1)
report saves, which journey 28 makes first.

ADR 0006 settled the same question for the shell: a navigation link arrives with its screen,
because a link to a screen that does not exist leads every press to Not found. ADR 0008 split
the Sources screen across two journeys and said what the first one showed. Journey 12 learned
that a control whose behaviour comes in a later slice should arrive with it, not before.

## Decision

- **A card whose type is not built yet keeps its place and says so.** It renders its frame: its
  title (made from its type and settings), its saved size and its place in the order, so the
  bento has its final shape and reading order from the first visit and nothing moves when the
  type arrives. Its body is the card state "Not available yet" with "This card's data arrives
  in an update to Keryx Admin." No journey number, no date and no promise beyond that.
- **No data is requested for it.** The admin app knows the card types it can draw; for any other
  type `CardHost` shows the state above and sends nothing. The API answers a data request for a
  type with no reader yet with `501` ProblemDetails, code `card_type_unavailable`, so a client
  that asks anyway gets a code, never an empty answer that reads as "nothing to show".
- **The header's actions, the switcher and the card options button are absent, not disabled,
  until the journey that gives them their behaviour.** A disabled control must say why it is
  disabled and what would enable it; here nothing a staff member does would. The header shows
  the caption "Dashboards", the name as the heading and the "Default" badge. The empty state
  shows its title and text without "Add card". "Saving…" and "Saved" arrive with the first save.
  The not-found state's text ends "Dashboards belong to the staff member who made them."; its
  second sentence, "Yours are listed in the switcher.", returns with the switcher.
- **Each later journey removes its part of this stand-in**: journey 27 the five types it builds,
  journey 28 "Add card" (header and empty state), the options button and the save status,
  journey 29 "Edit layout", journey 30 the switcher, More and the not-found state's sentence about
  the switcher, journey 31 `live_feed`. When the
  last type has a reader, `card_type_unavailable` and the "Not available yet" state are removed.

## Consequences

- L2-100 AC6, L2-109 AC2's "Add card" and L2-110 AC2 and AC3's options button are met when
  journeys 28 to 30 land; journey 26 meets the rest of each.
- The mock `pages/dashboards/unavailable.html` shows the screen as journey 26 ships it.
- `card_type_unavailable` is in the admin OpenAPI document (ADR 0019) while it can be answered;
  the admin API is not a product contract, so removing it later breaks no consumer.

## Journey 27

- **Five more types are built.** `events_list`, `latest_articles`, `run_status`, `source_feed` and
  `source_health` each have a reader and a view module, so each shows its data, its empty state
  and its error. `live_feed` is now the only type that reads "Not available yet" and requests
  nothing; the API answers `card_type_unavailable` for it alone until journey 31.
- **"Configure card" waits for its dialog.** A `source_feed` card whose source was removed reads
  "This card's source was removed" / "Pick another source, or remove the card." (L2-102 AC6). Its
  "Configure card" button opens the Configure card dialog, which journey 28 builds, so until then
  the state shows its title and text without the button, as "Add card" is absent from the empty
  state. The other cards are unaffected.
- **A failing source's issue opens its run.** The `source_health` card's issues are the Overview
  issue cards (L2-045 AC3): each leads to the run it last occurred in, a navigation that exists
  already, so it arrives now.

## Journey 28

- **"Add card", the card menu and the save status arrive.** The header shows "Add card" while a
  dashboard is shown (not while it loads, fails or is not found), and so does the empty state.
  Each card's options button, "Options for <title>", opens a menu of "Configure…" and "Remove";
  the five sizes, and "Move earlier" and "Move later" in edit mode, join it in journey 29 with
  "Edit layout". Beside the "Default" badge, a status reads "Saved", or "Saving…" while a change
  is on its way (L2-105 AC1).
- **A removed source's "Configure card" arrives.** The `source_feed` card whose source was
  removed shows "Configure card", which opens the Configure card dialog on that card.
- **Still absent**: "Edit layout" (journey 29), and the switcher, "More" and the not-found
  state's sentence about the switcher (journey 30).

## Journey 29

- **"Edit layout", the sizes and the moves arrive.** The header shows "Edit layout" after "Add
  card" while a dashboard is shown; pressed, it reads "Done" with `aria-pressed="true"`. Each
  card's menu gains the five sizes, and in edit mode "Move earlier" and "Move later".
- **Still absent**: the switcher, "More" and the not-found state's sentence about the switcher
  (journey 30).

## Journey 30

- **The switcher, "More" and the not-found sentence arrive.** The switcher leads the header's
  actions whenever the person's list of dashboards has been read: on a dashboard, while one
  loads, after the page error and on the not-found state, where it reads "Your dashboards" and
  none is checked. "More actions for <name>" follows "Edit layout" while a dashboard is shown.
  The not-found state's text reads "Dashboards belong to the staff member who made them. Yours
  are listed in the switcher." again.
- **Still absent**: `live_feed`'s data (journey 31).

## Journey 31

- **`live_feed`, the last type, is built.** Every card type has a reader and a view module, so,
  as the decision above said, `card_type_unavailable` and the "Not available yet" state are
  removed: the API no longer answers `501` for any type, the admin OpenAPI document no longer
  lists it, `DashCard` has no `unavailable` body, and the mock `pages/dashboards/unavailable.html`
  is removed with its state on the design system's Dash card page (replaced there by "Paused").
- **Nothing on the Dashboards screen is a stand-in any more.**
