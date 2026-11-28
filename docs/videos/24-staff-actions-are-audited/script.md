# Journey 24 · Staff actions are audited

The narration, scene by scene. `narration.json` is what the voice reads; this is the same text for a reader.

## hook

Every change staff make in Keryx is written down: who did it, what, to which record, and when.

## table

There is no audit screen and no audit endpoint. The record is one table, read here from the database: six columns, none for a key.

## add

Miriam adds a source in its dialog. One row appears: her subject id, source added, the source's id, and the time, in UTC.

## refused

The same feed again is refused with a conflict, and no row is written: the entry is saved with the change, or not at all.

## actions

Each action through a screen adds its own row: the source edited, a collection started with Run now, a held article published, an issue muted.

## settings

Saving settings writes the names of the fields changed: the alert address and the failure streak. The address itself is never stored.

## keys

A key created, then revoked, and a source removed: three more rows, each naming its record by id.

## trail

Twelve rows in all, one staff subject, and not one holds a key, an at sign, or a name.

## proof

What the tests prove: each action is audited once, and a refusal or a repeat is not.

## close

Keryx is a news aggregator for everything Christian and fitness (events, new organizations, churches and their news), primarily in Toronto and the GTA, and also around the world. It is an API first, with no public website: background workers search daily and add or update records, other products (such as Christian Fitness) call the API for what they publish, and staff use a small admin web app, strictly an admin UI, to see worker runs and run minor queries.
