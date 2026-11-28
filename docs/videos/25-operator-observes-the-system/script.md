# Journey 25 · Operator observes the system

The narration, scene by scene. `narration.json` is what the voice reads; this is the same text for a reader.

## hook

Keryx shows an operator what it is doing, and nothing private.

## exported

The API and the worker send traces, metrics and logs over OTLP to the operator's collector: here, a stand-in.

## trace

One collection run is one trace. Under it, a span per stage: five stages stream together, then publish. Under fetch, a span per source, named by its id, not its address. The slow one stands out.

## runs

It is the run staff see on Runs: eighteen new, three sources failed.

## metrics

Metrics count each run: its duration by outcome; items added, updated and unchanged; sources failed; and every fetch's time, by source id.

## requests

A product's requests are measured by route template and client. Asked without a key, the answer's trace id is the trace of its span and its warning.

## private

Then search all of it: the alert address, the key and its prefix, the query string, a title, the cookie. Not one match.

## proof

What the tests prove: route templates, one trace per run, and no secret in any line.

## close

Keryx is a news aggregator for everything Christian and fitness (events, new organizations, churches and their news), primarily in Toronto and the GTA, and also around the world. It is an API first, with no public website: background workers search daily and add or update records, other products (such as Christian Fitness) call the API for what they publish, and staff use a small admin web app, strictly an admin UI, to see worker runs and run minor queries.
