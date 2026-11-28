# Journey 8 · Product reads articles

The narration, scene by scene. `narration.json` is what the voice reads; this is the same text for a reader.

## hook

Christian Fitness asks Keryx for articles with its own key, and is served only what is published.

## flow

Six sites, one run: thirteen published. Christian Fitness reads them at the articles endpoint, which the API's own document describes.

## pages

Three at a time, newest first. Each page hands back a cursor; five pages hold all thirteen, none twice, and the last cursor is null.

## filters

Filters narrow the list: Toronto, four. Races and challenges, four. One organisation, three. Both filters together, two.

## article

One article adds its tags, its event, and every source that reported it: two here, one record. Its link is the source's own page.

## cache

Each answer carries a tag, a private minute of cache, and its limit: 600 a minute. Send the tag back and the answer is 304, with no body. But a page with a cursor gets a new tag every time.

## refused

A wrong request gets a reason and a code to branch on: no key, a limit of five hundred, a made up cursor, and a key without the articles scope.

## served

Staff see thirteen published. An article held for review, or hidden, is simply not found.

## proof

What the tests prove: every page, every filter, every refusal.

## close

Keryx is a news aggregator for everything Christian and fitness (events, new organizations, churches and their news), primarily in Toronto and the GTA, and also around the world. It is an API first, with no public website: background workers search daily and add or update records, other products (such as Christian Fitness) call the API for what they publish, and staff use a small admin web app, strictly an admin UI, to see worker runs and run minor queries.
