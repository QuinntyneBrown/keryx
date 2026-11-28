# Journey 3 · Staff adds a source

The narration, scene by scene. `narration.json` is what the voice reads; this is the same text for a reader.

## hook

A new source is one dialog away, and Keryx tests it before it saves it.

## dialog

Add source opens a dialog: the type, the address, the organisation as it publishes its name, and its region.

## test

Leave the address, and Keryx fetches it once, as a run would: the robots file first, then the feed, naming itself on both. Four items found; three look relevant.

## saved

Add source saves it: one more row, checked on the next run.

## refused

When an address won't work, the dialog says why. Nothing there: not found. A site that asks robots to stay out: Keryx won't read it. And a name that points inside a private network gets no request at all.

## same

The same feed, written another way, is the same source: the list keeps one. And an entry that isn't an address is never sent.

## widths

On a phone the dialog is a sheet from the bottom, its actions in reach.

## proof

What the tests prove: every reason, every refusal, and that a test fetch stores nothing.

## close

Keryx is a news aggregator for everything Christian and fitness (events, new organizations, churches and their news), primarily in Toronto and the GTA, and also around the world. It is an API first, with no public website: background workers search daily and add or update records, other products (such as Christian Fitness) call the API for what they publish, and staff use a small admin web app, strictly an admin UI, to see worker runs and run minor queries.
