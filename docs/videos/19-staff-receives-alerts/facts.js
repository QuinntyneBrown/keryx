// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4319",
 "api": "localhost:5219",
 "before": {
  "heading": "Alerts",
  "hint": "Who hears about problems.",
  "email": "",
  "streak": "3",
  "suffix": "runs in a row",
  "switches": {
   "When a whole run fails": "true",
   "Daily digest of held articles": "true"
  }
 },
 "unsaved": "You have unsaved changes.",
 "saved": "Saved at 9:22 AM. Keryx now collects every 6 hours — the next run is at 12:00 PM.",
 "settings": {
  "alert_email": "miriam.okafor@keryx.example",
  "alert_failure_streak": 3,
  "alert_on_run_failure": true,
  "daily_digest": true
 },
 "collected": [
  {
   "id": "run_ppnvvzsbwdan",
   "outcome": "completed_with_issues",
   "sources_failed": 3,
   "mails": 0,
   "subjects": []
  },
  {
   "id": "run_agch7f2ugzd3",
   "outcome": "completed_with_issues",
   "sources_failed": 3,
   "mails": 0,
   "subjects": []
  },
  {
   "id": "run_twfynd2mbno6",
   "outcome": "completed_with_issues",
   "sources_failed": 3,
   "mails": 3,
   "subjects": [
    "Keryx: St. Brendan's Parish Athletics has failed 3 runs in a row",
    "Keryx: Lakeshore Wellness Collective has failed 3 runs in a row",
    "Keryx: Harvest Hoops League has failed 3 runs in a row"
   ]
  }
 ],
 "sourceMail": [
  {
   "at": "2026-11-28T14:23:30.819Z",
   "from": "Keryx <alerts@keryx.example>",
   "to": "miriam.okafor@keryx.example",
   "subject": "Keryx: St. Brendan's Parish Athletics has failed 3 runs in a row",
   "lines": [
    "St. Brendan's Parish Athletics has failed 3 collection runs in a row, since Sat 28 Nov, 9:23 AM.",
    "",
    "Reason: Feed returned 404. Nothing was found at https://stbrendans.example/athletics/feed.",
    "",
    "See the latest run: http://localhost:4319/runs?run=run_twfynd2mbno6",
    "",
    "You won't get another e-mail about this until the source recovers and fails again. To stop these e-mails for this problem, mute the issue on the run.",
    "",
    "Change alerts in Settings: http://localhost:4319/settings"
   ]
  },
  {
   "at": "2026-11-28T14:23:30.867Z",
   "from": "Keryx <alerts@keryx.example>",
   "to": "miriam.okafor@keryx.example",
   "subject": "Keryx: Lakeshore Wellness Collective has failed 3 runs in a row",
   "lines": [
    "Lakeshore Wellness Collective has failed 3 collection runs in a row, since Sat 28 Nov, 9:23 AM.",
    "",
    "Reason: Source blocked Keryx. The site's robots.txt asks Keryx not to read https://lakeshorewellness.example/feed.",
    "",
    "See the latest run: http://localhost:4319/runs?run=run_twfynd2mbno6",
    "",
    "You won't get another e-mail about this until the source recovers and fails again. To stop these e-mails for this problem, mute the issue on the run.",
    "",
    "Change alerts in Settings: http://localhost:4319/settings"
   ]
  },
  {
   "at": "2026-11-28T14:23:30.898Z",
   "from": "Keryx <alerts@keryx.example>",
   "to": "miriam.okafor@keryx.example",
   "subject": "Keryx: Harvest Hoops League has failed 3 runs in a row",
   "lines": [
    "Harvest Hoops League has failed 3 collection runs in a row, since Sat 28 Nov, 9:23 AM.",
    "",
    "Reason: Source blocked Keryx. The site refused the request for https://harvesthoops.example/feed.",
    "",
    "See the latest run: http://localhost:4319/runs?run=run_twfynd2mbno6",
    "",
    "You won't get another e-mail about this until the source recovers and fails again. To stop these e-mails for this problem, mute the issue on the run.",
    "",
    "Change alerts in Settings: http://localhost:4319/settings"
   ]
  }
 ],
 "link": "http://localhost:4319/runs?run=run_twfynd2mbno6",
 "streakRun": {
  "heading": "Today, 9:23 AM",
  "badge": "Completed with issues",
  "meta": "run_twfynd2mbno6 · Manual · took 0m 13s",
  "steps": [
   {
    "name": "Fetch sources",
    "word": "Done with warnings:",
    "summary": "6 of 9 sources fetched · 3 failed"
   },
   {
    "name": "Parse & extract",
    "word": "Done:",
    "summary": "19 candidate items from feeds, pages and posts"
   },
   {
    "name": "Classify relevance",
    "word": "Done with warnings:",
    "summary": "14 relevant · 2 held for review · 3 off-topic"
   },
   {
    "name": "Deduplicate",
    "word": "Done:",
    "summary": "0 duplicates merged with existing articles · 1 rejected"
   },
   {
    "name": "Store",
    "word": "Done:",
    "summary": "Saved to articles table"
   },
   {
    "name": "Publish to API",
    "word": "Done:",
    "summary": "0 new articles available at /v1/articles"
   }
  ],
  "issues": [
   {
    "title": "Error: Feed returned 404 · St. Brendan's Parish Athletics"
   },
   {
    "title": "Error: Source blocked Keryx · Lakeshore Wellness Collective"
   },
   {
    "title": "Error: Source blocked Keryx · Harvest Hoops League"
   },
   {
    "title": "Warning: Items held for review · Faith & Fitness Weekly"
   }
  ],
  "streaks": [
   "Failing 3 runs in a row",
   "Failing 3 runs in a row",
   "Failing 3 runs in a row",
   null
  ]
 },
 "connectionCut": {
  "ended": true,
  "lastStatement": "COMMIT"
 },
 "failedRun": {
  "id": "run_zcgyruqqhofx",
  "outcome": "failed"
 },
 "failedMail": [
  {
   "at": "2026-11-28T14:23:44.226Z",
   "from": "Keryx <alerts@keryx.example>",
   "to": "miriam.okafor@keryx.example",
   "subject": "Keryx: a collection run failed",
   "lines": [
    "The collection run that started Sat 28 Nov, 9:23 AM failed before it finished.",
    "",
    "Reason: The run stopped unexpectedly.",
    "Reference: 67eaa99e28a6c6a3e339c0bc7b873200",
    "",
    "See the run: http://localhost:4319/runs?run=run_zcgyruqqhofx",
    "",
    "Change alerts in Settings: http://localhost:4319/settings"
   ]
  }
 ],
 "failedView": {
  "heading": "Today, 9:23 AM",
  "badge": "Failed",
  "meta": "run_zcgyruqqhofx · Manual · took 0m 12s",
  "steps": [
   {
    "name": "Fetch sources",
    "word": "Not run:",
    "summary": "Skipped"
   },
   {
    "name": "Parse & extract",
    "word": "Not run:",
    "summary": "Skipped"
   },
   {
    "name": "Classify relevance",
    "word": "Not run:",
    "summary": "Skipped"
   },
   {
    "name": "Deduplicate",
    "word": "Not run:",
    "summary": "Skipped"
   },
   {
    "name": "Store",
    "word": "Not run:",
    "summary": "Skipped"
   },
   {
    "name": "Publish to API",
    "word": "Not run:",
    "summary": "Skipped — API still serving previous run"
   }
  ],
  "issues": [
   {
    "title": "Error: Feed returned 404 · St. Brendan's Parish Athletics"
   },
   {
    "title": "Error: Source blocked Keryx · Lakeshore Wellness Collective"
   },
   {
    "title": "Warning: Items held for review · Faith & Fitness Weekly"
   }
  ],
  "streaks": [
   "Failing 4 runs in a row",
   "Failing 4 runs in a row",
   null
  ]
 },
 "runsList": {
  "titles": [
   "Today, 9:23 AM",
   "Today, 9:23 AM",
   "Today, 9:23 AM",
   "Today, 9:22 AM"
  ],
  "words": [
   "Failed:",
   "Completed with issues:",
   "Completed with issues:",
   "Completed with issues:"
  ]
 },
 "stopped": {
  "running": false,
  "outcomeWhileStopped": "running"
 },
 "interruptedRun": {
  "id": "run_uvsnbqlwpw36",
  "outcome": "failed",
  "failure_reason": "interrupted",
  "sources_ok": 0,
  "sources_failed": 0
 },
 "interruptedMail": [
  {
   "at": "2026-11-28T14:23:55.874Z",
   "from": "Keryx <alerts@keryx.example>",
   "to": "miriam.okafor@keryx.example",
   "subject": "Keryx: a collection run failed",
   "lines": [
    "The collection run that started Sat 28 Nov, 9:23 AM failed before it finished.",
    "",
    "Reason: interrupted",
    "",
    "See the run: http://localhost:4319/runs?run=run_uvsnbqlwpw36",
    "",
    "Change alerts in Settings: http://localhost:4319/settings"
   ]
  }
 ],
 "interruptedView": {
  "heading": "Today, 9:23 AM",
  "badge": "Failed",
  "meta": "run_uvsnbqlwpw36 · Manual · took 0m 10s",
  "steps": [
   {
    "name": "Fetch sources",
    "word": "Not run:",
    "summary": "Skipped"
   },
   {
    "name": "Parse & extract",
    "word": "Not run:",
    "summary": "Skipped"
   },
   {
    "name": "Classify relevance",
    "word": "Not run:",
    "summary": "Skipped"
   },
   {
    "name": "Deduplicate",
    "word": "Not run:",
    "summary": "Skipped"
   },
   {
    "name": "Store",
    "word": "Not run:",
    "summary": "Skipped"
   },
   {
    "name": "Publish to API",
    "word": "Not run:",
    "summary": "Skipped — API still serving previous run"
   }
  ],
  "issues": [
   {
    "title": "Error: Feed returned 404 · St. Brendan's Parish Athletics"
   },
   {
    "title": "Error: Source blocked Keryx · Lakeshore Wellness Collective"
   },
   {
    "title": "Warning: Items held for review · Faith & Fitness Weekly"
   }
  ],
  "streaks": [
   "Failing 5 runs in a row",
   "Failing 5 runs in a row",
   null
  ]
 },
 "held": [
  "Why strength training belongs in your faith routine",
  "How one church built a wellness habit that lasts"
 ],
 "clock": {
  "now": "2026-11-29T12:59:30.000Z",
  "toronto": "Nov 29, 2026, 7:59:30 a.m."
 },
 "digest": {
  "at": "2026-11-29T13:00:00.106Z",
  "from": "Keryx <alerts@keryx.example>",
  "to": "miriam.okafor@keryx.example",
  "subject": "Keryx: 2 articles need review",
  "lines": [
   "2 articles are waiting in Needs review.",
   "",
   "- How one church built a wellness habit that lasts",
   "- Why strength training belongs in your faith routine",
   "",
   "Review them: http://localhost:4319/articles?status=needs_review",
   "",
   "Change alerts in Settings: http://localhost:4319/settings"
  ]
 },
 "otherMailAfterMove": [],
 "reviewLink": "http://localhost:4319/articles?status=needs_review",
 "reviewRows": [
  "Why strength training belongs in your faith routine Faith & Fitness Weekly · 22h ago Faith & Wellness Global 0.48 Needs review",
  "How one church built a wellness habit that lasts Faith & Fitness Weekly · 22h ago Faith & Wellness Global 0.48 Needs review"
 ],
 "digestRuns": [
  {
   "id": "run_5tfcaehhoiqr",
   "trigger": "schedule",
   "outcome": "succeeded",
   "started_at": "2026-11-29T13:00:00.007237+00:00",
   "finished_at": "2026-11-29T13:00:00.112224+00:00"
  }
 ],
 "runsScreenListsDigest": false
};
