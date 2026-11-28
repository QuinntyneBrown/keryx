// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4316",
 "api": "localhost:5216",
 "firstHits": [
  {
   "host": "harvesthoops.example",
   "path": "/robots.txt",
   "status": 200
  },
  {
   "host": "stbrendans.example",
   "path": "/robots.txt",
   "status": 200
  },
  {
   "host": "stbrendans.example",
   "path": "/athletics/feed",
   "status": 404
  },
  {
   "host": "harvesthoops.example",
   "path": "/feed",
   "status": 503
  },
  {
   "host": "lakeshorewellness.example",
   "path": "/robots.txt",
   "status": 200
  },
  {
   "host": "harvesthoops.example",
   "path": "/feed",
   "status": 503
  },
  {
   "host": "harvesthoops.example",
   "path": "/feed",
   "status": 503
  }
 ],
 "labels": [
  "New articles",
  "Duplicates skipped",
  "Sources OK",
  "Sources failed"
 ],
 "before": {
  "badge": "Completed with issues",
  "meta": "run_4tubdfwxrrlq · Manual · took 0m 13s",
  "values": [
   "18",
   "1",
   "6",
   "3"
  ],
  "retry": "Retry failed sources",
  "fetch": {
   "word": "Done with warnings:",
   "time": "0:04",
   "detail": "6 of 9 sources fetched · 3 failed"
  },
  "publish": "13 new articles available at /v1/articles",
  "nav": {
   "count": "3",
   "text": "3 , 3 failing sources"
  },
  "steps": [
   "warn",
   "ok",
   "warn",
   "ok",
   "ok",
   "ok"
  ],
  "issues": [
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
  ],
  "streaks": [
   null,
   null,
   null,
   null
  ]
 },
 "servedBefore": {
  "id": "run_4tubdfwxrrlq",
  "trigger": "manual",
  "outcome": "completed_with_issues",
  "added": 18,
  "sources_ok": 6,
  "sources_failed": 3,
  "sources_checked": 9,
  "sources_total": 9,
  "finished_at": "2026-11-28T14:22:38.54431+00:00",
  "fetch": {
   "stage": "fetch",
   "status": "done_with_warnings",
   "duration_ms": 4031,
   "counts": {
    "sources_ok": 6,
    "sources_failed": 3
   },
   "reason": null
  },
  "issues": [
   {
    "subject": "St. Brendan's Parish Athletics",
    "kind": "source_not_found",
    "severity": "error",
    "consecutive_runs": 1,
    "state": "open"
   },
   {
    "subject": "Lakeshore Wellness Collective",
    "kind": "source_blocked",
    "severity": "error",
    "consecutive_runs": 1,
    "state": "open"
   },
   {
    "subject": "Harvest Hoops League",
    "kind": "source_blocked",
    "severity": "error",
    "consecutive_runs": 1,
    "state": "open"
   },
   {
    "subject": "Faith & Fitness Weekly",
    "kind": "items_held",
    "severity": "warning",
    "consecutive_runs": 1,
    "state": "open"
   }
  ]
 },
 "retryRequest": {
  "method": "POST",
  "path": "/admin/v1/runs/run_4tubdfwxrrlq/retry",
  "status": 202,
  "body": {
   "id": "run_4tubdfwxrrlq"
  }
 },
 "started": {
  "title": "Retrying 3 failed sources",
  "text": "St. Brendan's Parish Athletics, Lakeshore Wellness Collective and 1 more. Results are added to this run."
 },
 "during": {
  "badge": "Running",
  "values": [
   "18",
   "1",
   "6",
   "3"
  ],
  "nav": {
   "count": "3",
   "text": "3 , 3 failing sources"
  }
 },
 "ended": {
  "title": "2 of 3 sources recovered",
  "text": "St. Brendan's Parish Athletics and Harvest Hoops League responded. Lakeshore Wellness Collective is still blocked.",
  "action": "Edit source"
 },
 "after": {
  "badge": "Completed with issues",
  "meta": "run_4tubdfwxrrlq · Manual · took 0m 13s",
  "values": [
   "20",
   "1",
   "8",
   "1"
  ],
  "retry": "Retry failed sources",
  "fetch": {
   "word": "Done with warnings:",
   "time": "0:04",
   "detail": "8 of 9 sources fetched · 1 failed"
  },
  "publish": "15 new articles available at /v1/articles",
  "nav": {
   "count": "1",
   "text": "1 , 1 failing source"
  },
  "steps": [
   "warn",
   "ok",
   "warn",
   "ok",
   "ok",
   "ok"
  ],
  "issues": [
   "Error: Source blocked Keryx · Lakeshore Wellness Collective",
   "Warning: Items held for review · Faith & Fitness Weekly"
  ],
  "details": [
   "The site's robots.txt asks Keryx not to read https://lakeshorewellness.example/feed.",
   "2 items held for review: their relevance score is between 0.45 and 0.60."
  ],
  "streaks": [
   null,
   null
  ]
 },
 "servedAfter": {
  "id": "run_4tubdfwxrrlq",
  "trigger": "manual",
  "outcome": "completed_with_issues",
  "added": 20,
  "sources_ok": 8,
  "sources_failed": 1,
  "sources_checked": 9,
  "sources_total": 9,
  "finished_at": "2026-11-28T14:22:38.54431+00:00",
  "fetch": {
   "stage": "fetch",
   "status": "done_with_warnings",
   "duration_ms": 4049,
   "counts": {
    "sources_ok": 8,
    "sources_failed": 1
   },
   "reason": null
  },
  "issues": [
   {
    "subject": "Lakeshore Wellness Collective",
    "kind": "source_blocked",
    "severity": "error",
    "consecutive_runs": 1,
    "state": "open"
   },
   {
    "subject": "Faith & Fitness Weekly",
    "kind": "items_held",
    "severity": "warning",
    "consecutive_runs": 1,
    "state": "open"
   }
  ]
 },
 "runCount": {
  "before": 1,
  "after": 1
 },
 "retryHits": [
  {
   "host": "harvesthoops.example",
   "path": "/feed",
   "status": 200
  },
  {
   "host": "stbrendans.example",
   "path": "/athletics/feed",
   "status": 200
  }
 ],
 "healthyAsked": 0,
 "lakeshoreAsked": 0,
 "openIssues": [
  {
   "subject": "Lakeshore Wellness Collective",
   "kind": "source_blocked",
   "consecutive_runs": 1
  },
  {
   "subject": "Faith & Fitness Weekly",
   "kind": "items_held",
   "consecutive_runs": 1
  }
 ],
 "sideways-xs": false,
 "sideways-m": false,
 "sideways-l": false,
 "sideways-xl": false,
 "removed": 204,
 "servedClean": {
  "id": "run_3os5k6knluji",
  "trigger": "manual",
  "outcome": "succeeded",
  "added": 0,
  "sources_ok": 8,
  "sources_failed": 0,
  "sources_checked": 8,
  "sources_total": 8,
  "finished_at": "2026-11-28T14:22:58.674757+00:00",
  "fetch": {
   "stage": "fetch",
   "status": "done",
   "duration_ms": 37,
   "counts": {
    "sources_ok": 8,
    "sources_failed": 0
   },
   "reason": null
  },
  "issues": [
   {
    "subject": "Faith & Fitness Weekly",
    "kind": "items_held",
    "severity": "warning",
    "consecutive_runs": 2,
    "state": "open"
   }
  ]
 },
 "clean": {
  "badge": "Succeeded",
  "meta": "run_3os5k6knluji · Manual · took 0m 08s",
  "values": [
   "0",
   "0",
   "8",
   "0"
  ],
  "retry": null,
  "fetch": {
   "word": "Done:",
   "time": "0:00",
   "detail": "8 of 8 sources fetched"
  },
  "publish": "0 new articles available at /v1/articles",
  "nav": null,
  "steps": [
   "ok",
   "ok",
   "warn",
   "ok",
   "ok",
   "ok"
  ],
  "issues": [
   "Warning: Items held for review · Faith & Fitness Weekly"
  ],
  "details": [
   "2 items held for review: their relevance score is between 0.45 and 0.60."
  ],
  "streaks": [
   null
  ]
 },
 "nothing": {
  "method": "POST",
  "path": "/admin/v1/runs/run_3os5k6knluji/retry",
  "status": 409,
  "body": {
   "type": "https://tools.ietf.org/html/rfc9110#section-15.5.10",
   "title": "The run has no failed source to retry.",
   "status": 409,
   "code": "nothing_to_retry",
   "trace_id": "abe2d8a2207b7b4aeb61c7df44597f61"
  }
 },
 "nothingAsked": 0,
 "cleanAfter": "succeeded"
};
