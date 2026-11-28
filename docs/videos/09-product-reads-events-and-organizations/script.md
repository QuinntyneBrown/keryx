# Journey 9 · Product reads events and organizations

The narration, scene by scene. `narration.json` is what the voice reads; this is the same text for a reader.

## hook

Another product asks Keryx what is coming up, and who is behind it.

## flow

There is no screen for this. Christian Fitness sends its key to the API, and reads three lists.

## events

The events list holds only what is still to come, soonest first: the youth clinic, the Redeemer 5K, then Ride for Refuge. Each with its start in UTC, its zone, its place and organization.

## published

The club's feed says eight in the morning, Toronto time. Keryx serves 13:00 UTC.

## filters

A product can narrow the list. A range of dates leaves only the 5K. Oakville, or Covenant Cycling's id, leaves its two events. And a fun run held three days ago is stored, and readable by its id, but never listed as coming up.

## organizations

Organizations come once each, by name, with a kind read from the name: a club, a gym, a church. A name with none of those words is other.

## sources

Sources come with four fields only: never their health, their address, or a query's words.

## scope

A key that may read only articles is refused here, and told which scope it lacks.

## proof

What the tests prove: upcoming events only, four public fields, and a scope for each list.

## close

Keryx is a news aggregator for everything Christian and fitness (events, new organizations, churches and their news), primarily in Toronto and the GTA, and also around the world. It is an API first, with no public website: background workers search daily and add or update records, other products (such as Christian Fitness) call the API for what they publish, and staff use a small admin web app, strictly an admin UI, to see worker runs and run minor queries.
