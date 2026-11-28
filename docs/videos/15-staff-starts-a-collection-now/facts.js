// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4315",
 "api": "localhost:5215",
 "timeoutSeconds": 30,
 "before": {
  "button": "Run now",
  "eyebrow": null,
  "headline": null,
  "meta": null
 },
 "post": {
  "request": "POST /admin/v1/runs",
  "status": 202,
  "body": {
   "id": "run_zd5rvtwf37wy",
   "sources_total": 9,
   "estimated_duration_ms": null
  }
 },
 "started": {
  "toast": {
   "title": "Collection started",
   "text": "Checking 9 sources."
  },
  "button": "Collecting…",
  "disabled": true,
  "busy": "true",
  "eyebrow": "Current run",
  "headline": "Collecting news now…",
  "meta": "Started 8:43 AM · 0 of 0 sources checked"
 },
 "runningNow": {
  "id": "run_zd5rvtwf37wy",
  "worker": "collection",
  "trigger": "manual",
  "started_at": "2026-11-28T13:43:15.434376+00:00",
  "finished_at": null,
  "duration_ms": null,
  "outcome": "running",
  "failure_reason": null,
  "correlation_id": null,
  "added": 0,
  "updated": 0,
  "unchanged": 0,
  "duplicates": 0,
  "held": 0,
  "off_topic": 0,
  "rejected": 0,
  "sources_ok": 0,
  "sources_failed": 0,
  "sources_checked": 0,
  "sources_total": 0,
  "deleted": 0,
  "stages": [
   {
    "stage": "fetch",
    "status": "not_run",
    "duration_ms": 0,
    "counts": {},
    "reason": null
   },
   {
    "stage": "parse",
    "status": "not_run",
    "duration_ms": 0,
    "counts": {},
    "reason": null
   },
   {
    "stage": "classify",
    "status": "not_run",
    "duration_ms": 0,
    "counts": {},
    "reason": null
   },
   {
    "stage": "deduplicate",
    "status": "not_run",
    "duration_ms": 0,
    "counts": {},
    "reason": null
   },
   {
    "stage": "store",
    "status": "not_run",
    "duration_ms": 0,
    "counts": {},
    "reason": null
   },
   {
    "stage": "publish",
    "status": "not_run",
    "duration_ms": 0,
    "counts": {},
    "reason": null
   }
  ],
  "issues": []
 },
 "watchFirst": "Started 8:43 AM · 0 of 0 sources checked",
 "early": {
  "line": "Waiting",
  "header": "A collection is running now · started 8:43 AM",
  "meta": "run_zd5rvtwf37wy · Manual · running for 0m 00s",
  "steps": [
   {
    "name": "Fetch sources",
    "word": "Not run:",
    "state": "skipped",
    "time": "—",
    "line": "Waiting"
   },
   {
    "name": "Parse & extract",
    "word": "Not run:",
    "state": "skipped",
    "time": "—",
    "line": "Waiting"
   },
   {
    "name": "Classify relevance",
    "word": "Not run:",
    "state": "skipped",
    "time": "—",
    "line": "Waiting"
   },
   {
    "name": "Deduplicate",
    "word": "Not run:",
    "state": "skipped",
    "time": "—",
    "line": "Waiting"
   },
   {
    "name": "Store",
    "word": "Not run:",
    "state": "skipped",
    "time": "—",
    "line": "Waiting"
   },
   {
    "name": "Publish to API",
    "word": "Not run:",
    "state": "skipped",
    "time": "—",
    "line": "Waiting"
   }
  ],
  "list": {
   "titles": [
    "Today, 8:43 AM"
   ],
   "metas": [
    "0 of 0 sources checked · 0m 00s so far · manual"
   ]
  }
 },
 "mid": {
  "line": "7 of 9 sources checked",
  "steps": [
   {
    "name": "Fetch sources",
    "word": "Running:",
    "state": "running",
    "time": "0:00",
    "line": "7 of 9 sources checked"
   },
   {
    "name": "Parse & extract",
    "word": "Running:",
    "state": "running",
    "time": "0:00",
    "line": "0 candidate items from feeds, pages and posts"
   },
   {
    "name": "Classify relevance",
    "word": "Running:",
    "state": "running",
    "time": "0:00",
    "line": "0 relevant · 0 held for review · 0 off-topic"
   },
   {
    "name": "Deduplicate",
    "word": "Running:",
    "state": "running",
    "time": "0:00",
    "line": "0 duplicates merged with existing articles"
   },
   {
    "name": "Store",
    "word": "Running:",
    "state": "running",
    "time": "0:00",
    "line": "Saved to articles table"
   },
   {
    "name": "Publish to API",
    "word": "Not run:",
    "state": "skipped",
    "time": "—",
    "line": "Waiting"
   }
  ],
  "tiles": [
   "0",
   "0",
   "0",
   "0"
  ]
 },
 "late": {
  "line": "8 of 9 sources checked",
  "steps": [
   {
    "name": "Fetch sources",
    "word": "Running:",
    "state": "running",
    "time": "0:00",
    "line": "8 of 9 sources checked"
   },
   {
    "name": "Parse & extract",
    "word": "Running:",
    "state": "running",
    "time": "0:00",
    "line": "0 candidate items from feeds, pages and posts"
   },
   {
    "name": "Classify relevance",
    "word": "Running:",
    "state": "running",
    "time": "0:00",
    "line": "0 relevant · 0 held for review · 0 off-topic"
   },
   {
    "name": "Deduplicate",
    "word": "Running:",
    "state": "running",
    "time": "0:00",
    "line": "0 duplicates merged with existing articles"
   },
   {
    "name": "Store",
    "word": "Running:",
    "state": "running",
    "time": "0:00",
    "line": "Saved to articles table"
   },
   {
    "name": "Publish to API",
    "word": "Not run:",
    "state": "skipped",
    "time": "—",
    "line": "Waiting"
   }
  ],
  "tiles": [
   "0",
   "0",
   "0",
   "0"
  ],
  "labels": [
   "New articles",
   "Duplicates skipped",
   "Sources OK",
   "Sources failed"
  ],
  "meta": "run_zd5rvtwf37wy · Manual · running for 0m 00s",
  "row": {
   "title": "Today, 8:43 AM",
   "meta": "0 of 0 sources checked · 0m 00s so far · manual",
   "word": "Running:"
  },
  "header": "A collection is running now · started 8:43 AM",
  "button": "Collecting…"
 },
 "serverLate": {
  "id": "run_zd5rvtwf37wy",
  "worker": "collection",
  "trigger": "manual",
  "started_at": "2026-11-28T13:43:15.434376+00:00",
  "finished_at": null,
  "duration_ms": null,
  "outcome": "running",
  "failure_reason": null,
  "correlation_id": null,
  "added": 0,
  "updated": 0,
  "unchanged": 0,
  "duplicates": 0,
  "held": 0,
  "off_topic": 0,
  "rejected": 0,
  "sources_ok": 0,
  "sources_failed": 0,
  "sources_checked": 8,
  "sources_total": 9,
  "deleted": 0,
  "stages": [
   {
    "stage": "fetch",
    "status": "running",
    "duration_ms": 0,
    "counts": {},
    "reason": null
   },
   {
    "stage": "parse",
    "status": "running",
    "duration_ms": 0,
    "counts": {},
    "reason": null
   },
   {
    "stage": "classify",
    "status": "running",
    "duration_ms": 0,
    "counts": {},
    "reason": null
   },
   {
    "stage": "deduplicate",
    "status": "running",
    "duration_ms": 0,
    "counts": {},
    "reason": null
   },
   {
    "stage": "store",
    "status": "running",
    "duration_ms": 0,
    "counts": {},
    "reason": null
   },
   {
    "stage": "publish",
    "status": "not_run",
    "duration_ms": 0,
    "counts": {},
    "reason": null
   }
  ],
  "issues": [
   {
    "id": "iss_njpqwndmnbyh",
    "severity": "error",
    "kind": "source_not_found",
    "subject_type": "source",
    "subject_id": "src_w4czcxthpgsd",
    "subject_name": "St. Brendan's Parish Athletics",
    "detail": "Nothing was found at https://stbrendans.example/athletics/feed.",
    "consecutive_runs": 1,
    "since": "2026-11-28T13:43:25.050083+00:00",
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_h4jqblfbtm5q",
    "severity": "error",
    "kind": "source_blocked",
    "subject_type": "source",
    "subject_id": "src_yejntubsmgre",
    "subject_name": "Lakeshore Wellness Collective",
    "detail": "The site's robots.txt asks Keryx not to read https://lakeshorewellness.example/feed.",
    "consecutive_runs": 1,
    "since": "2026-11-28T13:43:25.169384+00:00",
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_jou7zmpxv5lh",
    "severity": "error",
    "kind": "source_blocked",
    "subject_type": "source",
    "subject_id": "src_n6ocb6r5fa6m",
    "subject_name": "Harvest Hoops League",
    "detail": "The site refused the request for https://harvesthoops.example/feed.",
    "consecutive_runs": 1,
    "since": "2026-11-28T13:43:27.728727+00:00",
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_5xnaegojljzo",
    "severity": "warning",
    "kind": "items_held",
    "subject_type": "source",
    "subject_id": "src_cohe2pit6hgo",
    "subject_name": "Faith & Fitness Weekly",
    "detail": "2 items held for review: their relevance score is between 0.45 and 0.60.",
    "consecutive_runs": 1,
    "since": "2026-11-28T13:43:24.944398+00:00",
    "muted": false,
    "state": "open"
   }
  ]
 },
 "watchLater": {
  "meta": "Started 8:43 AM · 0 of 0 sources checked",
  "values": [
   "0",
   "0/0",
   "12:00 PM"
  ],
  "progress": 0,
  "reads": 6
 },
 "conflict": {
  "request": "POST /admin/v1/runs",
  "status": 409,
  "body": {
   "type": "https://tools.ietf.org/html/rfc9110#section-15.5.10",
   "title": "A collection run is already in progress.",
   "status": 409,
   "code": "run_in_progress",
   "run_id": "run_zd5rvtwf37wy",
   "trace_id": "77d1472738d9bd2593a6e6c77a0ab088"
  }
 },
 "secondWindow": {
  "search": "?run=run_zd5rvtwf37wy",
  "badge": "Running",
  "button": "Collecting…",
  "toasts": 0,
  "header": "A collection is running now · started 8:43 AM"
 },
 "widths": {
  "XS": "8 of 9 sources checked",
  "M": "8 of 9 sources checked",
  "L": "8 of 9 sources checked",
  "XL": "8 of 9 sources checked"
 },
 "ticked": {
  "meta": "run_zd5rvtwf37wy · Manual · running for 0m 21s",
  "line": "8 of 9 sources checked",
  "times": [
   "0:21",
   "0:21",
   "0:21",
   "0:21",
   "0:21",
   "—"
  ],
  "row": "8 of 9 sources checked · 0m 21s so far · manual"
 },
 "ended": {
  "toast": {
   "title": "Collection finished with 4 failing sources",
   "text": "16 new articles. St. Brendan's Parish Athletics, Lakeshore Wellness Collective and 2 more didn’t respond.",
   "action": "View run"
  },
  "badge": "Completed with issues",
  "meta": "run_zd5rvtwf37wy · Manual · took 1m 42s",
  "tiles": [
   "16",
   "1",
   "5",
   "4"
  ],
  "labels": [
   "New articles",
   "Duplicates skipped",
   "Sources OK",
   "Sources failed"
  ],
  "steps": [
   {
    "name": "Fetch sources",
    "word": "Done with warnings:",
    "state": "warn",
    "time": "1:33",
    "line": "5 of 9 sources fetched · 4 failed"
   },
   {
    "name": "Parse & extract",
    "word": "Done:",
    "state": "ok",
    "time": "0:00",
    "line": "17 candidate items from feeds, pages and posts"
   },
   {
    "name": "Classify relevance",
    "word": "Done with warnings:",
    "state": "warn",
    "time": "0:00",
    "line": "12 relevant · 2 held for review · 3 off-topic"
   },
   {
    "name": "Deduplicate",
    "word": "Done:",
    "state": "ok",
    "time": "0:00",
    "line": "1 duplicate merged with existing articles · 1 rejected"
   },
   {
    "name": "Store",
    "word": "Done:",
    "state": "ok",
    "time": "0:00",
    "line": "Saved to articles table"
   },
   {
    "name": "Publish to API",
    "word": "Done:",
    "state": "ok",
    "time": "0:00",
    "line": "16 new articles available at /v1/articles"
   }
  ],
  "button": "Run now",
  "header": "Scheduled every 6 hours · next at 12:00 PM (in 3h 16m)",
  "row": {
   "title": "Today, 8:43 AM",
   "meta": "16 new · 1m 42s · manual",
   "word": "Completed with issues:",
   "flag": "4 failed"
  }
 },
 "issues": {
  "titles": [
   "Error: Feed returned 404 · St. Brendan's Parish Athletics",
   "Error: Source blocked Keryx · Lakeshore Wellness Collective",
   "Error: Source blocked Keryx · Harvest Hoops League",
   "Error: Source timed out · Shepherd's Table Kitchen",
   "Warning: Items held for review · Faith & Fitness Weekly"
  ],
  "subjects": [
   "· St. Brendan's Parish Athletics",
   "· Lakeshore Wellness Collective",
   "· Harvest Hoops League",
   "· Shepherd's Table Kitchen",
   "· Faith & Fitness Weekly"
  ],
  "details": [
   "Nothing was found at https://stbrendans.example/athletics/feed.",
   "The site's robots.txt asks Keryx not to read https://lakeshorewellness.example/feed.",
   "The site refused the request for https://harvesthoops.example/feed.",
   "The source did not answer within 30s on 3 attempts.",
   "2 items held for review: their relevance score is between 0.45 and 0.60."
  ]
 },
 "reads": {
  "count": 40,
  "minGapMs": 206,
  "medianGapMs": 3024
 },
 "finished": {
  "id": "run_zd5rvtwf37wy",
  "worker": "collection",
  "trigger": "manual",
  "started_at": "2026-11-28T13:43:15.434376+00:00",
  "finished_at": "2026-11-28T13:44:58.069684+00:00",
  "duration_ms": 102635,
  "outcome": "completed_with_issues",
  "failure_reason": null,
  "correlation_id": null,
  "added": 16,
  "updated": 0,
  "unchanged": 0,
  "duplicates": 1,
  "held": 2,
  "off_topic": 3,
  "rejected": 1,
  "sources_ok": 5,
  "sources_failed": 4,
  "sources_checked": 9,
  "sources_total": 9,
  "deleted": 0,
  "stages": [
   {
    "stage": "fetch",
    "status": "done_with_warnings",
    "duration_ms": 93136,
    "counts": {
     "sources_ok": 5,
     "sources_failed": 4
    },
    "reason": null
   },
   {
    "stage": "parse",
    "status": "done",
    "duration_ms": 13,
    "counts": {
     "items": 17
    },
    "reason": null
   },
   {
    "stage": "classify",
    "status": "done_with_warnings",
    "duration_ms": 6,
    "counts": {
     "relevant": 12,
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
    "duration_ms": 247,
    "counts": {
     "added": 16,
     "updated": 0,
     "unchanged": 0
    },
    "reason": null
   },
   {
    "stage": "publish",
    "status": "done",
    "duration_ms": 297,
    "counts": {
     "published": 16
    },
    "reason": null
   }
  ],
  "issues": [
   {
    "id": "iss_njpqwndmnbyh",
    "severity": "error",
    "kind": "source_not_found",
    "subject_type": "source",
    "subject_id": "src_w4czcxthpgsd",
    "subject_name": "St. Brendan's Parish Athletics",
    "detail": "Nothing was found at https://stbrendans.example/athletics/feed.",
    "consecutive_runs": 1,
    "since": "2026-11-28T13:43:25.050083+00:00",
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_h4jqblfbtm5q",
    "severity": "error",
    "kind": "source_blocked",
    "subject_type": "source",
    "subject_id": "src_yejntubsmgre",
    "subject_name": "Lakeshore Wellness Collective",
    "detail": "The site's robots.txt asks Keryx not to read https://lakeshorewellness.example/feed.",
    "consecutive_runs": 1,
    "since": "2026-11-28T13:43:25.169384+00:00",
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_jou7zmpxv5lh",
    "severity": "error",
    "kind": "source_blocked",
    "subject_type": "source",
    "subject_id": "src_n6ocb6r5fa6m",
    "subject_name": "Harvest Hoops League",
    "detail": "The site refused the request for https://harvesthoops.example/feed.",
    "consecutive_runs": 1,
    "since": "2026-11-28T13:43:27.728727+00:00",
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_zxn4s6j3lxqd",
    "severity": "error",
    "kind": "source_timeout",
    "subject_type": "source",
    "subject_id": "src_zuqle6swff6r",
    "subject_name": "Shepherd's Table Kitchen",
    "detail": "The source did not answer within 30s on 3 attempts.",
    "consecutive_runs": 1,
    "since": "2026-11-28T13:44:57.738085+00:00",
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_5xnaegojljzo",
    "severity": "warning",
    "kind": "items_held",
    "subject_type": "source",
    "subject_id": "src_cohe2pit6hgo",
    "subject_name": "Faith & Fitness Weekly",
    "detail": "2 items held for review: their relevance score is between 0.45 and 0.60.",
    "consecutive_runs": 1,
    "since": "2026-11-28T13:43:24.944398+00:00",
    "muted": false,
    "state": "open"
   }
  ]
 },
 "slowHits": [
  {
   "at": "2026-11-28T13:43:24.691Z",
   "path": "/robots.txt",
   "status": 200
  },
  {
   "at": "2026-11-28T13:43:24.718Z",
   "path": "/feed",
   "status": 0
  },
  {
   "at": "2026-11-28T13:43:55.730Z",
   "path": "/feed",
   "status": 0
  },
  {
   "at": "2026-11-28T13:44:27.752Z",
   "path": "/feed",
   "status": 0
  }
 ],
 "after": {
  "eyebrow": "Last run",
  "headline": "Completed with 4 failing sources",
  "meta": "Today, 8:43 AM · took 1m 42s · run_zd5rvtwf37wy",
  "labels": [
   "New articles",
   "Sources OK",
   "Next run"
  ],
  "values": [
   "16",
   "5/9",
   "12:00 PM"
  ],
  "subs": [
   "in 3h 15m"
  ],
  "button": "Run now"
 },
 "list": {
  "total": 1,
  "items": [
   {
    "id": "run_zd5rvtwf37wy",
    "trigger": "manual",
    "outcome": "completed_with_issues",
    "started_at": "2026-11-28T13:43:15.434376+00:00",
    "finished_at": "2026-11-28T13:44:58.069684+00:00",
    "duration_ms": 102635
   }
  ]
 }
};
