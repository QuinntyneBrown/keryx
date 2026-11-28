// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4321",
 "api": "localhost:5221",
 "run": {
  "outcome": "succeeded",
  "added": 18
 },
 "keys": {
  "Christian Fitness": "kx_live_8XsU…",
  "Parish Bulletin": "kx_live_598A…"
 },
 "catalogue": {
  "articles": 13,
  "events": 3,
  "organizations": 6
 },
 "before": {
  "stats": [
   "3",
   "92ms",
   "0%"
  ],
  "cells": [
   [
    "0",
    "—",
    "never"
   ],
   [
    "3",
    "0%",
    "just now"
   ]
  ]
 },
 "sent": {
  "Christian Fitness": {
   "total": 270,
   "byStatus": {
    "200": 258,
    "400": 8,
    "404": 4
   }
  },
  "Parish Bulletin": {
   "total": 60,
   "byStatus": {
    "200": 55,
    "400": 3,
    "404": 2
   }
  },
  "no valid key": {
   "total": 5,
   "byStatus": {
    "401": 5
   }
  }
 },
 "byRoute": {
  "Christian Fitness": {
   "/v1/articles": 69,
   "/v1/events": 41,
   "/v1/organizations": 26,
   "/v1/articles/{id}": 64,
   "/v1/events/{id}": 20,
   "/v1/organizations/{id}": 15,
   "/v1/categories": 15,
   "/v1/regions": 10,
   "/v1/status": 10
  },
  "Parish Bulletin": {
   "/v1/articles": 30,
   "/v1/events": 23,
   "/v1/status": 5,
   "/v1/events/{id}": 2
  }
 },
 "seconds": 1.5,
 "refusals": {
  "badLimit": {
   "status": 400,
   "type": "application/problem+json",
   "code": "invalid_limit",
   "detail": "The request is not valid.",
   "errors": {
    "limit": [
     "Give limit as a whole number from 1 to 100."
    ]
   }
  },
  "unknown": {
   "status": 404,
   "type": "application/problem+json",
   "code": "article_not_found",
   "detail": "The article was not found.",
   "errors": null
  },
  "stranger": {
   "status": 401,
   "code": "invalid_api_key"
  }
 },
 "unflushed": {
  "stats": [
   "3",
   "92ms",
   "0%"
  ],
  "cells": [
   [
    "0",
    "—",
    "never"
   ],
   [
    "3",
    "0%",
    "just now"
   ]
  ],
  "inDatabase": 3
 },
 "flushedAfterSeconds": 60,
 "labels": [
  "Requests · 24h",
  "p95 latency",
  "Error rate"
 ],
 "after": {
  "stats": [
   "330",
   "10ms",
   "0%"
  ],
  "products": [
   "Parish Bulletin",
   "Christian Fitness"
  ],
  "cells": [
   [
    "60",
    "0%",
    "just now"
   ],
   [
    "270",
    "0%",
    "just now"
   ]
  ]
 },
 "columns": [
  "Product",
  "Key",
  "Scopes",
  "Requests · 24h",
  "Errors",
  "Last call",
  "Actions"
 ],
 "base": {
  "caption": "Base URL",
  "url": "http://localhost:5221/v1"
 },
 "usageApi": {
  "base_url": "http://localhost:5221/v1",
  "requests_24h": 330,
  "p95_latency_ms": 10,
  "error_rate": 0
 },
 "clientsApi": {
  "total": 2,
  "page_size": 50,
  "items": [
   {
    "product_name": "Parish Bulletin",
    "key_prefix": "kx_live_598A",
    "requests_24h": 60,
    "errors_24h": 0,
    "error_rate": 0,
    "last_call_at": "2026-11-28T14:24:27.613466+00:00"
   },
   {
    "product_name": "Christian Fitness",
    "key_prefix": "kx_live_8XsU",
    "requests_24h": 270,
    "errors_24h": 0,
    "error_rate": 0,
    "last_call_at": "2026-11-28T14:24:27.382531+00:00"
   }
  ]
 },
 "columnsStored": [
  "Id",
  "ClientId",
  "HourStart",
  "Requests",
  "Errors",
  "LatencyBucketCounts"
 ],
 "hours": [
  {
   "product": "Christian Fitness",
   "hour": "2026-11-28 14:00",
   "requests": 270,
   "errors": 0,
   "buckets": "[259,6,4,1,0,0,0,0,0,0,0]"
  },
  {
   "product": "Parish Bulletin",
   "hour": "2026-11-28 14:00",
   "requests": 60,
   "errors": 0,
   "buckets": "[59,1,0,0,0,0,0,0,0,0,0]"
  }
 ],
 "window": [
  "2026-11-27 15:00",
  "2026-11-28 14:00"
 ]
};
