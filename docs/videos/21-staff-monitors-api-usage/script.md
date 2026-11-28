# Journey 21 · Staff monitors API usage

The narration, scene by scene. `narration.json` is what the voice reads; this is the same text for a reader.

## hook

Staff see who calls the API, how much, how fast, and what fails.

## screen

Two products have keys. The API screen shows three tiles and a row for each product: three requests so far.

## traffic

Then real traffic: Christian Fitness sends two hundred and seventy requests over nine endpoints, Parish Bulletin sixty. Some are mistakes: a bad limit, an unknown id. And a key Keryx never issued is refused.

## flush

The API counts in memory and saves once a minute. Right after the traffic, the screen still reads three. At the next flush, all three hundred and thirty are saved.

## counted

Now the tiles read three hundred and thirty requests in twenty-four hours, a p ninety-five of thirty-one milliseconds, and no errors: the numbers the API serves.

## products

Each product has its own row: two hundred and seventy, and sixty, exactly what each sent. Their mistakes count as requests, not errors: only a server failure is an error. The unknown key counts for no one.

## stored

What is kept is a count per product per hour: no path, no query, no address.

## widths

On a phone the three tiles stay in one row, and each product reads as one line.

## proof

What the tests prove: only a server failure is an error, and a flush loses nothing.

## close

Keryx is a news aggregator for everything Christian and fitness (events, new organizations, churches and their news), primarily in Toronto and the GTA, and also around the world. It is an API first, with no public website: background workers search daily and add or update records, other products (such as Christian Fitness) call the API for what they publish, and staff use a small admin web app, strictly an admin UI, to see worker runs and run minor queries.
