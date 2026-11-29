# Journey 27 · Staff sees events, articles and sources at a glance

The narration, scene by scene. `narration.json` is what the voice reads; this is the same text for a reader.

## hook

At a glance: what's coming up, what's new, and what's failing.

## events

Before a run, Upcoming events finds nothing in the next seven days. After it: a hill run in Toronto, Thursday at eight thirty.

## articles

Latest articles shows the five newest, each with its status, organization, region and age, of twenty stored. The wheel scrolls the card to the fifth.

## sources

Failing sources names each one with its open issue: a feed that's gone, and two that turned Keryx away; the wheel brings the third into view. Collection reads the last run, and the next at six.

## feed

A source feed card shows one source's newest items. Each title is plain text, and links only to a web address.

## removed

Remove that source, and only its card changes: it says the source was removed, and offers Configure card.

## proof

What the tests prove: each card reads its own data, bounded, and says why when it is empty.

## close

Keryx is a news aggregator for everything Christian and fitness (events, new organizations, churches and their news), primarily in Toronto and the GTA, and also around the world. It is an API first, with no public website: background workers search daily and add or update records, other products (such as Christian Fitness) call the API for what they publish, and staff use a small admin web app, strictly an admin UI, to see worker runs and run minor queries.
