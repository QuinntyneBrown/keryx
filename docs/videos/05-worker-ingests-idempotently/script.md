# Journey 5 · Worker ingests idempotently

The narration, scene by scene. `narration.json` is what the voice reads; this is the same text for a reader.

## hook

Collect the same feeds again, and Keryx stores nothing twice.

## first

Run one: three sources, eleven items, eleven new articles.

## again

Run two: nothing changed at any site. Added zero, updated zero, unchanged eleven. The articles table holds eleven before, and eleven after.

## corrected

Then Temple Fit corrects one summary. Run three counts one update: the same article, the same first seen, a later last seen, and the new words.

## repost

A network reposts the 5K story, its link carrying tracking parameters. Without them, it is the same address: one duplicate, not a second article. And a link that is not a web address is rejected.

## provenance

The 5K stays one record, and its provenance names both sources, each with the address it read and when.

## ledger

The same headline at a new address merges into its story, and the provenance keeps both links. Run six changes nothing: zero duplicates. After the first run, only real changes count.

## proof

What the tests prove: reruns change nothing, tracking is ignored, and every record keeps its links.

## close

Keryx is a news aggregator for everything Christian and fitness (events, new organizations, churches and their news), primarily in Toronto and the GTA, and also around the world. It is an API first, with no public website: background workers search daily and add or update records, other products (such as Christian Fitness) call the API for what they publish, and staff use a small admin web app, strictly an admin UI, to see worker runs and run minor queries.
