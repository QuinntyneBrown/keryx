// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4314",
 "api": "localhost:5214",
 "empty": {
  "title": "No runs yet",
  "text": "A run is one pass over every source. The first one starts at 12:00 PM. Each run is recorded here with what it added and what went wrong."
 },
 "badgeBefore": 0,
 "cutDuring": {
  "outcome": "running",
  "sources_checked": 3,
  "sources_total": 6
 },
 "history": [
  {
   "id": "run_ww6wqoze4jxg",
   "outcome": "succeeded",
   "trigger": "manual",
   "added": 18,
   "sources_failed": 0
  },
  {
   "id": "run_32t6igcmuv22",
   "outcome": "succeeded",
   "trigger": "manual",
   "added": 1,
   "sources_failed": 0
  },
  {
   "id": "run_hpx5l7pe7dqj",
   "outcome": "failed",
   "trigger": "manual",
   "added": 0,
   "sources_failed": 0
  },
  {
   "id": "run_ko7trunsol6c",
   "outcome": "completed_with_issues",
   "trigger": "manual",
   "added": 0,
   "sources_failed": 3
  }
 ],
 "badge": {
  "digit": "3",
  "link": "- link \"Runs , 3 failing sources\":\n  - /url: /runs"
 },
 "list": {
  "titles": [
   "Today, 9:24 AM",
   "Today, 9:24 AM",
   "Today, 9:24 AM",
   "Today, 9:24 AM"
  ],
  "metas": [
   "0 new · 0m 14s · manual",
   "Failed · 0m 10s · manual",
   "1 new · 0m 09s · manual",
   "18 new · 0m 10s · manual"
  ],
  "words": [
   "Completed with issues:",
   "Failed:",
   "Succeeded:",
   "Succeeded:"
  ],
  "flags": [
   "3 failed"
  ],
  "tones": [
   "warning",
   "danger",
   "success",
   "success"
  ],
  "current": "Today, 9:24 AM",
  "search": ""
 },
 "header": "Scheduled every 6 hours · next at 12:00 PM (in 2h 36m)",
 "detail": {
  "heading": "Today, 9:24 AM",
  "badge": "Completed with issues",
  "meta": "run_ko7trunsol6c · Manual · took 0m 14s"
 },
 "tiles": [
  {
   "label": "New articles",
   "value": "0"
  },
  {
   "label": "Duplicates skipped",
   "value": "0"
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
   "summary": "20 candidate items from feeds, pages and posts"
  },
  {
   "name": "Classify relevance",
   "word": "Done with warnings:",
   "time": "0:00",
   "summary": "15 relevant · 2 held for review · 3 off-topic"
  },
  {
   "name": "Deduplicate",
   "word": "Done:",
   "time": "0:00",
   "summary": "0 duplicates merged with existing articles · 1 rejected"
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
   "summary": "0 new articles available at /v1/articles"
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
  "heading": "Issues in this run",
  "titles": [
   "Error: Feed returned 404 · St. Brendan's Parish Athletics",
   "Error: Source blocked Keryx · Lakeshore Wellness Collective",
   "Error: Source blocked Keryx · Harvest Hoops League",
   "Warning: Items held for review · Faith & Fitness Weekly"
  ],
  "words": [
   "Error:",
   "Error:",
   "Error:",
   "Warning:"
  ],
  "subjects": [
   "· St. Brendan's Parish Athletics",
   "· Lakeshore Wellness Collective",
   "· Harvest Hoops League",
   "· Faith & Fitness Weekly"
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
  ],
  "tones": [
   "danger",
   "danger",
   "danger",
   "warning"
  ],
  "mutes": 4,
  "edits": 4
 },
 "retry": "Retry failed sources",
 "problems": {
  "search": "?problems=true",
  "titles": [
   "Today, 9:24 AM",
   "Today, 9:24 AM"
  ],
  "metas": [
   "0 new · 0m 14s · manual",
   "Failed · 0m 10s · manual"
  ],
  "flags": [
   "3 failed"
  ]
 },
 "cutSteps": {
  "words": [
   "Not run:",
   "Not run:",
   "Not run:",
   "Not run:",
   "Not run:",
   "Not run:"
  ],
  "times": [
   "—",
   "—",
   "—",
   "—",
   "—",
   "—"
  ],
  "details": [
   "Skipped",
   "Skipped",
   "Skipped",
   "Skipped",
   "Skipped",
   "Skipped — API still serving previous run"
  ],
  "states": [
   "skipped",
   "skipped",
   "skipped",
   "skipped",
   "skipped",
   "skipped"
  ]
 },
 "cutList": {
  "title": "Today, 9:24 AM",
  "meta": "Failed · 0m 10s · manual",
  "word": "Failed:"
 },
 "chosen": {
  "path": "/runs?run=run_hpx5l7pe7dqj",
  "heading": "Today, 9:24 AM",
  "badge": "Failed",
  "meta": "run_hpx5l7pe7dqj · Manual · took 0m 10s",
  "tiles": [
   "0",
   "0",
   "0",
   "0"
  ],
  "issues": [
   "Warning: Items held for review · Faith & Fitness Weekly"
  ],
  "noIssues": null
 },
 "opened": {
  "path": "/runs?run=run_hpx5l7pe7dqj",
  "current": "Today, 9:24 AM",
  "badge": "Failed",
  "meta": "run_hpx5l7pe7dqj · Manual · took 0m 10s",
  "tiles": [
   "0",
   "0",
   "0",
   "0"
  ]
 },
 "served": {
  "id": "run_ko7trunsol6c",
  "worker": "collection",
  "trigger": "manual",
  "started_at": "2026-11-28T14:24:34.652468+00:00",
  "finished_at": "2026-11-28T14:24:48.686093+00:00",
  "duration_ms": 14033,
  "outcome": "completed_with_issues",
  "failure_reason": null,
  "correlation_id": null,
  "added": 0,
  "updated": 0,
  "unchanged": 20,
  "duplicates": 0,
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
    "duration_ms": 4031,
    "counts": {
     "sources_ok": 6,
     "sources_failed": 3
    },
    "reason": null
   },
   {
    "stage": "parse",
    "status": "done",
    "duration_ms": 10,
    "counts": {
     "items": 20
    },
    "reason": null
   },
   {
    "stage": "classify",
    "status": "done_with_warnings",
    "duration_ms": 6,
    "counts": {
     "relevant": 15,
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
     "duplicates": 0,
     "rejected": 1
    },
    "reason": null
   },
   {
    "stage": "store",
    "status": "done",
    "duration_ms": 120,
    "counts": {
     "added": 0,
     "updated": 0,
     "unchanged": 20
    },
    "reason": null
   },
   {
    "stage": "publish",
    "status": "done",
    "duration_ms": 212,
    "counts": {
     "published": 0
    },
    "reason": null
   }
  ],
  "issues": [
   {
    "id": "iss_qegfmdklu76u",
    "severity": "error",
    "kind": "source_not_found",
    "subject_type": "source",
    "subject_id": "src_gvy6rsj2iblt",
    "subject_name": "St. Brendan's Parish Athletics",
    "detail": "Nothing was found at https://stbrendans.example/athletics/feed.",
    "consecutive_runs": 1,
    "since": "2026-11-28T14:24:45.729551+00:00",
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_kqcpc3443yis",
    "severity": "error",
    "kind": "source_blocked",
    "subject_type": "source",
    "subject_id": "src_y57lyef4ycde",
    "subject_name": "Lakeshore Wellness Collective",
    "detail": "The site's robots.txt asks Keryx not to read https://lakeshorewellness.example/feed.",
    "consecutive_runs": 1,
    "since": "2026-11-28T14:24:46.463863+00:00",
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_iihuoit4ynmr",
    "severity": "error",
    "kind": "source_blocked",
    "subject_type": "source",
    "subject_id": "src_vfmimfv55hda",
    "subject_name": "Harvest Hoops League",
    "detail": "The site refused the request for https://harvesthoops.example/feed.",
    "consecutive_runs": 1,
    "since": "2026-11-28T14:24:48.461125+00:00",
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_pebeiln6siok",
    "severity": "warning",
    "kind": "items_held",
    "subject_type": "source",
    "subject_id": "src_ozkpyv7qogbu",
    "subject_name": "Faith & Fitness Weekly",
    "detail": "2 items held for review: their relevance score is between 0.45 and 0.60.",
    "consecutive_runs": 4,
    "since": "2026-11-28T14:24:12.409232+00:00",
    "muted": false,
    "state": "open"
   }
  ]
 },
 "servedCut": {
  "id": "run_hpx5l7pe7dqj",
  "worker": "collection",
  "trigger": "manual",
  "started_at": "2026-11-28T14:24:23.357711+00:00",
  "finished_at": "2026-11-28T14:24:33.89605+00:00",
  "duration_ms": 10538,
  "outcome": "failed",
  "failure_reason": "interrupted",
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
  "sources_checked": 5,
  "sources_total": 6,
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
  "issues": [
   {
    "id": "iss_pebeiln6siok",
    "severity": "warning",
    "kind": "items_held",
    "subject_type": "source",
    "subject_id": "src_ozkpyv7qogbu",
    "subject_name": "Faith & Fitness Weekly",
    "detail": "2 items held for review: their relevance score is between 0.45 and 0.60.",
    "consecutive_runs": 4,
    "since": "2026-11-28T14:24:12.409232+00:00",
    "muted": false,
    "state": "open"
   }
  ]
 },
 "sideways-xs": false,
 "sideways-m": false,
 "sideways-l": false,
 "sideways-xl": false
};
