# User journeys

The Settings percentage includes completed slices on `journey/18-change-settings` through `4b9f506`. The observability percentage follows the [operations estimate](estimates/operations.md). Journeys 26 to 31 are Dashboards (`L1-025`, `L2-100` to `L2-111`): requirements, mocks, design-system pages and [detailed designs](detailed-designs/dashboards/) are done; journeys 26 to 30 are built (`journey/26-open-dashboard` to `journey/30-named-dashboards`); journey 31 has no product code yet, so it stands at 0. Each Dashboards journey also meets `L2-109` to `L2-111` (states, every viewport by touch and keyboard, lazy loading and a stable heap) for what it adds.

| # | Name | Description | Effort (days) | Complete % |
|---|---|---|---|---|
| 1 | Scaffolding | Workspace, solution, database, migrations CLI, health checks, CI pipeline green | 5 | 100 |
| 2 | Staff signs in | Staff sign in through identity provider; non-staff refused | 4 | 100 |
| 3 | Staff adds a source | Staff add and test-fetch a feed, page or organizer | 4 | 100 |
| 4 | Worker collects on schedule | Scheduled run fetches every source safely through six pipeline stages | 8 | 100 |
| 5 | Worker ingests idempotently | Repeat runs change nothing; duplicates merge; provenance kept | 4 | 100 |
| 6 | Worker scores and publishes | Items scored for relevance, then published, held or hidden | 3 | 100 |
| 7 | Staff issues an API key | Staff create a scoped key shown once, and revoke it | 3 | 100 |
| 8 | Product reads articles | Consuming product lists and reads published articles with its key | 6 | 100 |
| 9 | Product reads events and organizations | Consuming product lists events, organizations and sources | 4 | 100 |
| 10 | Product reads reference data and status | Consuming product reads categories, regions and collection freshness | 2 | 100 |
| 11 | Staff reviews articles | Staff search, filter and open articles with provenance | 4 | 100 |
| 12 | Staff publishes or hides an article | Staff overrule the score, with Undo | 2 | 100 |
| 13 | Staff checks the Overview | Staff see last run, new articles, issues and next run | 4 | 100 |
| 14 | Staff reviews run history | Staff inspect each run's stages, counts and issues | 4 | 100 |
| 15 | Staff starts a collection now | Staff start a run on demand and follow it live | 2 | 100 |
| 16 | Staff retries failed sources | Staff refetch only a run's failed sources | 2 | 100 |
| 17 | Staff maintains sources | Staff see source health, edit and remove sources | 4 | 100 |
| 18 | Staff changes settings | Staff change schedule, scoring, geography, retention and alerts | 4 | 100 |
| 19 | Staff receives alerts | Staff e-mailed on failing sources, failed runs and daily digest | 3 | 100 |
| 20 | Staff mutes an issue | Staff silence a known issue, with Undo | 1 | 100 |
| 21 | Staff monitors API usage | Staff see traffic, latency, errors and per-product usage | 3 | 100 |
| 22 | Staff exports articles | Staff download filtered articles as CSV | 2 | 100 |
| 23 | Worker applies retention | Records past the retention period are deleted | 2 | 100 |
| 24 | Staff actions are audited | Every state-changing staff action is recorded | 2 | 100 |
| 25 | Operator observes the system | Traces, metrics and logs exported without private data | 2 | 100 |
| 26 | Staff opens their dashboard | Dashboards screen in the sidebar; first visit creates the default "My dashboard"; metric and latest-event cards load in the bento with loading, empty and error states | 6 | 100 |
| 27 | Staff sees events, articles and sources at a glance | Upcoming events, latest articles, source feed, failing sources and collection cards, each read from its own card data endpoint | 4 | 100 |
| 28 | Staff adds, configures and removes cards | Add card and Configure dialogs with validated settings; Remove with Undo; every change saved with a version and audited | 5 | 100 |
| 29 | Staff resizes and reorders cards | Edit layout with grips and resize corners, five sizes, Move earlier and later from the card menu and keyboard | 4 | 100 |
| 30 | Staff keeps named dashboards | Create, rename, delete, switch and set a default dashboard, within 20 per person; another person's dashboard is not found | 4 | 100 |
| 31 | Staff watches live cards | Live collection and run status update within 5 s while a run stores items, keep at most 50 items, and can be paused | 3 | 0 |
