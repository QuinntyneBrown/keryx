# 0027. An issue card can carry a second link, in its foot, beside its run link

## Status

Accepted, 29 November 2026 (feature: card items link to their source). Settles decision 27 of
`L2.md` and amends the `issue-card` component of the design system.

## Context

L2-112 asks that every item a dashboard card lists link to the page its information came from.
A failing source on the Failing sources card is an `issue-card` (L2-045, decision 22), and the
whole issue card is one `<a>` to the run its issue last occurred in (L2-045 AC3); a muted issue's
card is a `<div>` leading nowhere. The source's own address is a second destination. HTML does not
allow one link inside another (interactive content cannot nest in `<a>`), and a screen reader or a
keyboard cannot reach a link nested in another reliably, so the source link cannot simply be put
inside the card.

A news query source has no site: its address is query text, and the Sources row menu already
offers it no "Open <host>" (L2-063 AC4). It still needs somewhere to lead.

Four ways were weighed:

- **Replace the run link with the source link.** It drops what Overview's issue card and the
  card already promise (L2-045 AC3), and staff lose the way to the failure's detail.
- **Put the source link outside the issue card, as a line of the dashboard card under it.** It
  keeps the issue card untouched, but the two links of one failing source then belong to two
  blocks, the link styles another block's space, and the next screen that shows an issue with
  its source would repeat the arrangement.
- **A menu on the card ("Open run", "Open site").** It hides both links behind a button and a
  second press, where the mocks draw a card staff read at a glance.
- **A second link in the issue card's own foot**, a sibling of the run link: the card becomes a
  `<div>` holding the run link and, after it, a foot with the source link. The run link keeps the
  whole card as its target through a stretched `::after` (the "block link" pattern of the
  Inclusive Components "Cards" chapter), so a click anywhere but the source link still opens the
  run, and the source link is raised above it.

## Decision

- **`IssueCard` takes an optional `site`** (`{ text, detail, href, external }`, where `detail`
  is what a screen reader hears after the words, ": Toronto church fitness"). Without it, the card is
  exactly as before, so Overview and Runs do not change. With it, the card is
  `<div class="issue-card">` holding `<a class="issue-card__main">` (its run, when it has one; a
  `<span>` otherwise) and `<div class="issue-card__foot">` with `<a class="issue-card__site">`.
  The two links are siblings in the reading and Tab order: the run first, then the source.
- **The run link stretches over the card.** `.issue-card` is `position: relative`;
  `.issue-card__main::after` covers it; `.issue-card__site` is `position: relative` with a higher
  `z-index`, so its own target wins. The card's hover border follows the run link's hover, and
  each link shows its own focus ring.
- **An external site** opens in a new tab with `rel="noopener noreferrer"`, an `external` icon and
  the visually hidden "(opens in a new tab)", named "Open <host>" as the Sources row menu names it.
  **A source with no site** ("Find in Sources") is an internal link to `/sources?kind=<kind>`,
  emitted through `navigate` for the app's router, as the run link is.
- **Each link's target is at least 44 × 44 px by a coarse pointer** (L2-110 AC4): the foot link
  is padded to the size; the run link's target is the card.

## Consequences

- The issue card stays one component (AGENTS.md: built once and reused); its design-system page,
  `components.css` and the Angular component change together, and its existing variants keep
  their markup, so Overview's specs and locators are untouched.
- A failing source shows a second line in its card; a Failing sources card at its default 2 rows
  shows one fewer source without scrolling, and scrolls to the rest (L2-110 AC7).
- `source_health` card data grows by `source_kind` and `site_url`, added fields only (L2-108).
- If an issue ever needs a third destination, the foot holds a list of links rather than one,
  and this ADR is amended.
