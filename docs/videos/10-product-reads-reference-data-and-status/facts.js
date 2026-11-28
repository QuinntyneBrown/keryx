// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4310",
 "api": "localhost:5210",
 "key": "kx_live_vlIl…",
 "statusBefore": {
  "request": "GET /v1/status",
  "status": 200,
  "headers": {
   "content-type": "application/json; charset=utf-8",
   "cache-control": "private, max-age=60",
   "etag": "\"SXLuEl-v1LhnON6BNyiqwvotJlmnk4QV55qHWmWMEUI\"",
   "ratelimit-limit": "600",
   "ratelimit-remaining": "599"
  },
  "body": {
   "last_run_at": null,
   "status": null,
   "next_run_at": "2026-11-28T17:00:00+00:00",
   "articles_total": 0
  }
 },
 "before": {
  "categories": {
   "status": 200,
   "count": 6,
   "articles": 0
  },
  "regions": {
   "status": 200,
   "count": 14,
   "articles": 0
  }
 },
 "run": {
  "id": "run_e67ytclyrnro",
  "outcome": "completed_with_issues",
  "trigger": "manual",
  "started_at": "2026-11-28T13:28:58.547602+00:00",
  "finished_at": "2026-11-28T13:29:11.440518+00:00",
  "added": 18,
  "sources_ok": 6,
  "sources_total": 9
 },
 "categories": {
  "request": "GET /v1/categories",
  "status": 200,
  "headers": {
   "content-type": "application/json; charset=utf-8",
   "cache-control": "private, max-age=60",
   "etag": "\"93TvlprlBKajRFZvdIjrByy208ns_SebS2TTwabokDs\"",
   "ratelimit-limit": "600",
   "ratelimit-remaining": "596"
  },
  "body": {
   "data": [
    {
     "slug": "events",
     "name": "Events",
     "article_count": 1
    },
    {
     "slug": "races-challenges",
     "name": "Races & Challenges",
     "article_count": 4
    },
    {
     "slug": "gyms-studios",
     "name": "Gyms & Studios",
     "article_count": 3
    },
    {
     "slug": "ministry-programs",
     "name": "Ministry Programs",
     "article_count": 0
    },
    {
     "slug": "nutrition",
     "name": "Nutrition",
     "article_count": 3
    },
    {
     "slug": "faith-wellness",
     "name": "Faith & Wellness",
     "article_count": 2
    }
   ]
  }
 },
 "regions": {
  "request": "GET /v1/regions",
  "status": 200,
  "headers": {
   "content-type": "application/json; charset=utf-8",
   "cache-control": "private, max-age=60",
   "etag": "\"Irglp8fjo2Ul-pAk6acnlkfzo2eRObRvFyXQcrbYBtk\"",
   "ratelimit-limit": "600",
   "ratelimit-remaining": "595"
  },
  "body": {
   "data": [
    {
     "slug": "toronto",
     "name": "Toronto",
     "time_zone": "America/Toronto",
     "article_count": 4
    },
    {
     "slug": "scarborough",
     "name": "Scarborough",
     "time_zone": "America/Toronto",
     "article_count": 0
    },
    {
     "slug": "mississauga",
     "name": "Mississauga",
     "time_zone": "America/Toronto",
     "article_count": 3
    },
    {
     "slug": "brampton",
     "name": "Brampton",
     "time_zone": "America/Toronto",
     "article_count": 0
    },
    {
     "slug": "markham",
     "name": "Markham",
     "time_zone": "America/Toronto",
     "article_count": 2
    },
    {
     "slug": "vaughan",
     "name": "Vaughan",
     "time_zone": "America/Toronto",
     "article_count": 0
    },
    {
     "slug": "oakville",
     "name": "Oakville",
     "time_zone": "America/Toronto",
     "article_count": 3
    },
    {
     "slug": "richmond-hill",
     "name": "Richmond Hill",
     "time_zone": "America/Toronto",
     "article_count": 0
    },
    {
     "slug": "pickering",
     "name": "Pickering",
     "time_zone": "America/Toronto",
     "article_count": 0
    },
    {
     "slug": "ajax",
     "name": "Ajax",
     "time_zone": "America/Toronto",
     "article_count": 0
    },
    {
     "slug": "gta",
     "name": "Greater Toronto Area",
     "time_zone": "America/Toronto",
     "article_count": 0
    },
    {
     "slug": "ontario",
     "name": "Ontario",
     "time_zone": "America/Toronto",
     "article_count": 0
    },
    {
     "slug": "canada",
     "name": "Canada",
     "time_zone": "America/Toronto",
     "article_count": 0
    },
    {
     "slug": "global",
     "name": "Global",
     "time_zone": "Etc/UTC",
     "article_count": 1
    }
   ]
  }
 },
 "status": {
  "request": "GET /v1/status",
  "status": 200,
  "headers": {
   "content-type": "application/json; charset=utf-8",
   "cache-control": "private, max-age=60",
   "etag": "\"CQxQIneD_OjmXy7E6LsFkEAau5nmN_MKefBTj02-XWM\"",
   "ratelimit-limit": "600",
   "ratelimit-remaining": "594"
  },
  "body": {
   "last_run_at": "2026-11-28T13:28:58.547602+00:00",
   "status": "completed_with_issues",
   "next_run_at": "2026-11-28T17:00:00+00:00",
   "articles_total": 13
  }
 },
 "counts": {
  "categories": 6,
  "regions": 14,
  "categoryFields": [
   "slug",
   "name",
   "article_count"
  ],
  "regionFields": [
   "slug",
   "name",
   "time_zone",
   "article_count"
  ],
  "statusFields": [
   "last_run_at",
   "status",
   "next_run_at",
   "articles_total"
  ],
  "inCategories": 13,
  "inRegions": 13,
  "zones": [
   "America/Toronto",
   "Etc/UTC"
  ]
 },
 "times": {
  "lastRunInToronto": "8:28 a.m.",
  "nextRunInToronto": "12:00 p.m.",
  "nextRunBeforeInToronto": "12:00 p.m."
 },
 "filter": {
  "region": {
   "slug": "toronto",
   "name": "Toronto",
   "time_zone": "America/Toronto",
   "article_count": 4
  },
  "category": {
   "slug": "races-challenges",
   "name": "Races & Challenges",
   "article_count": 4
  },
  "request": "GET /v1/articles?region=toronto&category=races-challenges",
  "status": 200,
  "inRegion": {
   "request": "GET /v1/articles?region=toronto",
   "status": 200,
   "count": 4
  },
  "count": 2,
  "next_cursor": null,
  "articles": [
   {
    "title": "Redeemer 5K returns to the Toronto waterfront",
    "organization": "Redeemed Run Club",
    "category": "races-challenges",
    "region": "toronto"
   },
   {
    "title": "Couch to 5K training plan starts in Toronto this month",
    "organization": "Redeemed Run Club",
    "category": "races-challenges",
    "region": "toronto"
   }
  ]
 },
 "unknownRegion": {
  "request": "GET /v1/articles?region=hamilton",
  "status": 400,
  "headers": {
   "content-type": "application/problem+json",
   "cache-control": "no-cache,no-store"
  },
  "body": {
   "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
   "title": "The request is not valid.",
   "status": 400,
   "code": "invalid_filter",
   "errors": {
    "region": [
     "Give region as a slug that /v1/regions lists."
    ]
   },
   "trace_id": "a5b88fefc9840220aeb1b27caf43c817"
  }
 },
 "unknownCategory": {
  "request": "GET /v1/articles?category=pilates",
  "status": 400,
  "headers": {
   "content-type": "application/problem+json",
   "cache-control": "no-cache,no-store"
  },
  "body": {
   "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
   "title": "The request is not valid.",
   "status": 400,
   "code": "invalid_filter",
   "errors": {
    "category": [
     "Give category as a slug that /v1/categories lists."
    ]
   },
   "trace_id": "952c20aea7dfcdcfd1ff1e514091d0ef"
  }
 },
 "noKey": {
  "request": "GET /v1/status",
  "status": 401,
  "headers": {
   "content-type": "application/problem+json; charset=utf-8",
   "www-authenticate": "Bearer"
  },
  "body": {
   "type": "https://tools.ietf.org/html/rfc9110#section-15.5.2",
   "title": "A valid API key is required.",
   "status": 401,
   "trace_id": "4d9ac68255075b0f87a114d375721ad0",
   "code": "invalid_api_key"
  }
 },
 "noKeyEach": [
  {
   "request": "GET /v1/categories",
   "status": 401,
   "code": "invalid_api_key"
  },
  {
   "request": "GET /v1/regions",
   "status": 401,
   "code": "invalid_api_key"
  },
  {
   "request": "GET /v1/status",
   "status": 401,
   "code": "invalid_api_key"
  }
 ],
 "oneScope": {
  "key": "kx_live_x8rW…",
  "scopes": [
   "events:read"
  ],
  "answers": [
   {
    "request": "GET /v1/categories",
    "status": 200,
    "code": null,
    "required_scope": null
   },
   {
    "request": "GET /v1/regions",
    "status": 200,
    "code": null,
    "required_scope": null
   },
   {
    "request": "GET /v1/status",
    "status": 200,
    "code": null,
    "required_scope": null
   },
   {
    "request": "GET /v1/articles",
    "status": 403,
    "code": "insufficient_scope",
    "required_scope": "articles:read"
   }
  ]
 },
 "openapi": {
  "status": 200,
  "paths": [
   "/v1/articles",
   "/v1/articles/{id}",
   "/v1/categories",
   "/v1/events",
   "/v1/events/{id}",
   "/v1/organizations",
   "/v1/organizations/{id}",
   "/v1/regions",
   "/v1/sources",
   "/v1/status"
  ],
  "reference": {
   "/v1/categories": {
    "summary": null,
    "responses": [
     "200",
     "401",
     "403",
     "429"
    ],
    "parameters": []
   },
   "/v1/regions": {
    "summary": null,
    "responses": [
     "200",
     "401",
     "403",
     "429"
    ],
    "parameters": []
   },
   "/v1/status": {
    "summary": null,
    "responses": [
     "200",
     "401",
     "403",
     "429"
    ],
    "parameters": []
   }
  }
 },
 "endpoints": [
  {
   "path": "/v1/categories",
   "description": "Categories and article counts."
  },
  {
   "path": "/v1/regions",
   "description": "Regions, Toronto first, with their time zones and article counts."
  },
  {
   "path": "/v1/status",
   "description": "Last run time and pipeline health, for consumers to show freshness."
  }
 ],
 "menus": {
  "region": [
   "All regions",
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
  "category": [
   "All categories",
   "Events",
   "Races & Challenges",
   "Gyms & Studios",
   "Ministry Programs",
   "Nutrition",
   "Faith & Wellness"
  ]
 },
 "screen": {
  "query": "?status=published&region=toronto&category=races-challenges",
  "rows": 2,
  "range": "Showing 1–2 of 2 articles",
  "region": "Toronto",
  "category": "Races & Challenges",
  "titles": [
   "Couch to 5K training plan starts in Toronto this month",
   "Redeemer 5K returns to the Toronto waterfront"
  ]
 },
 "overview": {
  "eyebrow": "Last run",
  "headline": "Completed with 3 failing sources",
  "meta": "Today, 8:28 AM · took 0m 12s · run_e67ytclyrnro",
  "stats": [
   "New articles 18",
   "Sources OK 6/9",
   "Next run 12:00 PM in 3h 31m"
  ],
  "nextRun": "12:00 PM"
 },
 "statusLast": {
  "request": "GET /v1/status",
  "status": 200,
  "headers": {
   "content-type": "application/json; charset=utf-8",
   "cache-control": "private, max-age=60",
   "etag": "\"CQxQIneD_OjmXy7E6LsFkEAau5nmN_MKefBTj02-XWM\"",
   "ratelimit-limit": "600",
   "ratelimit-remaining": "589"
  },
  "body": {
   "last_run_at": "2026-11-28T13:28:58.547602+00:00",
   "status": "completed_with_issues",
   "next_run_at": "2026-11-28T17:00:00+00:00",
   "articles_total": 13
  }
 },
 "requests": 19
};
