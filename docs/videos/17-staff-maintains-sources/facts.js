// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4317",
 "api": "localhost:5217",
 "run": {
  "outcome": "completed_with_issues",
  "added": 18
 },
 "header": "10 sources across the GTA · 3 failing · 1 need a look",
 "caption": "Sources, failing first",
 "columns": [
  "Source",
  "Health",
  "Region",
  "Articles · 30d",
  "Last fetched",
  "Actions"
 ],
 "rows": [
  {
   "name": "Harvest Hoops League",
   "address": "RSS: harvesthoops.example/feed",
   "health": "Failing: Refused",
   "region": "Pickering",
   "articles": "0",
   "lastFetched": "Today, 8:35 AM"
  },
  {
   "name": "Lakeshore Wellness Collective",
   "address": "RSS: lakeshorewellness.example/feed",
   "health": "Failing: Blocked by robots.txt",
   "region": "Ajax",
   "articles": "0",
   "lastFetched": "Today, 8:35 AM"
  },
  {
   "name": "St. Brendan's Parish Athletics",
   "address": "RSS: stbrendans.example/athletics/feed",
   "health": "Failing: 404 Not Found",
   "region": "Vaughan",
   "articles": "0",
   "lastFetched": "Today, 8:35 AM"
  },
  {
   "name": "Faith & Fitness Weekly",
   "address": "RSS: faithfitnessweekly.example/rss",
   "health": "Needs a look: 2 held for review",
   "region": "Global",
   "articles": "4",
   "lastFetched": "Today, 8:35 AM"
  },
  {
   "name": "Covenant Cycling",
   "address": "RSS: covenantcycling.example/feed",
   "health": "Healthy",
   "region": "Oakville",
   "articles": "3",
   "lastFetched": "Today, 8:35 AM"
  },
  {
   "name": "Redeemed Run Club",
   "address": "RSS: redeemedrun.example/feed",
   "health": "Healthy",
   "region": "Toronto",
   "articles": "4",
   "lastFetched": "Today, 8:35 AM"
  },
  {
   "name": "Shepherd's Table Kitchen",
   "address": "RSS: shepherdstable.example/feed",
   "health": "Healthy",
   "region": "Markham",
   "articles": "2",
   "lastFetched": "Today, 8:35 AM"
  },
  {
   "name": "Temple Fit Studio",
   "address": "RSS: templefit.example/news/rss.xml",
   "health": "Healthy",
   "region": "Mississauga",
   "articles": "4",
   "lastFetched": "Today, 8:35 AM"
  },
  {
   "name": "Toronto church fitness",
   "address": "News query: \"church\" AND (fitness OR run) near:Toronto",
   "health": "Healthy",
   "region": "Greater Toronto Area",
   "articles": "0",
   "lastFetched": "Not yet"
  },
  {
   "name": "Toronto Church Sports Network",
   "address": "RSS: tcsn.example/feed",
   "health": "Healthy",
   "region": "Toronto",
   "articles": "2",
   "lastFetched": "Today, 8:35 AM"
  }
 ],
 "range": "Showing 1–10 of 10 sources, failing first.",
 "chips": [
  "All",
  "RSS",
  "Website",
  "Instagram",
  "Eventbrite",
  "News query"
 ],
 "kinds": {
  "News query": {
   "url": "?kind=news_query",
   "rows": 1,
   "range": "Showing 1–1 of 1 news query source, failing first.",
   "names": [
    "Toronto church fitness"
   ]
  },
  "Eventbrite": {
   "url": "?kind=eventbrite",
   "title": "No Eventbrite sources",
   "text": "None of the 10 sources is an Eventbrite organiser. Show every type, or add one.",
   "actions": [
    "Show all types",
    "Add source"
   ]
  },
  "RSS": {
   "url": "?kind=rss",
   "rows": 9,
   "range": "Showing 1–9 of 9 RSS sources, failing first."
  }
 },
 "menu": {
  "button": "Actions for Redeemed Run Club",
  "items": [
   "Edit source",
   "Test fetch now",
   "Open redeemedrun.example\n(opens in a new tab)",
   "Remove source"
  ],
  "focused": "Edit source"
 },
 "testFetch": {
  "healthy": {
   "title": "Tested Redeemed Run Club",
   "text": "Test fetch found 4 items — 3 look relevant."
  },
  "failing": {
   "title": "Tested St. Brendan's Parish Athletics",
   "text": "Test fetch found nothing at this address (not found). Its health changes when a run fetches it."
  },
  "healthBefore": "Failing: 404 Not Found",
  "healthAfter": "Failing: 404 Not Found"
 },
 "testRequests": [
  "redeemedrun.example/robots.txt 200",
  "redeemedrun.example/feed 200",
  "stbrendans.example/robots.txt 200",
  "stbrendans.example/athletics/feed 404"
 ],
 "edit": {
  "opened": {
   "title": "Edit source",
   "description": "Changes apply from the next scheduled run.",
   "alertTitle": "Last fetch failed today at 8:35 AM",
   "alert": "Last fetch failed today at 8:35 AM GET https://harvesthoops.example/feed → Refused. Check the address below.",
   "url": "https://harvesthoops.example/feed",
   "organisation": "Harvest Hoops League",
   "region": "Pickering"
  },
  "saved": {
   "title": "Source saved",
   "text": "The site refused the test fetch. Changes apply from the next scheduled run."
  },
  "row": {
   "name": "Harvest Hoops League Pickering",
   "address": "RSS: harvesthoops.example/feed",
   "health": "Failing: Refused",
   "region": "Pickering",
   "articles": "0",
   "lastFetched": "Today, 8:35 AM"
  },
  "stored": {
   "organization": "Harvest Hoops League Pickering",
   "region": "pickering"
  }
 },
 "back": {
  "test": {
   "title": "Tested St. Brendan's Parish Athletics",
   "text": "Test fetch found 1 item — 1 looks relevant."
  },
  "healthAfterTest": "Failing: 404 Not Found",
  "run": "completed_with_issues",
  "row": {
   "name": "St. Brendan's Parish Athletics",
   "address": "RSS: stbrendans.example/athletics/feed",
   "health": "Healthy",
   "region": "Vaughan",
   "articles": "1",
   "lastFetched": "Today, 8:35 AM"
  },
  "header": "10 sources across the GTA · 2 failing · 1 need a look"
 },
 "remove": {
  "id": "src_7g7e35gg26oc",
  "before": {
   "header": "10 sources across the GTA · 2 failing · 1 need a look",
   "rows": 10,
   "range": "Showing 1–10 of 10 sources, failing first.",
   "sources": [
    "10",
    "0"
   ],
   "articles": 4
  },
  "asked": {
   "title": "Remove Temple Fit Studio?",
   "description": "Keryx stops checking templefit.example/news/rss.xml.",
   "text": "The 4 articles already collected from this source stay in the database and in the API, each with its link back to the source. You can add the source again later.",
   "focused": "Cancel",
   "confirm": "Remove source"
  },
  "gone": {
   "toast": {
    "title": "Source removed",
    "text": "Temple Fit Studio is no longer checked. Its articles stay in Keryx."
   },
   "action": "Undo",
   "header": "9 sources across the GTA · 2 failing · 1 need a look",
   "rows": 9,
   "range": "Showing 1–9 of 9 sources, failing first.",
   "listed": 0,
   "sources": [
    "9",
    "1"
   ],
   "removedAt": true,
   "articles": 4
  },
  "restored": {
   "header": "10 sources across the GTA · 2 failing · 1 need a look",
   "rows": 10,
   "range": "Showing 1–10 of 10 sources, failing first.",
   "sources": [
    "10",
    "0"
   ],
   "removedAt": "null",
   "articles": 4,
   "toasts": 0,
   "row": {
    "name": "Temple Fit Studio",
    "address": "RSS: templefit.example/news/rss.xml",
    "health": "Healthy",
    "region": "Mississauga",
    "articles": "4",
    "lastFetched": "Today, 8:35 AM"
   }
  }
 },
 "scroll": 1440
};
