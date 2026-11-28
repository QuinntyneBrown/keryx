# Journey 1 · Scaffolding

The narration, scene by scene. `narration.json` is what the voice reads; this is the same text for a reader.

## hook

Before any news, Keryx needs its parts, running and checked.

## parts

Five parts, one database: the admin app calls the API, the worker collects, and only the command line changes the schema.

## migrate

On a new database, migrate applies twenty five migrations. Seed adds fourteen regions, six categories, the settings and one source.

## again

Run them again: nothing added, nothing applied, every count the same.

## health

Live and ready answer one word, healthy, with no credential. The API and the worker both log that the database is ready.

## locked

Everything else needs a credential: the articles endpoint without a key answers 401, and so does the admin API, signed out.

## alive

Signed in, Overview says nothing has been collected yet, until the first run, on schedule or by Run now. Sources lists the seeded news query.

## ci

Every push and pull request runs CI: lint, format check, build, the critical browser paths, and the backend's acceptance tests.

## proof

What the tests prove: migrate and seed, run again, change nothing, and ready tells the truth.

## close

Keryx is a news aggregator for everything Christian and fitness (events, new organizations, churches and their news), primarily in Toronto and the GTA, and also around the world. It is an API first, with no public website: background workers search daily and add or update records, other products (such as Christian Fitness) call the API for what they publish, and staff use a small admin web app, strictly an admin UI, to see worker runs and run minor queries.
