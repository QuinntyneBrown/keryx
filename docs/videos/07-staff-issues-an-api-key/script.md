# Journey 7 · Staff issues an API key

The narration, scene by scene. `narration.json` is what the voice reads; this is the same text for a reader.

## hook

Each product reads Keryx with a key of its own, made and ended on one screen.

## dialog

New API key asks for the product's name and its scopes. With nothing entered, Create key sends nothing, and says why.

## created

Christian Fitness gets articles and events. The whole key appears this once, with Copy beside it.

## stored

Reload, and it's gone. The list shows its first twelve characters; the database keeps those and a hash, and no column holds the key.

## calls

Sent as a bearer token, the key reads two articles. The same name twice is refused. A second key, for articles only, asks for events: 403, insufficient scope.

## revoke

Revoke asks first: Christian Fitness made three requests in the last day, and it can't be undone. Confirmed, the row reads revoked. Its very next request gets 401, as does one with no key.

## widths

On a phone, each row keeps its key's first characters.

## proof

What the tests prove: shown once, stored as a hash, refused when revoked.

## close

Keryx is a news aggregator for everything Christian and fitness (events, new organizations, churches and their news), primarily in Toronto and the GTA, and also around the world. It is an API first, with no public website: background workers search daily and add or update records, other products (such as Christian Fitness) call the API for what they publish, and staff use a small admin web app, strictly an admin UI, to see worker runs and run minor queries.
