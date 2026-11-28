# Journey 6 · Worker scores and publishes

The narration, scene by scene. `narration.json` is what the voice reads; this is the same text for a reader.

## hook

Every item the worker collects is scored, then published, held or hidden.

## list

Articles shows all fourteen, each with its relevance and its status.

## rule

The rule reads Settings. An excluded word scores point one. Otherwise topics, up to three, weigh six tenths and place four tenths; with no topic, three tenths of place.

## worked

A runner's devotional matches three topics, but its source is global: point six eight, published. Two topics there make point four eight: held. And casino hides an item.

## three

Each status says why: held, below the publish threshold; hidden, below point four five.

## run

The run counts nine relevant, two held, three off-topic, publishes nine new articles, and warns about the source that held them.

## served

A product asking for every article gets nine back, not one held or hidden; and a held one, asked for by its id, is not found.

## widths

Narrow, each row stacks under its status; wider, the score has its own column.

## proof

What the tests prove: each decision, its reason, and what is served.

## close

Keryx is a news aggregator for everything Christian and fitness (events, new organizations, churches and their news), primarily in Toronto and the GTA, and also around the world. It is an API first, with no public website: background workers search daily and add or update records, other products (such as Christian Fitness) call the API for what they publish, and staff use a small admin web app, strictly an admin UI, to see worker runs and run minor queries.
