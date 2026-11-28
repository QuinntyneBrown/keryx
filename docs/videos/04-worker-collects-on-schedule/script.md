# Journey 4 · Worker collects on schedule

The narration, scene by scene. `narration.json` is what the voice reads; this is the same text for a reader.

## hook

Nobody presses Run now. At the next slot, the worker collects every source by itself.

## slots

Runs start on a grid from midnight in Toronto: every one, three, six or twelve hours, or once a day. At six hours, the next is noon.

## clock

To film it without waiting, the stage's clock jumps to thirty seconds before noon. Nothing else is changed.

## started

At noon a run starts on its own, its trigger the schedule. Five seconds later, it is done.

## pipeline

Six stages, in order. Six of nine sources fetched. Nineteen items parsed. Fourteen relevant, two held, three off topic. One duplicate merged, one rejected. Eighteen new articles stored, thirteen published.

## polite

Each site is asked for its robots file first, by a client that names itself. Requests to a site come a second apart. A failing feed is tried again, one, then two seconds later.

## trouble

Three sites fail and the run goes on: not found, blocked by robots, refused three times. The intranet address was refused when added, and got no request.

## proof

What the tests prove: one run per slot, failures kept apart, robots obeyed.

## close

Keryx is a news aggregator for everything Christian and fitness (events, new organizations, churches and their news), primarily in Toronto and the GTA, and also around the world. It is an API first, with no public website: background workers search daily and add or update records, other products (such as Christian Fitness) call the API for what they publish, and staff use a small admin web app, strictly an admin UI, to see worker runs and run minor queries.
