// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4304",
 "api": "localhost:5204",
 "header": "Scheduled every 6 hours · next at 12:00 PM (in 2h 9m)",
 "empty": {
  "title": "No runs yet",
  "text": "A run is one pass over every source. The first one starts at 12:00 PM. Each run is recorded here with what it added and what went wrong."
 },
 "schedule": {
  "next_run_at": "2026-11-28T17:00:00+00:00",
  "interval_hours": 6,
  "time_zone": "America/Toronto",
  "failing_sources": 0
 },
 "realNow": "2026-11-28T14:51:34.277Z",
 "runEvery": {
  "options": [
   "1 hour",
   "3 hours",
   "6 hours",
   "12 hours",
   "Day"
  ],
  "pressed": [
   "6 hours"
  ],
  "line": "cron: 0 */6 * * * · next 12:00 PM"
 },
 "unsafeAdd": {
  "status": 400,
  "code": "unsafe_address"
 },
 "hitsWhileAdding": 0,
 "leaseBefore": {
  "lastScheduledSlotAt": "2026-11-28 06:00:00-05",
  "activeRun": ""
 },
 "runsBefore": 0,
 "clock": {
  "now": "2026-11-28T16:59:30.000Z",
  "offsetSeconds": 7675
 },
 "headerWaiting": "Scheduled every 6 hours · next at 12:00 PM (in under a minute)",
 "hitsBeforeSlot": 0,
 "started": {
  "id": "run_7u2tgpssbc5r",
  "trigger": "schedule",
  "started_at": "2026-11-28T17:00:00.000888+00:00",
  "slot": "2026-11-28T17:00:00+00:00"
 },
 "sawRunning": false,
 "run": {
  "id": "run_7u2tgpssbc5r",
  "worker": "collection",
  "trigger": "schedule",
  "started_at": "2026-11-28T17:00:00.000888+00:00",
  "finished_at": "2026-11-28T17:00:05.010961+00:00",
  "duration_ms": 5010,
  "outcome": "completed_with_issues",
  "failure_reason": null,
  "correlation_id": null,
  "added": 18,
  "updated": 0,
  "unchanged": 0,
  "duplicates": 1,
  "held": 2,
  "off_topic": 3,
  "rejected": 1,
  "sources_ok": 6,
  "sources_failed": 3,
  "sources_checked": 9,
  "sources_total": 9,
  "deleted": 0,
  "stages": [
   {
    "stage": "fetch",
    "status": "done_with_warnings",
    "duration_ms": 4049,
    "counts": {
     "sources_ok": 6,
     "sources_failed": 3
    },
    "reason": null
   },
   {
    "stage": "parse",
    "status": "done",
    "duration_ms": 6,
    "counts": {
     "items": 19
    },
    "reason": null
   },
   {
    "stage": "classify",
    "status": "done_with_warnings",
    "duration_ms": 3,
    "counts": {
     "relevant": 14,
     "held": 2,
     "off_topic": 3
    },
    "reason": null
   },
   {
    "stage": "deduplicate",
    "status": "done",
    "duration_ms": 0,
    "counts": {
     "duplicates": 1,
     "rejected": 1
    },
    "reason": null
   },
   {
    "stage": "store",
    "status": "done",
    "duration_ms": 66,
    "counts": {
     "added": 18,
     "updated": 0,
     "unchanged": 0
    },
    "reason": null
   },
   {
    "stage": "publish",
    "status": "done",
    "duration_ms": 96,
    "counts": {
     "published": 13
    },
    "reason": null
   }
  ],
  "issues": [
   {
    "id": "iss_6bivz5c7bre5",
    "severity": "error",
    "kind": "source_not_found",
    "subject_type": "source",
    "subject_id": "src_2odkoxlx675m",
    "subject_name": "St. Brendan's Parish Athletics",
    "detail": "Nothing was found at https://stbrendans.example/athletics/feed.",
    "consecutive_runs": 1,
    "since": "2026-11-28T17:00:02.002513+00:00",
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_evdum3clorrs",
    "severity": "error",
    "kind": "source_blocked",
    "subject_type": "source",
    "subject_id": "src_2kukyzr2asxi",
    "subject_name": "Lakeshore Wellness Collective",
    "detail": "The site's robots.txt asks Keryx not to read https://lakeshorewellness.example/feed.",
    "consecutive_runs": 1,
    "since": "2026-11-28T17:00:02.922493+00:00",
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_e7ammd6kbln5",
    "severity": "error",
    "kind": "source_blocked",
    "subject_type": "source",
    "subject_id": "src_vlw3dq64545o",
    "subject_name": "Harvest Hoops League",
    "detail": "The site refused the request for https://harvesthoops.example/feed.",
    "consecutive_runs": 1,
    "since": "2026-11-28T17:00:04.91114+00:00",
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_6zt6jngmgrym",
    "severity": "warning",
    "kind": "items_held",
    "subject_type": "source",
    "subject_id": "src_t27w5qrl33db",
    "subject_name": "Faith & Fitness Weekly",
    "detail": "2 items held for review: their relevance score is between 0.45 and 0.60.",
    "consecutive_runs": 1,
    "since": "2026-11-28T17:00:02.040917+00:00",
    "muted": false,
    "state": "open"
   }
  ]
 },
 "headerAfter": "Scheduled every 6 hours · next at 6:00 PM (in 6h 0m)",
 "list": {
  "titles": [
   "Today, 12:00 PM"
  ],
  "metas": [
   "18 new · 0m 05s"
  ],
  "words": [
   "Completed with issues:"
  ]
 },
 "detail": {
  "heading": "Today, 12:00 PM",
  "badge": "Completed with issues",
  "meta": "run_7u2tgpssbc5r · Schedule · took 0m 05s"
 },
 "tiles": [
  {
   "label": "New articles",
   "value": "18"
  },
  {
   "label": "Duplicates skipped",
   "value": "1"
  },
  {
   "label": "Sources OK",
   "value": "6"
  },
  {
   "label": "Sources failed",
   "value": "3"
  }
 ],
 "steps": [
  {
   "name": "Fetch sources",
   "word": "Done with warnings:",
   "time": "0:04",
   "summary": "6 of 9 sources fetched · 3 failed"
  },
  {
   "name": "Parse & extract",
   "word": "Done:",
   "time": "0:00",
   "summary": "19 candidate items from feeds, pages and posts"
  },
  {
   "name": "Classify relevance",
   "word": "Done with warnings:",
   "time": "0:00",
   "summary": "14 relevant · 2 held for review · 3 off-topic"
  },
  {
   "name": "Deduplicate",
   "word": "Done:",
   "time": "0:00",
   "summary": "1 duplicate merged with existing articles · 1 rejected"
  },
  {
   "name": "Store",
   "word": "Done:",
   "time": "0:00",
   "summary": "Saved to articles table"
  },
  {
   "name": "Publish to API",
   "word": "Done:",
   "time": "0:00",
   "summary": "13 new articles available at /v1/articles"
  }
 ],
 "stepStates": [
  "warn",
  "ok",
  "warn",
  "ok",
  "ok",
  "ok"
 ],
 "issues": {
  "titles": [
   "Error: Feed returned 404 · St. Brendan's Parish Athletics",
   "Error: Source blocked Keryx · Lakeshore Wellness Collective",
   "Error: Source blocked Keryx · Harvest Hoops League",
   "Warning: Items held for review · Faith & Fitness Weekly"
  ],
  "details": [
   "Nothing was found at https://stbrendans.example/athletics/feed.",
   "The site's robots.txt asks Keryx not to read https://lakeshorewellness.example/feed.",
   "The site refused the request for https://harvesthoops.example/feed.",
   "2 items held for review: their relevance score is between 0.45 and 0.60."
  ]
 },
 "requests": {
  "redeemedrun.example": [
   {
    "path": "/robots.txt",
    "status": 200,
    "gap": null
   },
   {
    "path": "/feed",
    "status": 200,
    "gap": 1.017
   }
  ],
  "faithfitnessweekly.example": [
   {
    "path": "/robots.txt",
    "status": 200,
    "gap": null
   },
   {
    "path": "/rss",
    "status": 200,
    "gap": 1.017
   }
  ],
  "harvesthoops.example": [
   {
    "path": "/robots.txt",
    "status": 200,
    "gap": null
   },
   {
    "path": "/feed",
    "status": 503,
    "gap": 1.008
   },
   {
    "path": "/feed",
    "status": 503,
    "gap": 1.003
   },
   {
    "path": "/feed",
    "status": 503,
    "gap": 2.001
   }
  ],
  "tcsn.example": [
   {
    "path": "/robots.txt",
    "status": 200,
    "gap": null
   },
   {
    "path": "/feed",
    "status": 200,
    "gap": 1.016
   }
  ],
  "covenantcycling.example": [
   {
    "path": "/robots.txt",
    "status": 200,
    "gap": null
   },
   {
    "path": "/feed",
    "status": 200,
    "gap": 1.016
   }
  ],
  "templefit.example": [
   {
    "path": "/robots.txt",
    "status": 200,
    "gap": null
   },
   {
    "path": "/news/rss.xml",
    "status": 200,
    "gap": 1.016
   }
  ],
  "stbrendans.example": [
   {
    "path": "/robots.txt",
    "status": 200,
    "gap": null
   },
   {
    "path": "/athletics/feed",
    "status": 404,
    "gap": 1.016
   }
  ],
  "shepherdstable.example": [
   {
    "path": "/robots.txt",
    "status": 200,
    "gap": null
   },
   {
    "path": "/feed",
    "status": 200,
    "gap": 1.016
   }
  ],
  "lakeshorewellness.example": [
   {
    "path": "/robots.txt",
    "status": 200,
    "gap": null
   }
  ]
 },
 "requestCount": 19,
 "firstRequest": "2026-11-28T17:00:00.897Z",
 "lastRequest": "2026-11-28T17:00:04.910Z",
 "minGapSeconds": 1.003,
 "robotsFirst": true,
 "userAgents": [
  "Keryx/1.0.0 (+https://keryx.example/about)"
 ],
 "hostsAsked": [
  "redeemedrun.example",
  "faithfitnessweekly.example",
  "harvesthoops.example",
  "tcsn.example",
  "covenantcycling.example",
  "templefit.example",
  "stbrendans.example",
  "shepherdstable.example",
  "lakeshorewellness.example"
 ],
 "requestsToIntranet": 0,
 "lakeshoreFeedRequests": 0
};
