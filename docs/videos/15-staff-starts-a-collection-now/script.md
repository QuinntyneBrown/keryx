# Journey 15 · Staff starts a collection now

The narration, scene by scene. `narration.json` is what the voice reads; this is the same text for a reader.

## hook

Staff can start a collection whenever they want, and follow it as it runs.

## press

Run now sends one request. The API answers two oh two: the new run's id, and nine sources to check. The button reads Collecting, and a notice says the collection started.

## follow

On Runs, the new run is first. Every three seconds the screen reads it again: waiting, then seven of nine sources checked, then eight.

## wait

One kitchen's feed never answers. Keryx waits thirty seconds, three times, then records a time-out.

## again

A second window, opened before the run began, still offers Run now. Pressed, the API refuses: run in progress, with that run's id. The window simply shows the run, with no error.

## done

After one minute forty-two, the run ends with issues: sixteen new articles, five sources fine, four failed, one of them timed out.

## overview

Overview's last run card names the same run, and the API records its trigger: manual.

## widths

While it runs, the screen follows it from a phone to a desktop.

## proof

What the tests prove: one run at a time, even when two starts collide.

## close

Keryx is a news aggregator for everything Christian and fitness (events, new organizations, churches and their news), primarily in Toronto and the GTA, and also around the world. It is an API first, with no public website: background workers search daily and add or update records, other products (such as Christian Fitness) call the API for what they publish, and staff use a small admin web app, strictly an admin UI, to see worker runs and run minor queries.
