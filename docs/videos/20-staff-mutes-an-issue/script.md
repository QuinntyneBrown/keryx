# Journey 20 · Staff mutes an issue

The narration, scene by scene. `narration.json` is what the voice reads; this is the same text for a reader.

## hook

A problem Keryx already knows about can be muted, with Undo one press away.

## issues

The first run over nine sources finds four issues. Lakeshore's site asks robots to stay out: a known state.

## mute

Mute marks it muted, and a notice says it no longer raises alerts, with Undo. Open issues go from four to three.

## undo

Undo opens it again, four open. Staff mute it once more, and leave it.

## attention

On Overview, Needs attention drops Lakeshore: three open, not four. The Runs badge stays at three: it counts failing sources, not issues.

## quiet

Two more runs. The muted issue keeps counting, three runs in a row. Two alert e-mails go out, for the other failing sources. None for Lakeshore.

## unmute

A mute has no timer: it holds until staff unmute it. Unmuted, it is open again, and the next run alerts on it.

## over

When St. Brendan's recovers, its issue is over, and the Runs badge drops to two. Asked to mute that issue, the API says: issue closed.

## proof

What the tests prove: muted, still listed, and silent. And an issue that is over stays over.

## close

Keryx is a news aggregator for everything Christian and fitness (events, new organizations, churches and their news), primarily in Toronto and the GTA, and also around the world. It is an API first, with no public website: background workers search daily and add or update records, other products (such as Christian Fitness) call the API for what they publish, and staff use a small admin web app, strictly an admin UI, to see worker runs and run minor queries.
