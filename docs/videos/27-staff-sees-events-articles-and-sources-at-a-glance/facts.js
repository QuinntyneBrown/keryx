// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4327",
 "api": "localhost:5227",
 "added": [
  {
   "id": "crd_bqkzul37sx73",
   "type": "latest_articles",
   "size": "tall",
   "settings": {
    "category": "any",
    "count": 5,
    "region": "any",
    "status": "any"
   }
  },
  {
   "id": "crd_igfsvkcpwqxx",
   "type": "source_feed",
   "size": "tall",
   "settings": {
    "count": 5,
    "source": "src_cqsysq4jvudu"
   }
  }
 ],
 "titles": [
  "Next event",
  "New articles · 24 hours",
  "Needs review",
  "Collection",
  "Upcoming events · 7 days",
  "Live collection",
  "Failing sources",
  "Upcoming events · 30 days",
  "API requests · 24 hours",
  "Latest articles",
  "Toronto Church Sports Network"
 ],
 "empty": {
  "Upcoming events · 7 days": {
   "title": "No upcoming events in the next 7 days",
   "text": "Events show here as Keryx collects them from its sources.",
   "action": null
  },
  "Latest articles": {
   "title": "No articles yet",
   "text": "Articles show here as Keryx collects them from its sources.",
   "action": null
  },
  "Toronto Church Sports Network": {
   "title": "No items from Toronto Church Sports Network yet",
   "text": "Its articles show here as Keryx collects them.",
   "action": null
  },
  "Failing sources": {
   "title": "No failing sources",
   "text": "Every source responded in the last run.",
   "action": null
  },
  "Collection": {
   "title": "No collection is running · next at 6:00 AM",
   "text": "Runs show here once the first collection has run.",
   "action": null
  }
 },
 "run": {
  "id": "run_fuh5c7nrtleg",
  "outcome": "completed_with_issues",
  "added": 20,
  "sources_ok": 6,
  "sources_failed": 3
 },
 "stored": {
  "articles": "20",
  "events": "4"
 },
 "events": {
  "screen": {
   "titles": [
    "Hill run and breakfast at a Toronto church (opens in a new tab)"
   ],
   "metas": [
    "Thu · 8:30 AM · Riverdale Park East, Toronto"
   ],
   "links": [
    "https://redeemedrun.example/news/hill-run"
   ]
  },
  "served": {
   "events": [
    {
     "id": "evt_qyreluj7b2tc",
     "title": "Hill run and breakfast at a Toronto church",
     "starts_at": "2026-12-03T13:30:00+00:00",
     "time_zone": "America/Toronto",
     "place": "Riverdale Park East, Toronto",
     "source_url": "https://redeemedrun.example/news/hill-run"
    }
   ],
   "region": null,
   "card_id": "crd_ar7d7nbewbot",
   "type": "events_list",
   "state": "ready",
   "read_at": "2026-11-29T07:21:28.645322+00:00"
  }
 },
 "failingScroll": {
  "last": "Error: Source blocked Keryx Harvest Hoops League Today, 2:21 AM",
  "pageMoved": false
 },
 "failing": {
  "titles": [
   "Feed returned 404",
   "Source blocked Keryx",
   "Source blocked Keryx"
  ],
  "sources": [
   "St. Brendan's Parish Athletics",
   "Lakeshore Wellness Collective",
   "Harvest Hoops League"
  ],
  "severities": [
   "Error:",
   "Error:",
   "Error:"
  ],
  "links": [
   "/runs?run=run_fuh5c7nrtleg",
   "/runs?run=run_fuh5c7nrtleg",
   "/runs?run=run_fuh5c7nrtleg"
  ],
  "served": {
   "sources": [
    {
     "source_id": "src_dnru6w6nxclu",
     "source_name": "St. Brendan's Parish Athletics",
     "issue": {
      "id": "iss_brcu4jo57gul",
      "run_id": "run_fuh5c7nrtleg",
      "severity": "error",
      "kind": "source_not_found",
      "consecutive_runs": 1,
      "since": "2026-11-29T07:21:24.657507+00:00"
     }
    },
    {
     "source_id": "src_mll463mf3z5n",
     "source_name": "Lakeshore Wellness Collective",
     "issue": {
      "id": "iss_lkmfrdwavnq3",
      "run_id": "run_fuh5c7nrtleg",
      "severity": "error",
      "kind": "source_blocked",
      "consecutive_runs": 1,
      "since": "2026-11-29T07:21:25.566529+00:00"
     }
    },
    {
     "source_id": "src_alia2qthyejo",
     "source_name": "Harvest Hoops League",
     "issue": {
      "id": "iss_klfr62zwh3fq",
      "run_id": "run_fuh5c7nrtleg",
      "severity": "error",
      "kind": "source_blocked",
      "consecutive_runs": 1,
      "since": "2026-11-29T07:21:27.559442+00:00"
     }
    }
   ],
   "card_id": "crd_xddibu33ylfz",
   "type": "source_health",
   "state": "ready",
   "read_at": "2026-11-29T07:21:28.918313+00:00"
  }
 },
 "collection": {
  "eyebrow": "Last run",
  "headline": "Completed with 3 failing sources",
  "meta": "Today, 2:21 AM · took 0m 12s · run_fuh5c7nrtleg",
  "next": "Next run 6:00 AM in 3h 39m",
  "served": {
   "run": {
    "last_run": {
     "id": "run_fuh5c7nrtleg",
     "started_at": "2026-11-29T07:21:14.896022+00:00",
     "finished_at": "2026-11-29T07:21:27.679016+00:00",
     "duration_ms": 12782,
     "outcome": "completed_with_issues",
     "failure_code": null,
     "added": 20,
     "sources_ok": 6,
     "sources_checked": 9,
     "sources_total": 9
    },
    "current_run": null,
    "has_sources": true,
    "has_runs": true,
    "next_run_at": "2026-11-29T11:00:00+00:00",
    "time_zone": "America/Toronto"
   },
   "card_id": "crd_wnswpwmkfw4s",
   "type": "run_status",
   "state": "ready",
   "read_at": "2026-11-29T07:21:29.030244+00:00"
  }
 },
 "articlesScroll": {
  "last": "How one church built a wellness habit that lasts (opens in a new tab) Needs review Faith & Fitness Weekly · Global · 6h ago",
  "pageMoved": false
 },
 "articles": {
  "screen": {
   "titles": [
    "Hill run and breakfast at a Toronto church (opens in a new tab)",
    "Fitness night in Toronto: bring a friend to the church gym (opens in a new tab)",
    "Redeemer 5K returns to the Toronto waterfront (opens in a new tab)",
    "Temple Fit opens a second studio in Mississauga (opens in a new tab)",
    "How one church built a wellness habit that lasts (opens in a new tab)"
   ],
   "metas": [
    "Published Redeemed Run Club · Toronto · 1h ago",
    "Published Toronto Church Sports Network · Toronto · 1h ago",
    "Published Toronto Church Sports Network · Toronto · 2h ago",
    "Published Temple Fit Studio · Mississauga · 5h ago",
    "Needs review Faith & Fitness Weekly · Global · 6h ago"
   ],
   "links": [
    "https://redeemedrun.example/news/hill-run",
    "https://tcsn.example/news/bring-a-friend",
    "https://redeemedrun.example/news/redeemer-5k",
    "https://templefit.example/news/second-studio",
    "https://faithfitnessweekly.example/news/wellness-habit"
   ]
  },
  "badges": [
   "Published",
   "Published",
   "Published",
   "Published",
   "Needs review"
  ],
  "served": {
   "articles": [
    {
     "id": "art_fbo5subjj4mz",
     "title": "Hill run and breakfast at a Toronto church",
     "organization": "Redeemed Run Club",
     "region": "Toronto",
     "status": "published",
     "listed_at": "2026-11-29T06:21:10+00:00",
     "url": "https://redeemedrun.example/news/hill-run"
    },
    {
     "id": "art_kltstqsjl6ln",
     "title": "Fitness night in Toronto: bring a friend to the church gym",
     "organization": "Toronto Church Sports Network",
     "region": "Toronto",
     "status": "published",
     "listed_at": "2026-11-29T06:21:10+00:00",
     "url": "https://tcsn.example/news/bring-a-friend"
    },
    {
     "id": "art_a6znuhkj7dtw",
     "title": "Redeemer 5K returns to the Toronto waterfront",
     "organization": "Toronto Church Sports Network",
     "region": "Toronto",
     "status": "published",
     "listed_at": "2026-11-29T05:21:10+00:00",
     "url": "https://redeemedrun.example/news/redeemer-5k"
    },
    {
     "id": "art_6lptweria4ab",
     "title": "Temple Fit opens a second studio in Mississauga",
     "organization": "Temple Fit Studio",
     "region": "Mississauga",
     "status": "published",
     "listed_at": "2026-11-29T02:21:10+00:00",
     "url": "https://templefit.example/news/second-studio"
    },
    {
     "id": "art_knrm6dqygqug",
     "title": "How one church built a wellness habit that lasts",
     "organization": "Faith & Fitness Weekly",
     "region": "Global",
     "status": "needs_review",
     "listed_at": "2026-11-29T01:21:10+00:00",
     "url": "https://faithfitnessweekly.example/news/wellness-habit"
    }
   ],
   "card_id": "crd_bqkzul37sx73",
   "type": "latest_articles",
   "state": "ready",
   "read_at": "2026-11-29T07:21:29.560865+00:00"
  }
 },
 "feed": {
  "screen": {
   "titles": [
    "Fitness night in Toronto: bring a friend to the church gym (opens in a new tab)",
    "Redeemer 5K returns to the Toronto waterfront (opens in a new tab)",
    "Harvest Hoops tips off in Pickering church gyms (opens in a new tab)"
   ],
   "metas": [
    "1h ago",
    "2h ago",
    "15h ago"
   ],
   "links": [
    "https://tcsn.example/news/bring-a-friend",
    "https://redeemedrun.example/news/redeemer-5k",
    "https://tcsn.example/news/hoops-tip-off"
   ]
  },
  "served": {
   "source": {
    "id": "src_cqsysq4jvudu",
    "name": "Toronto Church Sports Network"
   },
   "items": [
    {
     "id": "art_kltstqsjl6ln",
     "title": "Fitness night in Toronto: bring a friend to the church gym",
     "listed_at": "2026-11-29T06:21:10+00:00",
     "url": "https://tcsn.example/news/bring-a-friend"
    },
    {
     "id": "art_a6znuhkj7dtw",
     "title": "Redeemer 5K returns to the Toronto waterfront",
     "listed_at": "2026-11-29T05:21:10+00:00",
     "url": "https://redeemedrun.example/news/redeemer-5k"
    },
    {
     "id": "art_asave5klpjq7",
     "title": "Harvest Hoops tips off in Pickering church gyms",
     "listed_at": "2026-11-28T16:21:10+00:00",
     "url": "https://tcsn.example/news/hoops-tip-off"
    }
   ],
   "card_id": "crd_igfsvkcpwqxx",
   "type": "source_feed",
   "state": "ready",
   "read_at": "2026-11-29T07:21:29.566167+00:00"
  }
 },
 "markup": {
  "text": "Fitness night in Toronto: bring a friend to the church gym (opens in a new tab)",
  "bold": 0,
  "tag": "a",
  "href": "https://tcsn.example/news/bring-a-friend"
 },
 "stored_titles": [
  [
   "Fitness night in Toronto: bring a friend to the church gym",
   "https://tcsn.example/news/bring-a-friend"
  ]
 ],
 "bounded": {
  "articles": 5,
  "feed": 3,
  "events": 1,
  "live": 20
 },
 "removedSource": {
  "status": 204
 },
 "removed": {
  "title": "This card’s source was removed",
  "text": "Pick another source, or remove the card.",
  "action": "Configure card",
  "served": {
   "source": {
    "id": "src_cqsysq4jvudu",
    "name": "Toronto Church Sports Network"
   },
   "items": [],
   "card_id": "crd_igfsvkcpwqxx",
   "type": "source_feed",
   "state": "source_removed",
   "read_at": "2026-11-29T07:21:30.387038+00:00"
  },
  "others": 1
 }
};
