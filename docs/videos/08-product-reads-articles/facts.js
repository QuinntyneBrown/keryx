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
 "key": "kx_live_GrFb…",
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
   "content-encoding": "gzip",
   "cache-control": "private, max-age=60",
   "etag": "\"YuX-Mi9wiSGzHv6eGBrOvuEpneeDxtvb7T5QO8de-q8\"",
   "ratelimit-limit": "600",
   "ratelimit-remaining": "599",
   "ratelimit-reset": "60"
  },
  "bytes": 1580,
  "body": {
   "data": [
    {
     "id": "art_njgeepqi2kvt",
     "title": "Redeemer 5K returns to the Toronto waterfront",
     "organization": "Toronto Church Sports Network",
     "category": "races-challenges",
     "region": "toronto",
     "published_at": "2026-11-28T12:22:18+00:00"
    },
    {
     "id": "art_sizgddn3uydg",
     "title": "Temple Fit opens a second studio in Mississauga",
     "organization": "Temple Fit Studio",
     "category": "gyms-studios",
     "region": "mississauga",
     "published_at": "2026-11-28T09:22:18+00:00"
    },
    {
     "id": "art_z2nmegsb6xd6",
     "title": "Ride for Refuge: a 50 km charity challenge through Oakville",
     "organization": "Covenant Cycling",
     "category": "races-challenges",
     "region": "oakville",
     "published_at": "2026-11-28T07:22:18+00:00"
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
   "id": "org_en3yrhw333g6",
   "name": "Temple Fit Studio"
  },
  "since": "2026-11-28T05:22:18+00:00",
  "results": {
   "region": {
    "request": "GET /v1/articles?region=toronto",
    "status": 200,
    "count": 4,
    "articles": [
     {
      "id": "art_njgeepqi2kvt",
      "title": "Redeemer 5K returns to the Toronto waterfront",
      "organization": "Toronto Church Sports Network",
      "category": "races-challenges",
      "region": "toronto",
      "published_at": "2026-11-28T12:22:18+00:00"
     },
     {
      "id": "art_ba6iqirzjqlo",
      "title": "Sunrise running group now meets twice a week",
      "organization": "Redeemed Run Club",
      "category": "faith-wellness",
      "region": "toronto",
      "published_at": "2026-11-28T05:22:18+00:00"
     },
     {
      "id": "art_v767wha7qkbd",
      "title": "Harvest Hoops tips off in Pickering church gyms",
      "organization": "Toronto Church Sports Network",
      "category": "gyms-studios",
      "region": "toronto",
      "published_at": "2026-11-27T23:22:18+00:00"
     },
     {
      "id": "art_h52yisjlttmt",
      "title": "Couch to 5K training plan starts in Toronto this month",
      "organization": "Redeemed Run Club",
      "category": "races-challenges",
      "region": "toronto",
      "published_at": "2026-11-27T11:22:18+00:00"
     }
    ]
   },
   "category": {
    "request": "GET /v1/articles?category=races-challenges",
    "status": 200,
    "count": 4,
    "articles": [
     {
      "id": "art_njgeepqi2kvt",
      "title": "Redeemer 5K returns to the Toronto waterfront",
      "organization": "Toronto Church Sports Network",
      "category": "races-challenges",
      "region": "toronto",
      "published_at": "2026-11-28T12:22:18+00:00"
     },
     {
      "id": "art_z2nmegsb6xd6",
      "title": "Ride for Refuge: a 50 km charity challenge through Oakville",
      "organization": "Covenant Cycling",
      "category": "races-challenges",
      "region": "oakville",
      "published_at": "2026-11-28T07:22:18+00:00"
     },
     {
      "id": "art_h52yisjlttmt",
      "title": "Couch to 5K training plan starts in Toronto this month",
      "organization": "Redeemed Run Club",
      "category": "races-challenges",
      "region": "toronto",
      "published_at": "2026-11-27T11:22:18+00:00"
     },
     {
      "id": "art_7p5mkfbgproy",
      "title": "A runner's devotional for race week",
      "organization": "Faith & Fitness Weekly",
      "category": "races-challenges",
      "region": "global",
      "published_at": "2026-11-26T18:22:18+00:00"
     }
    ]
   },
   "org": {
    "request": "GET /v1/articles?org=org_en3yrhw333g6",
    "status": 200,
    "count": 3,
    "articles": [
     {
      "id": "art_sizgddn3uydg",
      "title": "Temple Fit opens a second studio in Mississauga",
      "organization": "Temple Fit Studio",
      "category": "gyms-studios",
      "region": "mississauga",
      "published_at": "2026-11-28T09:22:18+00:00"
     },
     {
      "id": "art_7njfd4zfsvit",
      "title": "Strength for every body: a six week bootcamp",
      "organization": "Temple Fit Studio",
      "category": "gyms-studios",
      "region": "mississauga",
      "published_at": "2026-11-27T08:22:18+00:00"
     },
     {
      "id": "art_5buyz2wmzoos",
      "title": "Nutrition night: meal prep for busy families",
      "organization": "Temple Fit Studio",
      "category": "nutrition",
      "region": "mississauga",
      "published_at": "2026-11-26T08:22:18+00:00"
     }
    ]
   },
   "since": {
    "request": "GET /v1/articles?since=2026-11-28T05:22:18+00:00",
    "status": 200,
    "count": 4,
    "articles": [
     {
      "id": "art_njgeepqi2kvt",
      "title": "Redeemer 5K returns to the Toronto waterfront",
      "organization": "Toronto Church Sports Network",
      "category": "races-challenges",
      "region": "toronto",
      "published_at": "2026-11-28T12:22:18+00:00"
     },
     {
      "id": "art_sizgddn3uydg",
      "title": "Temple Fit opens a second studio in Mississauga",
      "organization": "Temple Fit Studio",
      "category": "gyms-studios",
      "region": "mississauga",
      "published_at": "2026-11-28T09:22:18+00:00"
     },
     {
      "id": "art_z2nmegsb6xd6",
      "title": "Ride for Refuge: a 50 km charity challenge through Oakville",
      "organization": "Covenant Cycling",
      "category": "races-challenges",
      "region": "oakville",
      "published_at": "2026-11-28T07:22:18+00:00"
     },
     {
      "id": "art_ba6iqirzjqlo",
      "title": "Sunrise running group now meets twice a week",
      "organization": "Redeemed Run Club",
      "category": "faith-wellness",
      "region": "toronto",
      "published_at": "2026-11-28T05:22:18+00:00"
     }
    ]
   },
   "together": {
    "request": "GET /v1/articles?region=toronto&category=races-challenges",
    "status": 200,
    "count": 2,
    "articles": [
     {
      "id": "art_njgeepqi2kvt",
      "title": "Redeemer 5K returns to the Toronto waterfront",
      "organization": "Toronto Church Sports Network",
      "category": "races-challenges",
      "region": "toronto",
      "published_at": "2026-11-28T12:22:18+00:00"
     },
     {
      "id": "art_h52yisjlttmt",
      "title": "Couch to 5K training plan starts in Toronto this month",
      "organization": "Redeemed Run Club",
      "category": "races-challenges",
      "region": "toronto",
      "published_at": "2026-11-27T11:22:18+00:00"
     }
    ]
   }
  },
  "total": 13
 },
 "article": {
  "request": "GET /v1/articles/art_njgeepqi2kvt",
  "status": 200,
  "headers": {
   "content-type": "application/json; charset=utf-8",
   "content-encoding": "gzip",
   "cache-control": "private, max-age=60",
   "etag": "\"6SxRD4LGlwV-KcrDhuMQnp88HpKtcSaX1ABGHu6kZ9I\"",
   "ratelimit-limit": "600",
   "ratelimit-remaining": "575",
   "ratelimit-reset": "60"
  },
  "bytes": 688,
  "body": {
   "id": "art_njgeepqi2kvt",
   "title": "Redeemer 5K returns to the Toronto waterfront",
   "organization": {
    "id": "org_l5nl2az2iijc",
    "name": "Toronto Church Sports Network"
   },
   "category": "races-challenges",
   "region": "toronto",
   "published_at": "2026-11-28T12:22:18+00:00",
   "url": "https://redeemedrun.example/news/redeemer-5k",
   "summary": "From Redeemed Run Club: registration is open for the spring 5K, a church running tradition.",
   "tags": [],
   "collected_at": "2026-11-28T14:22:21.888897+00:00",
   "event_id": "evt_2uofuyhxsmwm",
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
   "id": "art_njgeepqi2kvt",
   "url": "https://redeemedrun.example/news/redeemer-5k",
   "host": "redeemedrun.example",
   "sourceHosts": [
    "redeemedrun.example",
    "redeemedrun.example"
   ]
  },
  {
   "id": "art_sizgddn3uydg",
   "url": "https://templefit.example/news/second-studio",
   "host": "templefit.example",
   "sourceHosts": [
    "templefit.example"
   ]
  },
  {
   "id": "art_z2nmegsb6xd6",
   "url": "https://covenantcycling.example/news/ride-for-refuge",
   "host": "covenantcycling.example",
   "sourceHosts": [
    "covenantcycling.example"
   ]
  },
  {
   "id": "art_ba6iqirzjqlo",
   "url": "https://redeemedrun.example/news/sunrise-running-group",
   "host": "redeemedrun.example",
   "sourceHosts": [
    "redeemedrun.example"
   ]
  },
  {
   "id": "art_oulndxftnfrn",
   "url": "https://shepherdstable.example/news/healthy-meals",
   "host": "shepherdstable.example",
   "sourceHosts": [
    "shepherdstable.example"
   ]
  },
  {
   "id": "art_v767wha7qkbd",
   "url": "https://tcsn.example/news/hoops-tip-off",
   "host": "tcsn.example",
   "sourceHosts": [
    "tcsn.example"
   ]
  },
  {
   "id": "art_h52yisjlttmt",
   "url": "https://redeemedrun.example/news/couch-to-5k",
   "host": "redeemedrun.example",
   "sourceHosts": [
    "redeemedrun.example"
   ]
  },
  {
   "id": "art_7njfd4zfsvit",
   "url": "https://templefit.example/news/six-week-bootcamp",
   "host": "templefit.example",
   "sourceHosts": [
    "templefit.example"
   ]
  },
  {
   "id": "art_u76rfffi2okn",
   "url": "https://covenantcycling.example/news/recovery-spins",
   "host": "covenantcycling.example",
   "sourceHosts": [
    "covenantcycling.example"
   ]
  },
  {
   "id": "art_wtoirtlrzu4n",
   "url": "https://shepherdstable.example/news/faith-and-food",
   "host": "shepherdstable.example",
   "sourceHosts": [
    "shepherdstable.example"
   ]
  },
  {
   "id": "art_7p5mkfbgproy",
   "url": "https://faithfitnessweekly.example/news/runners-devotional",
   "host": "faithfitnessweekly.example",
   "sourceHosts": [
    "faithfitnessweekly.example"
   ]
  },
  {
   "id": "art_5buyz2wmzoos",
   "url": "https://templefit.example/news/nutrition-night",
   "host": "templefit.example",
   "sourceHosts": [
    "templefit.example"
   ]
  },
  {
   "id": "art_2gpxddzxewlt",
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
   "id": "art_njgeepqi2kvt",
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
   "content-encoding": "gzip",
   "cache-control": "no-cache,no-store"
  },
  "bytes": 184,
  "body": {
   "type": "https://tools.ietf.org/html/rfc9110#section-15.5.5",
   "title": "The article was not found.",
   "status": 404,
   "code": "article_not_found",
   "trace_id": "b87f548d2c1fe5dc85c3d9328766a01c"
  }
 },
 "notServed": {
  "answers": [
   {
    "status": "needs_review",
    "title": "Why strength training belongs in your faith routine",
    "request": "GET /v1/articles/art_2b67s5spsdvi",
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
    "request": "GET /v1/articles/art_pbwtvqxdgain",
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
   "request": "GET /v1/articles/art_njgeepqi2kvt",
   "status": 200,
   "etag": "\"6SxRD4LGlwV-KcrDhuMQnp88HpKtcSaX1ABGHu6kZ9I\"",
   "cacheControl": "private, max-age=60",
   "again": {
    "ifNoneMatch": "\"6SxRD4LGlwV-KcrDhuMQnp88HpKtcSaX1ABGHu6kZ9I\"",
    "status": 304,
    "etag": "\"6SxRD4LGlwV-KcrDhuMQnp88HpKtcSaX1ABGHu6kZ9I\"",
    "bodyBytes": 0
   }
  },
  "lastPage": {
   "request": "GET /v1/articles",
   "status": 200,
   "etag": "\"yhelzv4ProOjqMVSXgNuR5ycwDtVPGfP_Y_cKdemgnM\"",
   "cacheControl": "private, max-age=60",
   "nextCursor": null,
   "again": {
    "ifNoneMatch": "\"yhelzv4ProOjqMVSXgNuR5ycwDtVPGfP_Y_cKdemgnM\"",
    "status": 304,
    "etag": "\"yhelzv4ProOjqMVSXgNuR5ycwDtVPGfP_Y_cKdemgnM\"",
    "bodyBytes": 0
   }
  },
  "pagedList": {
   "request": "GET /v1/articles?limit=3",
   "status": 200,
   "etag": "\"YuX-Mi9wiSGzHv6eGBrOvuEpneeDxtvb7T5QO8de-q8\"",
   "cacheControl": "private, max-age=60",
   "nextCursor": "CfDJ8EdsHW7Q3qtL…",
   "again": {
    "ifNoneMatch": "\"YuX-Mi9wiSGzHv6eGBrOvuEpneeDxtvb7T5QO8de-q8\"",
    "status": 304,
    "etag": "\"YuX-Mi9wiSGzHv6eGBrOvuEpneeDxtvb7T5QO8de-q8\"",
    "bodyBytes": 0
   }
  }
 },
 "cursorReads": {
  "reads": [
   {
    "status": 200,
    "etag": "\"YuX-Mi9wiSGzHv6eGBrOvuEpneeDxtvb7T5QO8de-q8\"",
    "next_cursor": "CfDJ8EdsHW7Q3qtL…"
   },
   {
    "status": 200,
    "etag": "\"YuX-Mi9wiSGzHv6eGBrOvuEpneeDxtvb7T5QO8de-q8\"",
    "next_cursor": "CfDJ8EdsHW7Q3qtL…"
   }
  ],
  "sameEtag": true,
  "sameCursor": false
 },
 "rate": {
  "request": "GET /v1/articles?limit=1",
  "status": 200,
  "limit": "600",
  "remaining": "562",
  "reset": "60"
 },
 "compression": {
  "request": "GET /v1/articles",
  "plain": {
   "status": 200,
   "contentEncoding": null,
   "vary": null,
   "bytes": 5176,
   "decoded": 5176
  },
  "brotli": {
   "acceptEncoding": "gzip, br",
   "status": 200,
   "contentEncoding": "br",
   "vary": "Accept-Encoding",
   "bytes": 2110,
   "decoded": 5176
  },
  "gzip": {
   "acceptEncoding": "gzip",
   "status": 200,
   "contentEncoding": "gzip",
   "vary": "Accept-Encoding",
   "bytes": 2275,
   "decoded": 5176
  }
 },
 "noKey": {
  "request": "GET /v1/articles",
  "status": 401,
  "headers": {
   "content-type": "application/problem+json; charset=utf-8",
   "content-encoding": "gzip",
   "www-authenticate": "Bearer"
  },
  "bytes": 184,
  "body": {
   "type": "https://tools.ietf.org/html/rfc9110#section-15.5.2",
   "title": "A valid API key is required.",
   "status": 401,
   "trace_id": "bca57ac980f80a429687b2d114f83b39",
   "code": "invalid_api_key"
  },
  "traceId": true
 },
 "badLimit": {
  "request": "GET /v1/articles?limit=500",
  "status": 400,
  "headers": {
   "content-type": "application/problem+json",
   "content-encoding": "gzip",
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
   "trace_id": "a319b448fda36dfd30c7d8ca9059e481"
  },
  "traceId": true
 },
 "badCursor": {
  "request": "GET /v1/articles?cursor=not-a-keryx-cursor",
  "status": 400,
  "headers": {
   "content-type": "application/problem+json",
   "content-encoding": "gzip",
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
   "trace_id": "0705fe4d1cd81c443708834a59163653"
  },
  "traceId": true
 },
 "badRegion": {
  "request": "GET /v1/articles?region=hamilton",
  "status": 400,
  "headers": {
   "content-type": "application/problem+json",
   "content-encoding": "gzip",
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
   "trace_id": "d72515e635a6fd208bfd77859f4d1db5"
  },
  "traceId": true
 },
 "eventsKey": {
  "key": "kx_live_8PjJ…",
  "scopes": [
   "events:read"
  ]
 },
 "noScope": {
  "request": "GET /v1/articles",
  "status": 403,
  "headers": {
   "content-type": "application/problem+json; charset=utf-8",
   "content-encoding": "gzip"
  },
  "bytes": 240,
  "body": {
   "type": "https://tools.ietf.org/html/rfc9110#section-15.5.4",
   "title": "The API key lacks the scope this endpoint needs.",
   "status": 403,
   "trace_id": "b90545d2485ad5643ad499f9d8edcfb8",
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
   "Couch to 5K training plan starts in Toronto this month",
   "Sunrise running group now meets twice a week",
   "Youth cycling clinic teaches road safety",
   "Thursday recovery spins move indoors",
   "Ride for Refuge: a 50 km charity challenge through Oakville",
   "Harvest Hoops tips off in Pickering church gyms",
   "Redeemer 5K returns to the Toronto waterfront",
   "Nutrition night: meal prep for busy families",
   "Strength for every body: a six week bootcamp",
   "Temple Fit opens a second studio in Mississauga"
  ]
 },
 "servedOfShown": {
  "shown": 10,
  "served": 10,
  "missing": []
 },
 "requests": 12
};
