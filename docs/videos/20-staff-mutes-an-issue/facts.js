// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4320",
 "api": "localhost:5220",
 "alerts": {
  "to": "alerts@keryx.example",
  "streak": 3
 },
 "first": {
  "id": "run_cgyu423lvbiw",
  "outcome": "completed_with_issues",
  "sources_ok": 6,
  "sources_failed": 3
 },
 "firstIssues": [
  {
   "id": "iss_6ff7a6vtt5ni",
   "kind": "source_not_found",
   "source": "St. Brendan's Parish Athletics",
   "consecutive_runs": 1,
   "muted": false,
   "state": "open"
  },
  {
   "id": "iss_zry5c3b4d5pt",
   "kind": "source_blocked",
   "source": "Lakeshore Wellness Collective",
   "consecutive_runs": 1,
   "muted": false,
   "state": "open"
  },
  {
   "id": "iss_vod2xo6vdvhc",
   "kind": "source_blocked",
   "source": "Harvest Hoops League",
   "consecutive_runs": 1,
   "muted": false,
   "state": "open"
  },
  {
   "id": "iss_r2m44oo3rle2",
   "kind": "items_held",
   "source": "Faith & Fitness Weekly",
   "consecutive_runs": 1,
   "muted": false,
   "state": "open"
  }
 ],
 "openBefore": {
  "total": 4,
  "sources": [
   "St. Brendan's Parish Athletics",
   "Lakeshore Wellness Collective",
   "Harvest Hoops League",
   "Faith & Fitness Weekly"
  ]
 },
 "attentionBefore": {
  "note": "4 open",
  "titles": [
   "Feed returned 404",
   "Source blocked Keryx",
   "Source blocked Keryx",
   "Items held for review"
  ],
  "sources": [
   "St. Brendan's Parish Athletics",
   "Lakeshore Wellness Collective",
   "Harvest Hoops League",
   "Faith & Fitness Weekly"
  ],
  "metas": [
   "Today, 8:36 AM",
   "Today, 8:36 AM",
   "Today, 8:36 AM",
   "Today, 8:36 AM"
  ]
 },
 "issuesBefore": {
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
  ],
  "mutes": 4,
  "mutedBadges": 0
 },
 "toast": {
  "title": "Issue muted",
  "text": "“Source blocked Keryx” no longer raises alerts for Lakeshore Wellness Collective.",
  "action": "Undo"
 },
 "afterMute": {
  "badges": [
   "Muted"
  ],
  "unmute": "Unmute",
  "focused": true,
  "issues": [
   {
    "id": "iss_6ff7a6vtt5ni",
    "kind": "source_not_found",
    "source": "St. Brendan's Parish Athletics",
    "consecutive_runs": 1,
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_zry5c3b4d5pt",
    "kind": "source_blocked",
    "source": "Lakeshore Wellness Collective",
    "consecutive_runs": 1,
    "muted": true,
    "state": "muted"
   },
   {
    "id": "iss_vod2xo6vdvhc",
    "kind": "source_blocked",
    "source": "Harvest Hoops League",
    "consecutive_runs": 1,
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_r2m44oo3rle2",
    "kind": "items_held",
    "source": "Faith & Fitness Weekly",
    "consecutive_runs": 1,
    "muted": false,
    "state": "open"
   }
  ],
  "open": {
   "total": 3,
   "sources": [
    "St. Brendan's Parish Athletics",
    "Harvest Hoops League",
    "Faith & Fitness Weekly"
   ]
  }
 },
 "afterUndo": {
  "badges": 0,
  "mutes": 4,
  "issues": [
   {
    "id": "iss_6ff7a6vtt5ni",
    "kind": "source_not_found",
    "source": "St. Brendan's Parish Athletics",
    "consecutive_runs": 1,
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_zry5c3b4d5pt",
    "kind": "source_blocked",
    "source": "Lakeshore Wellness Collective",
    "consecutive_runs": 1,
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_vod2xo6vdvhc",
    "kind": "source_blocked",
    "source": "Harvest Hoops League",
    "consecutive_runs": 1,
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_r2m44oo3rle2",
    "kind": "items_held",
    "source": "Faith & Fitness Weekly",
    "consecutive_runs": 1,
    "muted": false,
    "state": "open"
   }
  ],
  "open": {
   "total": 4,
   "sources": [
    "St. Brendan's Parish Athletics",
    "Lakeshore Wellness Collective",
    "Harvest Hoops League",
    "Faith & Fitness Weekly"
   ]
  }
 },
 "mutedAgain": {
  "issues": [
   {
    "id": "iss_6ff7a6vtt5ni",
    "kind": "source_not_found",
    "source": "St. Brendan's Parish Athletics",
    "consecutive_runs": 1,
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_zry5c3b4d5pt",
    "kind": "source_blocked",
    "source": "Lakeshore Wellness Collective",
    "consecutive_runs": 1,
    "muted": true,
    "state": "muted"
   },
   {
    "id": "iss_vod2xo6vdvhc",
    "kind": "source_blocked",
    "source": "Harvest Hoops League",
    "consecutive_runs": 1,
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_r2m44oo3rle2",
    "kind": "items_held",
    "source": "Faith & Fitness Weekly",
    "consecutive_runs": 1,
    "muted": false,
    "state": "open"
   }
  ],
  "open": {
   "total": 3,
   "sources": [
    "St. Brendan's Parish Athletics",
    "Harvest Hoops League",
    "Faith & Fitness Weekly"
   ]
  }
 },
 "attentionMuted": {
  "note": "3 open",
  "titles": [
   "Feed returned 404",
   "Source blocked Keryx",
   "Items held for review"
  ],
  "sources": [
   "St. Brendan's Parish Athletics",
   "Harvest Hoops League",
   "Faith & Fitness Weekly"
  ],
  "metas": [
   "Today, 8:36 AM",
   "Today, 8:36 AM",
   "Today, 8:36 AM"
  ]
 },
 "later": [
  {
   "id": "run_trwpukxuoi2t",
   "outcome": "completed_with_issues"
  },
  {
   "id": "run_bvehklk6icyj",
   "outcome": "completed_with_issues"
  }
 ],
 "thirdIssues": [
  {
   "id": "iss_6ff7a6vtt5ni",
   "kind": "source_not_found",
   "source": "St. Brendan's Parish Athletics",
   "consecutive_runs": 3,
   "muted": false,
   "state": "open"
  },
  {
   "id": "iss_zry5c3b4d5pt",
   "kind": "source_blocked",
   "source": "Lakeshore Wellness Collective",
   "consecutive_runs": 3,
   "muted": true,
   "state": "muted"
  },
  {
   "id": "iss_vod2xo6vdvhc",
   "kind": "source_blocked",
   "source": "Harvest Hoops League",
   "consecutive_runs": 3,
   "muted": false,
   "state": "open"
  },
  {
   "id": "iss_r2m44oo3rle2",
   "kind": "items_held",
   "source": "Faith & Fitness Weekly",
   "consecutive_runs": 3,
   "muted": false,
   "state": "open"
  }
 ],
 "openThird": {
  "total": 3,
  "sources": [
   "St. Brendan's Parish Athletics",
   "Harvest Hoops League",
   "Faith & Fitness Weekly"
  ]
 },
 "mail": [
  {
   "to": "alerts@keryx.example",
   "subject": "Keryx: St. Brendan's Parish Athletics has failed 3 runs in a row",
   "lakeshore": false,
   "first": [
    "St. Brendan's Parish Athletics has failed 3 collection runs in a row, since Sat 28 Nov, 8:36 AM.",
    "Reason: Feed returned 404. Nothing was found at https://stbrendans.example/athletics/feed.",
    "See the latest run: http://localhost:4320/runs?run=run_bvehklk6icyj",
    "You won't get another e-mail about this until the source recovers and fails again. To stop these e-mails for this problem, mute the issue on the run."
   ]
  },
  {
   "to": "alerts@keryx.example",
   "subject": "Keryx: Harvest Hoops League has failed 3 runs in a row",
   "lakeshore": false,
   "first": [
    "Harvest Hoops League has failed 3 collection runs in a row, since Sat 28 Nov, 8:36 AM.",
    "Reason: Source blocked Keryx. The site refused the request for https://harvesthoops.example/feed.",
    "See the latest run: http://localhost:4320/runs?run=run_bvehklk6icyj",
    "You won't get another e-mail about this until the source recovers and fails again. To stop these e-mails for this problem, mute the issue on the run."
   ]
  }
 ],
 "issuesThird": {
  "titles": [
   "Error: Feed returned 404 · St. Brendan's Parish Athletics",
   "Error: Source blocked Keryx · Lakeshore Wellness Collective Muted",
   "Error: Source blocked Keryx · Harvest Hoops League",
   "Warning: Items held for review · Faith & Fitness Weekly"
  ],
  "streaks": [
   "Failing 3 runs in a row",
   "Failing 3 runs in a row",
   "Failing 3 runs in a row",
   null
  ],
  "badges": [
   "Muted"
  ]
 },
 "attentionThird": {
  "note": "3 open",
  "titles": [
   "Feed returned 404",
   "Source blocked Keryx",
   "Items held for review"
  ],
  "sources": [
   "St. Brendan's Parish Athletics",
   "Harvest Hoops League",
   "Faith & Fitness Weekly"
  ],
  "metas": [
   "3 runs in a row · since Today, 8:36 AM",
   "3 runs in a row · since Today, 8:36 AM",
   "3 runs in a row · since Today, 8:36 AM"
  ]
 },
 "afterUnmute": {
  "toasts": 0,
  "issues": [
   {
    "id": "iss_6ff7a6vtt5ni",
    "kind": "source_not_found",
    "source": "St. Brendan's Parish Athletics",
    "consecutive_runs": 3,
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_zry5c3b4d5pt",
    "kind": "source_blocked",
    "source": "Lakeshore Wellness Collective",
    "consecutive_runs": 3,
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_vod2xo6vdvhc",
    "kind": "source_blocked",
    "source": "Harvest Hoops League",
    "consecutive_runs": 3,
    "muted": false,
    "state": "open"
   },
   {
    "id": "iss_r2m44oo3rle2",
    "kind": "items_held",
    "source": "Faith & Fitness Weekly",
    "consecutive_runs": 3,
    "muted": false,
    "state": "open"
   }
  ],
  "open": {
   "total": 4,
   "sources": [
    "St. Brendan's Parish Athletics",
    "Lakeshore Wellness Collective",
    "Harvest Hoops League",
    "Faith & Fitness Weekly"
   ]
  }
 },
 "attentionUnmuted": {
  "note": "4 open",
  "titles": [
   "Feed returned 404",
   "Source blocked Keryx",
   "Source blocked Keryx",
   "Items held for review"
  ],
  "sources": [
   "St. Brendan's Parish Athletics",
   "Lakeshore Wellness Collective",
   "Harvest Hoops League",
   "Faith & Fitness Weekly"
  ],
  "metas": [
   "3 runs in a row · since Today, 8:36 AM",
   "3 runs in a row · since Today, 8:36 AM",
   "3 runs in a row · since Today, 8:36 AM",
   "3 runs in a row · since Today, 8:36 AM"
  ]
 },
 "fourth": {
  "id": "run_2x5vie72a5vd",
  "outcome": "completed_with_issues",
  "sources_ok": 7,
  "sources_failed": 2
 },
 "fourthIssues": [
  {
   "id": "iss_zry5c3b4d5pt",
   "kind": "source_blocked",
   "source": "Lakeshore Wellness Collective",
   "consecutive_runs": 4,
   "muted": false,
   "state": "open"
  },
  {
   "id": "iss_vod2xo6vdvhc",
   "kind": "source_blocked",
   "source": "Harvest Hoops League",
   "consecutive_runs": 4,
   "muted": false,
   "state": "open"
  },
  {
   "id": "iss_r2m44oo3rle2",
   "kind": "items_held",
   "source": "Faith & Fitness Weekly",
   "consecutive_runs": 4,
   "muted": false,
   "state": "open"
  }
 ],
 "brendanOnThird": {
  "id": "iss_6ff7a6vtt5ni",
  "kind": "source_not_found",
  "source": "St. Brendan's Parish Athletics",
  "consecutive_runs": 3,
  "muted": false,
  "state": "closed"
 },
 "closedMute": {
  "request": "POST /admin/v1/issues/iss_6ff7a6vtt5ni/mute",
  "status": 409,
  "body": {
   "type": "https://tools.ietf.org/html/rfc9110#section-15.5.10",
   "title": "The issue is over.",
   "status": 409,
   "code": "issue_closed",
   "trace_id": "16a496da5467eec45477080c29ecae89"
  }
 },
 "mailAfter": [
  {
   "to": "alerts@keryx.example",
   "subject": "Keryx: Lakeshore Wellness Collective has failed 4 runs in a row"
  }
 ],
 "closedRow": {
  "mute": 0,
  "unmute": 0,
  "text": "Error: Feed returned 404 · St. Brendan's Parish Athletics Nothing was found at https://stbrendans.example/athletics/feed. Failing 3 runs in a row Edit source"
 }
};
