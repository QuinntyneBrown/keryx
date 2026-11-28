// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4308",
 "api": "localhost:5208",
 "run": {
  "outcome": "succeeded",
  "added": 18,
  "sources_ok": 6,
  "sources_total": 6
 },
 "counts": {
  "all": 18,
  "needs_review": 2,
  "published": 13,
  "hidden": 3
 },
 "key": "kx_live_SfJJ…",
 "scopes": [
  "articles:read",
  "events:read",
  "sources:read"
 ],
 "base": {
  "caption": "Base URL",
  "url": "http://localhost:5208/v1"
 },
 "endpoints": [
  {
   "path": "/v1/articles",
   "description": "Published articles, newest first. Filter by region, category, org, since."
  },
  {
   "path": "/v1/articles/{id}",
   "description": "One article with summary, tags and canonical link."
  }
 ],
 "clients": [
  "Christian Fitness"
 ],
 "firstPage": {
  "request": "GET /v1/articles?limit=3",
  "status": 200,
  "headers": {
   "content-type": "application/json; charset=utf-8",
   "cache-control": "private, max-age=60",
   "etag": "\"rBcyMMl_qOjYDibdJsTFiHYd-TEGOjAuY4pxKPXJ5Xc\"",
   "ratelimit-limit": "600",
   "ratelimit-remaining": "599",
   "ratelimit-reset": "60"
  },
  "bytes": 1580,
  "body": {
   "data": [
    {
     "id": "art_6qulxx7hbl3b",
     "title": "Redeemer 5K returns to the Toronto waterfront",
     "organization": "Toronto Church Sports Network",
     "category": "races-challenges",
     "region": "toronto",
     "published_at": "2026-11-28T11:41:51+00:00"
    },
    {
     "id": "art_itksfi2zl7ls",
     "title": "Temple Fit opens a second studio in Mississauga",
     "organization": "Temple Fit Studio",
     "category": "gyms-studios",
     "region": "mississauga",
     "published_at": "2026-11-28T08:41:51+00:00"
    },
    {
     "id": "art_aes6ut4k7xkn",
     "title": "Ride for Refuge: a 50 km charity challenge through Oakville",
     "organization": "Covenant Cycling",
     "category": "races-challenges",
     "region": "oakville",
     "published_at": "2026-11-28T06:41:51+00:00"
    }
   ],
   "next_cursor": "CfDJ8EdsHW7Q3qtL…"
  }
 },
 "pages": [
  {
   "request": "GET /v1/articles?limit=3",
   "status": 200,
   "count": 3,
   "next_cursor": "CfDJ8EdsHW7Q3qtL…"
  },
  {
   "request": "GET /v1/articles?limit=3&cursor=CfDJ8EdsHW7Q3qtL…",
   "status": 200,
   "count": 3,
   "next_cursor": "CfDJ8EdsHW7Q3qtL…"
  },
  {
   "request": "GET /v1/articles?limit=3&cursor=CfDJ8EdsHW7Q3qtL…",
   "status": 200,
   "count": 3,
   "next_cursor": "CfDJ8EdsHW7Q3qtL…"
  },
  {
   "request": "GET /v1/articles?limit=3&cursor=CfDJ8EdsHW7Q3qtL…",
   "status": 200,
   "count": 3,
   "next_cursor": "CfDJ8EdsHW7Q3qtL…"
  },
  {
   "request": "GET /v1/articles?limit=3&cursor=CfDJ8EdsHW7Q3qtL…",
   "status": 200,
   "count": 1,
   "next_cursor": null
  }
 ],
 "paging": {
  "pages": 5,
  "total": 13,
  "distinct": 13,
  "newestFirst": true,
  "lastCursor": null
 },
 "defaultLimit": {
  "request": "GET /v1/articles",
  "status": 200,
  "count": 13,
  "next_cursor": null
 },
 "filters": {
  "region": "toronto",
  "category": "races-challenges",
  "org": {
   "id": "org_yrfqcowwqp7g",
   "name": "Temple Fit Studio"
  },
  "since": "2026-11-28T04:41:51+00:00",
  "results": {
   "region": {
    "request": "GET /v1/articles?region=toronto",
    "status": 200,
    "count": 4,
    "articles": [
     {
      "id": "art_6qulxx7hbl3b",
      "title": "Redeemer 5K returns to the Toronto waterfront",
      "organization": "Toronto Church Sports Network",
      "category": "races-challenges",
      "region": "toronto",
      "published_at": "2026-11-28T11:41:51+00:00"
     },
     {
      "id": "art_ue7z7lhll33g",
      "title": "Sunrise running group now meets twice a week",
      "organization": "Redeemed Run Club",
      "category": "faith-wellness",
      "region": "toronto",
      "published_at": "2026-11-28T04:41:51+00:00"
     },
     {
      "id": "art_sxfflhtdo4sm",
      "title": "Harvest Hoops tips off in Pickering church gyms",
      "organization": "Toronto Church Sports Network",
      "category": "gyms-studios",
      "region": "toronto",
      "published_at": "2026-11-27T22:41:51+00:00"
     },
     {
      "id": "art_z4fcodx2bzoz",
      "title": "Couch to 5K training plan starts in Toronto this month",
      "organization": "Redeemed Run Club",
      "category": "races-challenges",
      "region": "toronto",
      "published_at": "2026-11-27T10:41:51+00:00"
     }
    ]
   },
   "category": {
    "request": "GET /v1/articles?category=races-challenges",
    "status": 200,
    "count": 4,
    "articles": [
     {
      "id": "art_6qulxx7hbl3b",
      "title": "Redeemer 5K returns to the Toronto waterfront",
      "organization": "Toronto Church Sports Network",
      "category": "races-challenges",
      "region": "toronto",
      "published_at": "2026-11-28T11:41:51+00:00"
     },
     {
      "id": "art_aes6ut4k7xkn",
      "title": "Ride for Refuge: a 50 km charity challenge through Oakville",
      "organization": "Covenant Cycling",
      "category": "races-challenges",
      "region": "oakville",
      "published_at": "2026-11-28T06:41:51+00:00"
     },
     {
      "id": "art_z4fcodx2bzoz",
      "title": "Couch to 5K training plan starts in Toronto this month",
      "organization": "Redeemed Run Club",
      "category": "races-challenges",
      "region": "toronto",
      "published_at": "2026-11-27T10:41:51+00:00"
     },
     {
      "id": "art_plboueqpj6pd",
      "title": "A runner's devotional for race week",
      "organization": "Faith & Fitness Weekly",
      "category": "races-challenges",
      "region": "global",
      "published_at": "2026-11-26T17:41:51+00:00"
     }
    ]
   },
   "org": {
    "request": "GET /v1/articles?org=org_yrfqcowwqp7g",
    "status": 200,
    "count": 3,
    "articles": [
     {
      "id": "art_itksfi2zl7ls",
      "title": "Temple Fit opens a second studio in Mississauga",
      "organization": "Temple Fit Studio",
      "category": "gyms-studios",
      "region": "mississauga",
      "published_at": "2026-11-28T08:41:51+00:00"
     },
     {
      "id": "art_jmmvkssutcqh",
      "title": "Strength for every body: a six week bootcamp",
      "organization": "Temple Fit Studio",
      "category": "gyms-studios",
      "region": "mississauga",
      "published_at": "2026-11-27T07:41:51+00:00"
     },
     {
      "id": "art_g3okg33h3i6t",
      "title": "Nutrition night: meal prep for busy families",
      "organization": "Temple Fit Studio",
      "category": "nutrition",
      "region": "mississauga",
      "published_at": "2026-11-26T07:41:51+00:00"
     }
    ]
   },
   "since": {
    "request": "GET /v1/articles?since=2026-11-28T04:41:51+00:00",
    "status": 200,
    "count": 4,
    "articles": [
     {
      "id": "art_6qulxx7hbl3b",
      "title": "Redeemer 5K returns to the Toronto waterfront",
      "organization": "Toronto Church Sports Network",
      "category": "races-challenges",
      "region": "toronto",
      "published_at": "2026-11-28T11:41:51+00:00"
     },
     {
      "id": "art_itksfi2zl7ls",
      "title": "Temple Fit opens a second studio in Mississauga",
      "organization": "Temple Fit Studio",
      "category": "gyms-studios",
      "region": "mississauga",
      "published_at": "2026-11-28T08:41:51+00:00"
     },
     {
      "id": "art_aes6ut4k7xkn",
      "title": "Ride for Refuge: a 50 km charity challenge through Oakville",
      "organization": "Covenant Cycling",
      "category": "races-challenges",
      "region": "oakville",
      "published_at": "2026-11-28T06:41:51+00:00"
     },
     {
      "id": "art_ue7z7lhll33g",
      "title": "Sunrise running group now meets twice a week",
      "organization": "Redeemed Run Club",
      "category": "faith-wellness",
      "region": "toronto",
      "published_at": "2026-11-28T04:41:51+00:00"
     }
    ]
   },
   "together": {
    "request": "GET /v1/articles?region=toronto&category=races-challenges",
    "status": 200,
    "count": 2,
    "articles": [
     {
      "id": "art_6qulxx7hbl3b",
      "title": "Redeemer 5K returns to the Toronto waterfront",
      "organization": "Toronto Church Sports Network",
      "category": "races-challenges",
      "region": "toronto",
      "published_at": "2026-11-28T11:41:51+00:00"
     },
     {
      "id": "art_z4fcodx2bzoz",
      "title": "Couch to 5K training plan starts in Toronto this month",
      "organization": "Redeemed Run Club",
      "category": "races-challenges",
      "region": "toronto",
      "published_at": "2026-11-27T10:41:51+00:00"
     }
    ]
   }
  },
  "total": 13
 },
 "article": {
  "request": "GET /v1/articles/art_6qulxx7hbl3b",
  "status": 200,
  "headers": {
   "content-type": "application/json; charset=utf-8",
   "cache-control": "private, max-age=60",
   "etag": "\"wYjiJbjoYNqV9HE-U7RUvEnn0uraq76oF9aLaMLzsVM\"",
   "ratelimit-limit": "600",
   "ratelimit-remaining": "575",
   "ratelimit-reset": "60"
  },
  "bytes": 688,
  "body": {
   "id": "art_6qulxx7hbl3b",
   "title": "Redeemer 5K returns to the Toronto waterfront",
   "organization": {
    "id": "org_s6wly3s6huhv",
    "name": "Toronto Church Sports Network"
   },
   "category": "races-challenges",
   "region": "toronto",
   "published_at": "2026-11-28T11:41:51+00:00",
   "url": "https://redeemedrun.example/news/redeemer-5k",
   "summary": "From Redeemed Run Club: registration is open for the spring 5K, a church running tradition.",
   "tags": [],
   "collected_at": "2026-11-28T13:41:42.181751+00:00",
   "event_id": "evt_iamsxz4i2bd4",
   "sources": [
    {
     "name": "Toronto Church Sports Network",
     "url": "https://redeemedrun.example/news/redeemer-5k"
    },
    {
     "name": "Redeemed Run Club",
     "url": "https://redeemedrun.example/news/redeemer-5k"
    }
   ]
  }
 },
 "articleFields": {
  "list": [
   "id",
   "title",
   "organization",
   "category",
   "region",
   "published_at",
   "url",
   "summary"
  ],
  "detail": [
   "id",
   "title",
   "organization",
   "category",
   "region",
   "published_at",
   "url",
   "summary",
   "tags",
   "collected_at",
   "event_id",
   "sources"
  ]
 },
 "urls": [
  {
   "id": "art_6qulxx7hbl3b",
   "url": "https://redeemedrun.example/news/redeemer-5k",
   "host": "redeemedrun.example",
   "sourceHosts": [
    "redeemedrun.example",
    "redeemedrun.example"
   ]
  },
  {
   "id": "art_itksfi2zl7ls",
   "url": "https://templefit.example/news/second-studio",
   "host": "templefit.example",
   "sourceHosts": [
    "templefit.example"
   ]
  },
  {
   "id": "art_aes6ut4k7xkn",
   "url": "https://covenantcycling.example/news/ride-for-refuge",
   "host": "covenantcycling.example",
   "sourceHosts": [
    "covenantcycling.example"
   ]
  },
  {
   "id": "art_ue7z7lhll33g",
   "url": "https://redeemedrun.example/news/sunrise-running-group",
   "host": "redeemedrun.example",
   "sourceHosts": [
    "redeemedrun.example"
   ]
  },
  {
   "id": "art_bglvdxivoho6",
   "url": "https://shepherdstable.example/news/healthy-meals",
   "host": "shepherdstable.example",
   "sourceHosts": [
    "shepherdstable.example"
   ]
  },
  {
   "id": "art_sxfflhtdo4sm",
   "url": "https://tcsn.example/news/hoops-tip-off",
   "host": "tcsn.example",
   "sourceHosts": [
    "tcsn.example"
   ]
  },
  {
   "id": "art_z4fcodx2bzoz",
   "url": "https://redeemedrun.example/news/couch-to-5k",
   "host": "redeemedrun.example",
   "sourceHosts": [
    "redeemedrun.example"
   ]
  },
  {
   "id": "art_jmmvkssutcqh",
   "url": "https://templefit.example/news/six-week-bootcamp",
   "host": "templefit.example",
   "sourceHosts": [
    "templefit.example"
   ]
  },
  {
   "id": "art_wh6pq2zet2iz",
   "url": "https://covenantcycling.example/news/recovery-spins",
   "host": "covenantcycling.example",
   "sourceHosts": [
    "covenantcycling.example"
   ]
  },
  {
   "id": "art_zej4f4ezcqwf",
   "url": "https://shepherdstable.example/news/faith-and-food",
   "host": "shepherdstable.example",
   "sourceHosts": [
    "shepherdstable.example"
   ]
  },
  {
   "id": "art_plboueqpj6pd",
   "url": "https://faithfitnessweekly.example/news/runners-devotional",
   "host": "faithfitnessweekly.example",
   "sourceHosts": [
    "faithfitnessweekly.example"
   ]
  },
  {
   "id": "art_g3okg33h3i6t",
   "url": "https://templefit.example/news/nutrition-night",
   "host": "templefit.example",
   "sourceHosts": [
    "templefit.example"
   ]
  },
  {
   "id": "art_acigatvhxuey",
   "url": "https://covenantcycling.example/news/youth-clinic",
   "host": "covenantcycling.example",
   "sourceHosts": [
    "covenantcycling.example"
   ]
  }
 ],
 "withEvent": 3,
 "multiSource": [
  {
   "id": "art_6qulxx7hbl3b",
   "title": "Redeemer 5K returns to the Toronto waterfront",
   "sources": [
    {
     "name": "Toronto Church Sports Network",
     "url": "https://redeemedrun.example/news/redeemer-5k"
    },
    {
     "name": "Redeemed Run Club",
     "url": "https://redeemedrun.example/news/redeemer-5k"
    }
   ]
  }
 ],
 "unknown": {
  "request": "GET /v1/articles/art_000000000000",
  "status": 404,
  "headers": {
   "content-type": "application/problem+json",
   "cache-control": "no-cache,no-store"
  },
  "bytes": 184,
  "body": {
   "type": "https://tools.ietf.org/html/rfc9110#section-15.5.5",
   "title": "The article was not found.",
   "status": 404,
   "code": "article_not_found",
   "trace_id": "a661acf463bd081e45f85f5b24522008"
  }
 },
 "notServed": {
  "answers": [
   {
    "status": "needs_review",
    "title": "Why strength training belongs in your faith routine",
    "request": "GET /v1/articles/art_m6ntjupvzluv",
    "answer": 404,
    "code": "article_not_found",
    "body": {
     "type": "https://tools.ietf.org/html/rfc9110#section-15.5.5",
     "title": "The article was not found.",
     "status": 404,
     "code": "article_not_found"
    }
   },
   {
    "status": "hidden",
    "title": "Volunteers needed for the fall relay",
    "request": "GET /v1/articles/art_noc4qsso2l7o",
    "answer": 404,
    "code": "article_not_found",
    "body": {
     "type": "https://tools.ietf.org/html/rfc9110#section-15.5.5",
     "title": "The article was not found.",
     "status": 404,
     "code": "article_not_found"
    }
   }
  ],
  "sameBody": true
 },
 "cache": {
  "article": {
   "request": "GET /v1/articles/art_6qulxx7hbl3b",
   "status": 200,
   "etag": "\"wYjiJbjoYNqV9HE-U7RUvEnn0uraq76oF9aLaMLzsVM\"",
   "cacheControl": "private, max-age=60",
   "again": {
    "ifNoneMatch": "\"wYjiJbjoYNqV9HE-U7RUvEnn0uraq76oF9aLaMLzsVM\"",
    "status": 304,
    "etag": "\"wYjiJbjoYNqV9HE-U7RUvEnn0uraq76oF9aLaMLzsVM\"",
    "bodyBytes": 0
   }
  },
  "lastPage": {
   "request": "GET /v1/articles",
   "status": 200,
   "etag": "\"o-4D5PXe9xPyKU5XvNjqM4buv6nv_vGfT5CF-2WmBkY\"",
   "cacheControl": "private, max-age=60",
   "nextCursor": null,
   "again": {
    "ifNoneMatch": "\"o-4D5PXe9xPyKU5XvNjqM4buv6nv_vGfT5CF-2WmBkY\"",
    "status": 304,
    "etag": "\"o-4D5PXe9xPyKU5XvNjqM4buv6nv_vGfT5CF-2WmBkY\"",
    "bodyBytes": 0
   }
  },
  "pagedList": {
   "request": "GET /v1/articles?limit=3",
   "status": 200,
   "etag": "\"W645GnvZOsVo9wllfEHVmYIbd7C8QeU4TSMQnrJ3PO8\"",
   "cacheControl": "private, max-age=60",
   "nextCursor": "CfDJ8EdsHW7Q3qtL…",
   "again": {
    "ifNoneMatch": "\"W645GnvZOsVo9wllfEHVmYIbd7C8QeU4TSMQnrJ3PO8\"",
    "status": 200,
    "etag": "\"8vDUaimii2iZ_HLrfH-pCsLRWiG4lwX-mjZ-OcCDPjw\"",
    "bodyBytes": 1580
   }
  }
 },
 "rate": {
  "request": "GET /v1/articles?limit=1",
  "status": 200,
  "limit": "600",
  "remaining": "564",
  "reset": "60"
 },
 "compression": {
  "request": "GET /v1/articles",
  "acceptEncoding": "gzip, br",
  "status": 200,
  "bytes": 5176,
  "contentEncoding": null,
  "vary": null
 },
 "noKey": {
  "request": "GET /v1/articles",
  "status": 401,
  "headers": {
   "content-type": "application/problem+json; charset=utf-8",
   "www-authenticate": "Bearer"
  },
  "bytes": 184,
  "body": {
   "type": "https://tools.ietf.org/html/rfc9110#section-15.5.2",
   "title": "A valid API key is required.",
   "status": 401,
   "trace_id": "c9ab44615841aeb18f956d80e73cbc4b",
   "code": "invalid_api_key"
  },
  "traceId": true
 },
 "badLimit": {
  "request": "GET /v1/articles?limit=500",
  "status": 400,
  "headers": {
   "content-type": "application/problem+json",
   "cache-control": "no-cache,no-store"
  },
  "bytes": 246,
  "body": {
   "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
   "title": "The request is not valid.",
   "status": 400,
   "code": "invalid_limit",
   "errors": {
    "limit": [
     "Give limit as a whole number from 1 to 100."
    ]
   },
   "trace_id": "809805082cd9df6b9411090744c40614"
  },
  "traceId": true
 },
 "badCursor": {
  "request": "GET /v1/articles?cursor=not-a-keryx-cursor",
  "status": 400,
  "headers": {
   "content-type": "application/problem+json",
   "cache-control": "no-cache,no-store"
  },
  "bytes": 262,
  "body": {
   "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
   "title": "The request is not valid.",
   "status": 400,
   "code": "invalid_cursor",
   "errors": {
    "cursor": [
     "Use the next_cursor of a page read with the same filters."
    ]
   },
   "trace_id": "fc95ccd0ce5ecb384f286c1be75db51a"
  },
  "traceId": true
 },
 "badRegion": {
  "request": "GET /v1/articles?region=hamilton",
  "status": 400,
  "headers": {
   "content-type": "application/problem+json",
   "cache-control": "no-cache,no-store"
  },
  "bytes": 250,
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
   "trace_id": "ab05c200ddb2a7b22834346d57b4f9aa"
  },
  "traceId": true
 },
 "eventsKey": {
  "key": "kx_live_91p4…",
  "scopes": [
   "events:read"
  ]
 },
 "noScope": {
  "request": "GET /v1/articles",
  "status": 403,
  "headers": {
   "content-type": "application/problem+json; charset=utf-8"
  },
  "bytes": 240,
  "body": {
   "type": "https://tools.ietf.org/html/rfc9110#section-15.5.4",
   "title": "The API key lacks the scope this endpoint needs.",
   "status": 403,
   "trace_id": "919c7c35147453ee8e29d41c10ee1ba4",
   "code": "insufficient_scope",
   "required_scope": "articles:read"
  },
  "traceId": true
 },
 "openapi": {
  "request": "GET /openapi/v1.json",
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
  "articles": [
   "/v1/articles",
   "/v1/articles/{id}"
  ],
  "list": {
   "summary": null,
   "parameters": [
    {
     "name": "limit",
     "type": "integer",
     "minimum": 1,
     "maximum": 100,
     "default": 20
    },
    {
     "name": "cursor",
     "type": "string"
    },
    {
     "name": "region",
     "type": "string"
    },
    {
     "name": "category",
     "type": "string"
    },
    {
     "name": "org",
     "type": "string"
    },
    {
     "name": "since",
     "type": "string",
     "format": "date-time"
    }
   ],
   "responses": [
    "200",
    "400",
    "401",
    "403",
    "429"
   ]
  },
  "one": {
   "summary": null,
   "responses": [
    "200",
    "401",
    "403",
    "404",
    "429"
   ]
  }
 },
 "published": {
  "tabs": [
   "All 18",
   "Needs review 2",
   "Published 13",
   "Hidden 3"
  ],
  "rows": 10,
  "range": "Showing 1–10 of 13 articles",
  "titles": [
   "Faith and food: a cooking program for newcomers",
   "Community kitchen serves 400 healthy meals a week",
   "Couch to 5K training plan starts in Toronto this month",
   "Sunrise running group now meets twice a week",
   "A runner's devotional for race week",
   "Youth cycling clinic teaches road safety",
   "Thursday recovery spins move indoors",
   "Ride for Refuge: a 50 km charity challenge through Oakville",
   "Nutrition night: meal prep for busy families",
   "Strength for every body: a six week bootcamp"
  ]
 },
 "servedOfShown": {
  "shown": 10,
  "served": 10,
  "missing": []
 },
 "requests": 12
};
