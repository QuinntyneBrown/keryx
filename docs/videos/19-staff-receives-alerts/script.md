# Journey 19 · Staff receives alerts

The narration, scene by scene. `narration.json` is what the voice reads; this is the same text for a reader.

## hook

When something breaks, Keryx doesn't wait to be checked. It e-mails staff.

## address

In Settings, under Alerts, Miriam types her address and saves. A source alerts after three failed runs.

## streak

Nine sources, three runs, and three sites fail every time. The first two runs send nothing. The third sends one e-mail per failing source.

## mail

Plain text, to the alert address: the source, the reason, the streak, and a link to the run.

## failed

Now the database drops a run's connection. The run fails, its unfinished stages read not run, and one e-mail says so. None again about the failing sources.

## stopped

Then the worker is stopped in the middle of a run, and started again. It records that run as interrupted, and e-mails that too.

## digest

At eight each morning, Toronto time, comes a digest. With the stage clock moved to just before eight: two articles need review, their titles, and a link.

## widths

The Alerts section, from a phone to a wide screen.

## proof

What the tests prove: one e-mail per streak, one per failed run, and a digest only when articles wait.

## close

Keryx is a news aggregator for everything Christian and fitness (events, new organizations, churches and their news), primarily in Toronto and the GTA, and also around the world. It is an API first, with no public website: background workers search daily and add or update records, other products (such as Christian Fitness) call the API for what they publish, and staff use a small admin web app, strictly an admin UI, to see worker runs and run minor queries.
