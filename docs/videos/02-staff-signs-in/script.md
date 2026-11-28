# Journey 2 · Staff signs in

The narration, scene by scene. `narration.json` is what the voice reads; this is the same text for a reader.

## hook

Staff sign in with their organisation's account. Anyone else is turned away.

## signin

Signed out, every admin screen opens Sign in, and the admin API answers 401.

## provider

Sign in hands the browser to the identity provider, with a state, a nonce and a code challenge. On this stage, a stand-in offers two invented people.

## landed

Miriam Okafor is on the staff list, so she lands on Overview, her name and role in the sidebar. Her session is one cookie no script can read.

## deeplink

A link to Runs, opened signed out, waits through sign-in and lands on Runs.

## refused

Daniel Reyes is not on the list. The API answers 403, not staff, and the app shows Access denied, with no navigation.

## signout

Sign out, in Settings under Account, ends the session on the server. The admin API answers 401, and Back shows plain Sign in.

## widths

From a phone to a desktop, Sign in is the same card, its button in reach.

## proof

What the tests prove: the challenge, the cookie, the refusal, and the hour a session may sit idle.

## close

Keryx is a news aggregator for everything Christian and fitness (events, new organizations, churches and their news), primarily in Toronto and the GTA, and also around the world. It is an API first, with no public website: background workers search daily and add or update records, other products (such as Christian Fitness) call the API for what they publish, and staff use a small admin web app, strictly an admin UI, to see worker runs and run minor queries.
