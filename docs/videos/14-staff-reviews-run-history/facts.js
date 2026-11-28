// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4314",
 "api": "localhost:5214",
 "empty": {
  "title": "No runs yet",
  "text": "A run is one pass over every source. The first one starts at 12:00 PM. Each run is recorded here with what it added and what went wrong."
 },
 "history": [
  {
   "id": "run_23sbcmudtyeu",
   "outcome": "succeeded",
   "trigger": "manual",
   "added": 18,
   "sources_failed": 0
  },
  {
   "id": "run_dw7y7bp7rnnw",
   "outcome": "succeeded",
   "trigger": "manual",
   "added": 1,
   "sources_failed": 0
  },
  {
   "id": "run_i2c7vdjpmdox",
   "outcome": "completed_with_issues",
   "trigger": "manual",
   "added": 0,
   "sources_failed": 3
  }
 ],
 "list": {
  "titles": [
   "Today, 8:32 AM",
   "Today, 8:31 AM",
   "Today, 8:31 AM"
  ],
  "metas": [
   "0 new · 0m 12s · manual",
   "1 new · 0m 09s · manual",
   "18 new · 0m 09s · manual"
  ],
  "words": [
   "Completed with issues:",
   "Succeeded:",
   "Succeeded:"
  ],
  "flags": [
   "3 failed"
  ],
  "tones": [
   "warning",
   "success",
   "success"
  ],
  "current": "Today, 8:32 AM",
  "search": ""
 },
 "header": "Scheduled every 6 hours · next at 12:00 PM (in 3h 28m)",
 "detail": {
  "heading": "Today, 8:32 AM",
  "badge": "Completed with issues",
  "meta": "run_i2c7vdjpmdox · Manual · took 0m 12s"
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
   "time": "0:03",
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
   "summary": "19 new articles available at /v1/articles"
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
   "Today, 8:32 AM"
  ],
  "metas": [
   "0 new · 0m 12s · manual"
  ],
  "flags": [
   "3 failed"
  ]
 },
 "chosen": {
  "path": "/runs?run=run_23sbcmudtyeu",
  "heading": "Today, 8:31 AM",
  "badge": "Succeeded",
  "meta": "run_23sbcmudtyeu · Manual · took 0m 09s",
  "tiles": [
   "18",
   "1",
   "6",
   "0"
  ],
  "issues": [
   "Warning: Items held for review · Faith & Fitness Weekly"
  ],
  "noIssues": null
 },
 "opened": {
  "path": "/runs?run=run_dw7y7bp7rnnw",
  "current": "Today, 8:31 AM",
  "badge": "Succeeded",
  "meta": "run_dw7y7bp7rnnw · Manual · took 0m 09s",
  "tiles": [
   "1",
   "0",
   "6",
   "0"
  ]
 },
 "served": {
  "id": "run_i2c7vdjpmdox",
  "worker": "collection",
  "trigger": "manual",
  "started_at": "2026-11-28T13:32:01.000383+00:00",
  "finished_at": "2026-11-28T13:32:13.661309+00:00",
  "duration_ms": 12660,
  "outcome": "completed_with_issues",
  "failure_reason": null,
  "correlation_id": null,
  "added": 0,
  "updated": 19,
  "unchanged": 1,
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
    "duration_ms": 3018,
    "counts": {
     "sources_ok": 6,
     "sources_failed": 3
    },
    "reason": null
   },
   {
    "stage": "parse",
    "status": "done",
    "duration_ms": 0,
    "counts": {
     "items": 20
    },
    "reason": null
   },
   {
    "stage": "classify",
    "status": "done_with_warnings",
    "duration_ms": 0,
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
    "duration_ms": 8,
    "counts": {
     "added": 0,
     "updated": 19,
     "unchanged": 1
    },
    "reason": null
   },
   {
    "stage": "publish",
    "status": "done",
    "duration_ms": 8,
    "counts": {
     "published": 19
    },
    "reason": null
   }
  ],
  "issues": [
   {
    "id": "iss_6gpdwimfsgrn",
    "severity": "error",
    "kind": "source_not_found",
    "subject_type": "source",
    "subject_id": "src_lvuvdfathgxh",
    "subject_name": "St. Brendan's Parish Athletics",
    "detail": "Nothing was found at https://stbrendans.example/athletics/feed.",
    "consecutive_runs": 1,
    "since": "2026-11-28T13:32:10.661904+00:00",
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_q3gxojjschpf",
    "severity": "error",
    "kind": "source_blocked",
    "subject_type": "source",
    "subject_id": "src_nzoovhxeeopw",
    "subject_name": "Lakeshore Wellness Collective",
    "detail": "The site's robots.txt asks Keryx not to read https://lakeshorewellness.example/feed.",
    "consecutive_runs": 1,
    "since": "2026-11-28T13:32:10.666815+00:00",
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_sl3ppt3ysniy",
    "severity": "error",
    "kind": "source_blocked",
    "subject_type": "source",
    "subject_id": "src_7vccazvn76zb",
    "subject_name": "Harvest Hoops League",
    "detail": "The site refused the request for https://harvesthoops.example/feed.",
    "consecutive_runs": 1,
    "since": "2026-11-28T13:32:13.648292+00:00",
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_73qodgvubwuk",
    "severity": "warning",
    "kind": "items_held",
    "subject_type": "source",
    "subject_id": "src_5qm3v7cidiy3",
    "subject_name": "Faith & Fitness Weekly",
    "detail": "2 items held for review: their relevance score is between 0.45 and 0.60.",
    "consecutive_runs": 3,
    "since": "2026-11-28T13:31:50.203389+00:00",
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
