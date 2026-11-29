// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4328",
 "api": "localhost:5228",
 "run": {
  "id": "run_hjkxqmm6s3ro",
  "outcome": "completed_with_issues",
  "added": 18
 },
 "dashboard": {
  "path": "/dashboards/dsh_d3xs47qffef5",
  "heading": "My dashboard",
  "titles": [
   "Next event",
   "New articles · 24 hours",
   "Needs review",
   "Collection",
   "Upcoming events · 7 days",
   "Live collection",
   "Failing sources",
   "Upcoming events · 30 days",
   "API requests · 24 hours"
  ],
  "sizes": [
   "large",
   "small",
   "small",
   "wide",
   "tall",
   "tall",
   "wide",
   "small",
   "small"
  ]
 },
 "version0": "1",
 "addTypes": {
  "title": "Add a card",
  "description": "Choose what the card shows on My dashboard.",
  "names": [
   "Latest event",
   "Upcoming events",
   "Metric",
   "Latest articles",
   "Collection",
   "Live collection",
   "Source feed",
   "Failing sources"
  ],
  "lines": [
   "One event: the next to start, or the newest collected.",
   "Events in the next 7, 30 or 90 days, soonest first.",
   "One number for a window, and its change on the window before.",
   "The newest articles, by status, region or category.",
   "The last collection run, or the one running now.",
   "Each article and event as a running collection stores it.",
   "One source’s newest items.",
   "Sources that are failing, with the open issue on each."
  ],
  "actions": [
   "Cancel",
   "Next"
  ]
 },
 "addSettings": {
  "title": "Add a card · Latest articles",
  "description": "The newest articles, by status, region or category.",
  "labels": [
   "Title",
   "Number of articles",
   "Status",
   "Region",
   "Category"
  ],
  "options": {
   "Number of articles": [
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "10"
   ],
   "Status": [
    "Any status",
    "Needs review",
    "Published",
    "Hidden"
   ],
   "Region": [
    "Any region",
    "Toronto",
    "Scarborough",
    "Mississauga",
    "Brampton",
    "Markham",
    "Vaughan",
    "Oakville",
    "Richmond Hill",
    "Pickering",
    "Ajax",
    "Greater Toronto Area",
    "Ontario",
    "Canada",
    "Global"
   ],
   "Category": [
    "Any category",
    "Events",
    "Races & Challenges",
    "Gyms & Studios",
    "Ministry Programs",
    "Nutrition",
    "Faith & Wellness"
   ]
  },
  "values": {
   "Number of articles": "5",
   "Status": "Any status",
   "Region": "Any region",
   "Category": "Any category"
  },
  "help": "Optional. Left blank, the card is called “Latest articles”.",
  "sizes": [
   "Small 1 × 1",
   "Wide 2 × 1",
   "Tall 1 × 2",
   "Large 2 × 2",
   "Full width 4 × 1"
  ],
  "checkedSize": "Small 1 × 1",
  "actions": [
   "Back",
   "Add card"
  ]
 },
 "addChosen": {
  "help": "Optional. Left blank, the card is called “Latest articles · Needs review”."
 },
 "added": {
  "focused": "Latest articles · Needs review",
  "isHeading": true,
  "count": 10,
  "last": "Latest articles · Needs review",
  "size": "wide",
  "items": [
   "How one church built a wellness habit that lasts (opens in a new tab)",
   "Why strength training belongs in your faith routine (opens in a new tab)"
  ],
  "save": {
   "method": "POST",
   "path": "/admin/v1/dashboards/dsh_d3xs47qffef5/cards",
   "ifMatch": "\"1\"",
   "status": 201,
   "etag": "\"2\"",
   "code": null
  },
  "readsAfter": [
   "crd_cdj52lv43fnj",
   "crd_64jtppziaofu",
   "crd_jsvv4bhautfi",
   "crd_3q4jk6mktw7h",
   "crd_57orzyfl4n2f"
  ]
 },
 "before": {
  "state": "No upcoming events in the next 7 days Events show here as Keryx collects them from its sources."
 },
 "menu": [
  "Configure…",
  "Small",
  "Wide",
  "Tall",
  "Large",
  "Full width",
  "Remove"
 ],
 "configure": {
  "title": "Configure “Upcoming events · 7 days”",
  "description": "Changes apply to this card only; only its data is read again.",
  "actions": [
   "Cancel",
   "Save card"
  ]
 },
 "configured": {
  "focused": "Upcoming events · 90 days",
  "items": [
   "Youth cycling clinic teaches road safety (opens in a new tab)",
   "Redeemer 5K returns to the Toronto waterfront (opens in a new tab)",
   "Ride for Refuge: a 50 km charity challenge through Oakville (opens in a new tab)"
  ],
  "metas": [
   "Fri, Dec 11 · 10:00 AM · Bronte Athletic Park, Oakville",
   "Sun, Dec 20 · 8:00 AM · Sunnyside Park, Toronto",
   "Sun, Jan 3, 2027 · 9:00 AM · Coronation Park, Oakville"
  ],
  "save": {
   "method": "PATCH",
   "path": "/admin/v1/dashboards/dsh_d3xs47qffef5/cards/crd_46n2gykd55cs",
   "ifMatch": "\"2\"",
   "status": 200,
   "etag": "\"3\"",
   "code": null
  },
  "readsAfter": [
   "crd_46n2gykd55cs"
  ],
  "cardId": "crd_46n2gykd55cs",
  "cards": 10
 },
 "removedFocus": "Needs review",
 "removed": {
  "title": "Card removed",
  "text": "New articles · 24 hours was removed from My dashboard.",
  "action": "Undo",
  "count": 9,
  "place": 2,
  "save": {
   "method": "DELETE",
   "path": "/admin/v1/dashboards/dsh_d3xs47qffef5/cards/crd_56gotok53gpi",
   "ifMatch": "\"3\"",
   "status": 200,
   "etag": "\"4\"",
   "code": null
  }
 },
 "undone": {
  "place": 2,
  "count": 10,
  "save": {
   "method": "POST",
   "path": "/admin/v1/dashboards/dsh_d3xs47qffef5/cards",
   "ifMatch": "\"4\"",
   "status": 201,
   "etag": "\"5\"",
   "code": null
  },
  "status": [
   "Saved",
   "Saving…",
   "Saved",
   "Saving…",
   "Saved"
  ]
 },
 "otherTab": [
  {
   "method": "PUT",
   "path": "/admin/v1/dashboards/dsh_d3xs47qffef5/layout",
   "ifMatch": "\"5\"",
   "status": 200,
   "etag": "\"6\"",
   "code": null
  }
 ],
 "conflict": {
  "title": "This dashboard changed in another tab",
  "text": "This dashboard changed in another tab Your last change wasn’t saved, so nothing was overwritten. Reload to see the dashboard as it is now. Reload dashboard",
  "save": {
   "method": "PUT",
   "path": "/admin/v1/dashboards/dsh_d3xs47qffef5/layout",
   "ifMatch": "\"5\"",
   "status": 412,
   "etag": null,
   "code": "dashboard_conflict"
  },
  "needsReview": "small",
  "collection": "wide"
 },
 "reloaded": {
  "needsReview": "wide",
  "collection": "wide"
 },
 "saves": [
  {
   "method": "POST",
   "path": "/admin/v1/dashboards/dsh_d3xs47qffef5/cards",
   "ifMatch": "\"1\"",
   "status": 201,
   "etag": "\"2\"",
   "code": null
  },
  {
   "method": "PATCH",
   "path": "/admin/v1/dashboards/dsh_d3xs47qffef5/cards/crd_46n2gykd55cs",
   "ifMatch": "\"2\"",
   "status": 200,
   "etag": "\"3\"",
   "code": null
  },
  {
   "method": "DELETE",
   "path": "/admin/v1/dashboards/dsh_d3xs47qffef5/cards/crd_56gotok53gpi",
   "ifMatch": "\"3\"",
   "status": 200,
   "etag": "\"4\"",
   "code": null
  },
  {
   "method": "POST",
   "path": "/admin/v1/dashboards/dsh_d3xs47qffef5/cards",
   "ifMatch": "\"4\"",
   "status": 201,
   "etag": "\"5\"",
   "code": null
  },
  {
   "method": "PUT",
   "path": "/admin/v1/dashboards/dsh_d3xs47qffef5/layout",
   "ifMatch": "\"5\"",
   "status": 412,
   "etag": null,
   "code": "dashboard_conflict"
  }
 ],
 "audit": [
  [
   "source_added",
   "src_bvmaetu342xy",
   "06:59:36"
  ],
  [
   "source_added",
   "src_jry3k4ezvyzf",
   "06:59:36"
  ],
  [
   "source_added",
   "src_oscky645o63m",
   "06:59:36"
  ],
  [
   "source_added",
   "src_3o22xtvw5ulx",
   "06:59:36"
  ],
  [
   "source_added",
   "src_sojhcvmvqvcn",
   "06:59:36"
  ],
  [
   "source_added",
   "src_4oqrqefcwhef",
   "06:59:36"
  ],
  [
   "source_added",
   "src_nmy6deyepfl7",
   "06:59:36"
  ],
  [
   "source_added",
   "src_kgixja4llbcx",
   "06:59:36"
  ],
  [
   "source_added",
   "src_i3yyduzzmnew",
   "06:59:36"
  ],
  [
   "run_started",
   "run_hjkxqmm6s3ro",
   "06:59:37"
  ],
  [
   "dashboard_created",
   "dsh_d3xs47qffef5",
   "06:59:51"
  ],
  [
   "card_added",
   "dsh_d3xs47qffef5",
   "06:59:53"
  ],
  [
   "card_configured",
   "dsh_d3xs47qffef5",
   "06:59:54"
  ],
  [
   "card_removed",
   "dsh_d3xs47qffef5",
   "06:59:56"
  ],
  [
   "card_added",
   "dsh_d3xs47qffef5",
   "06:59:59"
  ],
  [
   "layout_saved",
   "dsh_d3xs47qffef5",
   "07:00:01"
  ]
 ],
 "versionNow": "6"
};
