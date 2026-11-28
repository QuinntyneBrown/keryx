// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4303",
 "api": "localhost:5203",
 "dialog": {
  "title": "Add a source",
  "description": "Keryx will check it on every scheduled run.",
  "types": [
   "RSS",
   "Website",
   "Instagram",
   "Eventbrite"
  ],
  "hint": "Paste a URL and Keryx runs a test fetch before anything is added."
 },
 "found": "Test fetch found 4 items — 3 look relevant.",
 "asked": [
  {
   "request": "GET https://redeemedrun.example/robots.txt",
   "status": 200,
   "userAgent": "Keryx/1.0.0 (+https://keryx.example/about)"
  },
  {
   "request": "GET https://redeemedrun.example/feed",
   "status": 200,
   "userAgent": "Keryx/1.0.0 (+https://keryx.example/about)"
  }
 ],
 "toast": {
  "title": "Source added",
  "text": "Redeemed Run Club will be checked on the next run."
 },
 "saved": {
  "id": "src_crlhmenc3cts",
  "kind": "rss",
  "address": "https://redeemedrun.example/feed",
  "organization": "Redeemed Run Club",
  "region": "toronto"
 },
 "reasons": {
  "404": "Test fetch found nothing at this address (not found).",
  "robots": "This site asks robots not to read this address, so Keryx won’t.",
  "unsafe": "Keryx can’t fetch this address: it isn’t on the public internet."
 },
 "requestsToThePrivateAddress": 0,
 "requestsToTheBlockedFeed": [
  "/robots.txt 200"
 ],
 "duplicate": "This source is already in the list.",
 "invalid": {
  "url": "Enter a full URL starting with https://, like https://lifepointfit.ca/events.",
  "organisation": "Enter the organisation’s name as it publishes it."
 }
};
