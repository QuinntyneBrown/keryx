// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4325",
 "api": "localhost:5225",
 "alertEmail": {
  "status": 200,
  "alert_email": "miriam.okafor@keryx.example"
 },
 "run": {
  "id": "run_kpyc3tnykgp6",
  "outcome": "completed_with_issues",
  "trigger": "manual",
  "started_at": "2026-11-28T14:31:55.39472+00:00",
  "finished_at": "2026-11-28T14:32:09.416552+00:00",
  "added": 18,
  "updated": 0,
  "unchanged": 0,
  "sources_ok": 6,
  "sources_failed": 3,
  "sources_total": 9
 },
 "client": {
  "id": "cli_meeowqfkbn2m",
  "prefix": "kx_live_3Ywq…"
 },
 "requests": [
  {
   "request": "GET /v1/articles?region=toronto&limit=2",
   "key": true,
   "status": 200,
   "count": 2
  },
  {
   "request": "GET /v1/articles/art_hqpiq7nvkjrd",
   "key": true,
   "status": 200
  },
  {
   "request": "GET /v1/articles/art_000000000000",
   "key": true,
   "status": 404,
   "code": "article_not_found"
  },
  {
   "request": "GET /v1/articles?region=toronto&limit=2",
   "key": false,
   "status": 401,
   "code": "invalid_api_key",
   "trace_id": "844687f7a459d8461e437b2f4a9b374d"
  }
 ],
 "screen": {
  "heading": "Today, 9:31 AM",
  "badge": "Completed with issues",
  "meta": "run_kpyc3tnykgp6 · Manual · took 0m 14s"
 },
 "tiles": [
  [
   "New articles",
   "18"
  ],
  [
   "Duplicates skipped",
   "1"
  ],
  [
   "Sources OK",
   "6"
  ],
  [
   "Sources failed",
   "3"
  ]
 ],
 "trace": {
  "traceId": "9196791483a53ad7e173d6e6384ef387",
  "service": "keryx-worker",
  "scope": "Keryx.Runs",
  "spans": [
   {
    "name": "collection.run",
    "kind": "internal",
    "depth": 0,
    "spanId": "e6e1f3a0e49353a8",
    "parent": null,
    "startMs": 0,
    "durationMs": 6162.6,
    "attributes": {
     "keryx.run.id": "run_kpyc3tnykgp6"
    },
    "host": null
   },
   {
    "name": "collection.fetch",
    "kind": "internal",
    "depth": 1,
    "spanId": "896cbca9aabeaf33",
    "parent": "collection.run",
    "startMs": 681,
    "durationMs": 4123.3,
    "attributes": {
     "keryx.stage": "fetch"
    },
    "host": null
   },
   {
    "name": "collection.parse",
    "kind": "internal",
    "depth": 1,
    "spanId": "a07143fcdc19a277",
    "parent": "collection.run",
    "startMs": 681,
    "durationMs": 4123.3,
    "attributes": {
     "keryx.stage": "parse"
    },
    "host": null
   },
   {
    "name": "collection.classify",
    "kind": "internal",
    "depth": 1,
    "spanId": "402123b4bf3e8acb",
    "parent": "collection.run",
    "startMs": 681,
    "durationMs": 4123.3,
    "attributes": {
     "keryx.stage": "classify"
    },
    "host": null
   },
   {
    "name": "collection.deduplicate",
    "kind": "internal",
    "depth": 1,
    "spanId": "bcb6edc88da16ca5",
    "parent": "collection.run",
    "startMs": 681,
    "durationMs": 4123.3,
    "attributes": {
     "keryx.stage": "deduplicate"
    },
    "host": null
   },
   {
    "name": "collection.store",
    "kind": "internal",
    "depth": 1,
    "spanId": "78e219f1509af148",
    "parent": "collection.run",
    "startMs": 681,
    "durationMs": 4123.3,
    "attributes": {
     "keryx.stage": "store"
    },
    "host": null
   },
   {
    "name": "source.fetch",
    "kind": "client",
    "depth": 2,
    "spanId": "6f4e0326edd32f9e",
    "parent": "collection.fetch",
    "startMs": 686,
    "durationMs": 1075.5,
    "attributes": {
     "keryx.source.id": "src_aw6m6ekmpaam"
    },
    "host": "redeemedrun.example"
   },
   {
    "name": "source.fetch",
    "kind": "client",
    "depth": 2,
    "spanId": "a3a1b4d1467cbb52",
    "parent": "collection.fetch",
    "startMs": 688,
    "durationMs": 1073.7,
    "attributes": {
     "keryx.source.id": "src_slywollj7ewm"
    },
    "host": "templefit.example"
   },
   {
    "name": "source.fetch",
    "kind": "client",
    "depth": 2,
    "spanId": "78b72de3dd2b199a",
    "parent": "collection.fetch",
    "startMs": 688,
    "durationMs": 1073.4,
    "attributes": {
     "keryx.source.id": "src_4ckdrvalofid"
    },
    "host": "shepherdstable.example"
   },
   {
    "name": "source.fetch",
    "kind": "client",
    "depth": 2,
    "spanId": "9f8fc0c21ca0853c",
    "parent": "collection.fetch",
    "startMs": 688,
    "durationMs": 1073.7,
    "attributes": {
     "keryx.source.id": "src_we56nmfronxp"
    },
    "host": "covenantcycling.example"
   },
   {
    "name": "source.fetch",
    "kind": "client",
    "depth": 2,
    "spanId": "086f5d46970dbd8f",
    "parent": "collection.fetch",
    "startMs": 689,
    "durationMs": 1073.4,
    "attributes": {
     "keryx.source.id": "src_4ti3gqel6qn4"
    },
    "host": "faithfitnessweekly.example"
   },
   {
    "name": "source.fetch",
    "kind": "client",
    "depth": 2,
    "spanId": "f1eef2a818f5ce25",
    "parent": "collection.fetch",
    "startMs": 689,
    "durationMs": 1072.3,
    "attributes": {
     "keryx.source.id": "src_qjfzq2lidunw"
    },
    "host": "tcsn.example"
   },
   {
    "name": "source.fetch",
    "kind": "client",
    "depth": 2,
    "spanId": "587e833097aa10ff",
    "parent": "collection.fetch",
    "startMs": 690,
    "durationMs": 1071.6,
    "attributes": {
     "keryx.source.id": "src_jalnb6zpv3nh"
    },
    "host": "stbrendans.example"
   },
   {
    "name": "source.fetch",
    "kind": "client",
    "depth": 2,
    "spanId": "9d26bcceb807d38a",
    "parent": "collection.fetch",
    "startMs": 690,
    "durationMs": 4086.8,
    "attributes": {
     "keryx.source.id": "src_jrzxq5tph3px"
    },
    "host": "harvesthoops.example"
   },
   {
    "name": "source.fetch",
    "kind": "client",
    "depth": 2,
    "spanId": "a98c6bb8835e8142",
    "parent": "collection.fetch",
    "startMs": 1769,
    "durationMs": 1002.6,
    "attributes": {
     "keryx.source.id": "src_jjnr6jbs6ll3"
    },
    "host": "lakeshorewellness.example"
   },
   {
    "name": "collection.publish",
    "kind": "internal",
    "depth": 1,
    "spanId": "b5c5897768cb9b62",
    "parent": "collection.run",
    "startMs": 4816,
    "durationMs": 904.3,
    "attributes": {
     "keryx.stage": "publish"
    },
    "host": null
   }
  ]
 },
 "metrics": [
  {
   "service": "keryx-api",
   "scope": "Microsoft.AspNetCore.MemoryPool",
   "name": "aspnetcore.memory_pool.pooled",
   "unit": "By",
   "kind": "sum",
   "points": [
    {
     "attributes": {
      "aspnetcore.memory_pool.owner": "kestrel"
     },
     "value": 28672
    }
   ]
  },
  {
   "service": "keryx-api",
   "scope": "Microsoft.AspNetCore.MemoryPool",
   "name": "aspnetcore.memory_pool.allocated",
   "unit": "By",
   "kind": "sum",
   "points": [
    {
     "attributes": {
      "aspnetcore.memory_pool.owner": "kestrel"
     },
     "value": 45056
    }
   ]
  },
  {
   "service": "keryx-api",
   "scope": "Microsoft.AspNetCore.MemoryPool",
   "name": "aspnetcore.memory_pool.rented",
   "unit": "By",
   "kind": "sum",
   "points": [
    {
     "attributes": {
      "aspnetcore.memory_pool.owner": "kestrel"
     },
     "value": 843776
    }
   ]
  },
  {
   "service": "keryx-api",
   "scope": "Microsoft.AspNetCore.Server.Kestrel",
   "name": "kestrel.active_connections",
   "unit": "{connection}",
   "kind": "sum",
   "points": [
    {
     "attributes": {
      "network.transport": "tcp",
      "network.type": "ipv6",
      "server.address": "::1",
      "server.port": 5225
     },
     "value": 0
    },
    {
     "attributes": {
      "network.transport": "tcp",
      "network.type": "ipv4",
      "server.address": "127.0.0.1",
      "server.port": 5225
     },
     "value": 1
    }
   ]
  },
  {
   "service": "keryx-api",
   "scope": "Microsoft.AspNetCore.Server.Kestrel",
   "name": "kestrel.queued_connections",
   "unit": "{connection}",
   "kind": "sum",
   "points": [
    {
     "attributes": {
      "network.transport": "tcp",
      "network.type": "ipv6",
      "server.address": "::1",
      "server.port": 5225
     },
     "value": 0
    },
    {
     "attributes": {
      "network.transport": "tcp",
      "network.type": "ipv4",
      "server.address": "127.0.0.1",
      "server.port": 5225
     },
     "value": 0
    }
   ]
  },
  {
   "service": "keryx-api",
   "scope": "Microsoft.AspNetCore.Hosting",
   "name": "http.server.active_requests",
   "unit": "{request}",
   "kind": "sum",
   "points": [
    {
     "attributes": {
      "http.request.method": "GET",
      "url.scheme": "http"
     },
     "value": 0
    },
    {
     "attributes": {
      "http.request.method": "PUT",
      "url.scheme": "http"
     },
     "value": 0
    },
    {
     "attributes": {
      "http.request.method": "POST",
      "url.scheme": "http"
     },
     "value": 0
    }
   ]
  },
  {
   "service": "keryx-api",
   "scope": "Microsoft.AspNetCore.Hosting",
   "name": "http.server.request.duration",
   "unit": "s",
   "kind": "histogram",
   "points": [
    {
     "attributes": {
      "http.request.method": "GET",
      "http.response.status_code": 200,
      "http.route": "/health/ready",
      "network.protocol.version": "1.1",
      "url.scheme": "http"
     },
     "count": 1,
     "sum": 2.585429
    },
    {
     "attributes": {
      "http.request.method": "GET",
      "http.response.status_code": 302,
      "http.route": "admin/v1/auth/sign-in",
      "network.protocol.version": "1.1",
      "url.scheme": "http"
     },
     "count": 1,
     "sum": 0.2697985
    },
    {
     "attributes": {
      "http.request.method": "GET",
      "http.response.status_code": 302,
      "network.protocol.version": "1.1",
      "url.scheme": "http"
     },
     "count": 1,
     "sum": 1.3503506
    },
    {
     "attributes": {
      "http.request.method": "GET",
      "http.response.status_code": 200,
      "http.route": "admin/v1/me",
      "network.protocol.version": "1.1",
      "url.scheme": "http"
     },
     "count": 2,
     "sum": 0.1998631
    },
    {
     "attributes": {
      "http.request.method": "GET",
      "http.response.status_code": 200,
      "http.route": "admin/v1/settings",
      "network.protocol.version": "1.1",
      "url.scheme": "http"
     },
     "count": 1,
     "sum": 0.0789176
    },
    {
     "attributes": {
      "http.request.method": "GET",
      "http.response.status_code": 200,
      "http.route": "admin/v1/overview/schedule",
      "network.protocol.version": "1.1",
      "url.scheme": "http"
     },
     "count": 2,
     "sum": 0.2484786
    },
    {
     "attributes": {
      "http.request.method": "GET",
      "http.response.status_code": 200,
      "http.route": "/admin/v1/auth/antiforgery",
      "network.protocol.version": "1.1",
      "url.scheme": "http"
     },
     "count": 13,
     "sum": 0.1814062
    },
    {
     "attributes": {
      "http.request.method": "GET",
      "http.response.status_code": 200,
      "http.route": "admin/v1/runs",
      "network.protocol.version": "1.1",
      "url.scheme": "http"
     },
     "count": 2,
     "sum": 0.3386301
    },
    {
     "attributes": {
      "http.request.method": "PUT",
      "http.response.status_code": 200,
      "http.route": "admin/v1/settings",
      "network.protocol.version": "1.1",
      "url.scheme": "http"
     },
     "count": 1,
     "sum": 0.3578231
    },
    {
     "attributes": {
      "http.request.method": "POST",
      "http.response.status_code": 201,
      "http.route": "admin/v1/sources",
      "network.protocol.version": "1.1",
      "url.scheme": "http"
     },
     "count": 9,
     "sum": 0.3306799
    },
    {
     "attributes": {
      "http.request.method": "POST",
      "http.response.status_code": 202,
      "http.route": "admin/v1/runs",
      "network.protocol.version": "1.1",
      "url.scheme": "http"
     },
     "count": 1,
     "sum": 0.2475415
    },
    {
     "attributes": {
      "http.request.method": "GET",
      "http.response.status_code": 200,
      "http.route": "admin/v1/runs/{id}",
      "network.protocol.version": "1.1",
      "url.scheme": "http"
     },
     "count": 26,
     "sum": 1.4446021
    },
    {
     "attributes": {
      "http.request.method": "POST",
      "http.response.status_code": 201,
      "http.route": "admin/v1/api-clients",
      "network.protocol.version": "1.1",
      "url.scheme": "http"
     },
     "count": 1,
     "sum": 0.0636065
    },
    {
     "attributes": {
      "http.request.method": "GET",
      "http.response.status_code": 200,
      "http.route": "v1/articles",
      "keryx.client.id": "cli_meeowqfkbn2m",
      "network.protocol.version": "1.1",
      "url.scheme": "http"
     },
     "count": 1,
     "sum": 0.0535217
    },
    {
     "attributes": {
      "http.request.method": "GET",
      "http.response.status_code": 200,
      "http.route": "v1/articles/{id}",
      "keryx.client.id": "cli_meeowqfkbn2m",
      "network.protocol.version": "1.1",
      "url.scheme": "http"
     },
     "count": 1,
     "sum": 0.1222818
    },
    {
     "attributes": {
      "http.request.method": "GET",
      "http.response.status_code": 404,
      "http.route": "v1/articles/{id}",
      "keryx.client.id": "cli_meeowqfkbn2m",
      "network.protocol.version": "1.1",
      "url.scheme": "http"
     },
     "count": 1,
     "sum": 0.0260241
    },
    {
     "attributes": {
      "http.request.method": "GET",
      "http.response.status_code": 401,
      "http.route": "v1/articles",
      "network.protocol.version": "1.1",
      "url.scheme": "http"
     },
     "count": 1,
     "sum": 0.0141031
    }
   ]
  },
  {
   "service": "keryx-api",
   "scope": "Microsoft.AspNetCore.Routing",
   "name": "aspnetcore.routing.match_attempts",
   "unit": "{match_attempt}",
   "kind": "sum",
   "points": [
    {
     "attributes": {
      "aspnetcore.routing.is_fallback": false,
      "aspnetcore.routing.match_status": "success",
      "http.route": "/health/ready"
     },
     "value": 1
    },
    {
     "attributes": {
      "aspnetcore.routing.is_fallback": false,
      "aspnetcore.routing.match_status": "success",
      "http.route": "admin/v1/auth/sign-in"
     },
     "value": 1
    },
    {
     "attributes": {
      "aspnetcore.routing.match_status": "failure"
     },
     "value": 1
    },
    {
     "attributes": {
      "aspnetcore.routing.is_fallback": false,
      "aspnetcore.routing.match_status": "success",
      "http.route": "admin/v1/me"
     },
     "value": 2
    },
    {
     "attributes": {
      "aspnetcore.routing.is_fallback": false,
      "aspnetcore.routing.match_status": "success",
      "http.route": "admin/v1/overview/schedule"
     },
     "value": 2
    },
    {
     "attributes": {
      "aspnetcore.routing.is_fallback": false,
      "aspnetcore.routing.match_status": "success",
      "http.route": "admin/v1/runs"
     },
     "value": 3
    },
    {
     "attributes": {
      "aspnetcore.routing.is_fallback": false,
      "aspnetcore.routing.match_status": "success",
      "http.route": "admin/v1/settings"
     },
     "value": 2
    },
    {
     "attributes": {
      "aspnetcore.routing.is_fallback": false,
      "aspnetcore.routing.match_status": "success",
      "http.route": "/admin/v1/auth/antiforgery"
     },
     "value": 13
    },
    {
     "attributes": {
      "aspnetcore.routing.is_fallback": false,
      "aspnetcore.routing.match_status": "success",
      "http.route": "admin/v1/sources"
     },
     "value": 9
    },
    {
     "attributes": {
      "aspnetcore.routing.is_fallback": false,
      "aspnetcore.routing.match_status": "success",
      "http.route": "admin/v1/runs/{id}"
     },
     "value": 26
    },
    {
     "attributes": {
      "aspnetcore.routing.is_fallback": false,
      "aspnetcore.routing.match_status": "success",
      "http.route": "admin/v1/api-clients"
     },
     "value": 1
    },
    {
     "attributes": {
      "aspnetcore.routing.is_fallback": false,
      "aspnetcore.routing.match_status": "success",
      "http.route": "v1/articles"
     },
     "value": 2
    },
    {
     "attributes": {
      "aspnetcore.routing.is_fallback": false,
      "aspnetcore.routing.match_status": "success",
      "http.route": "v1/articles/{id}"
     },
     "value": 2
    }
   ]
  },
  {
   "service": "keryx-api",
   "scope": "Microsoft.AspNetCore.Authentication",
   "name": "aspnetcore.authentication.authenticate.duration",
   "unit": "s",
   "kind": "histogram",
   "points": [
    {
     "attributes": {
      "aspnetcore.authentication.result": "none",
      "aspnetcore.authentication.scheme": "Cookies"
     },
     "count": 6,
     "sum": 0.0030334
    },
    {
     "attributes": {
      "aspnetcore.authentication.result": "success",
      "aspnetcore.authentication.scheme": "Cookies"
     },
     "count": 103,
     "sum": 0.6928430000000001
    },
    {
     "attributes": {
      "aspnetcore.authentication.result": "success",
      "aspnetcore.authentication.scheme": "ApiKey"
     },
     "count": 6,
     "sum": 0.0282653
    },
    {
     "attributes": {
      "aspnetcore.authentication.result": "none",
      "aspnetcore.authentication.scheme": "ApiKey"
     },
     "count": 2,
     "sum": 0.000013899999999999999
    }
   ]
  },
  {
   "service": "keryx-api",
   "scope": "Microsoft.AspNetCore.Server.Kestrel",
   "name": "kestrel.connection.duration",
   "unit": "s",
   "kind": "histogram",
   "points": [
    {
     "attributes": {
      "network.protocol.name": "http",
      "network.protocol.version": "1.1",
      "network.transport": "tcp",
      "network.type": "ipv6",
      "server.address": "::1",
      "server.port": 5225
     },
     "count": 2,
     "sum": 10.9115782
    },
    {
     "attributes": {
      "network.protocol.name": "http",
      "network.protocol.version": "1.1",
      "network.transport": "tcp",
      "network.type": "ipv4",
      "server.address": "127.0.0.1",
      "server.port": 5225
     },
     "count": 3,
     "sum": 33.5759229
    }
   ]
  },
  {
   "service": "keryx-api",
   "scope": "Microsoft.AspNetCore.Authentication",
   "name": "aspnetcore.authentication.challenges",
   "unit": "{challenge}",
   "kind": "sum",
   "points": [
    {
     "attributes": {
      "aspnetcore.authentication.scheme": "OpenIdConnect"
     },
     "value": 1
    },
    {
     "attributes": {
      "aspnetcore.authentication.scheme": "ApiKey"
     },
     "value": 1
    }
   ]
  },
  {
   "service": "keryx-api",
   "scope": "Microsoft.AspNetCore.Authentication",
   "name": "aspnetcore.authentication.sign_ins",
   "unit": "{sign_in}",
   "kind": "sum",
   "points": [
    {
     "attributes": {
      "aspnetcore.authentication.scheme": "Cookies"
     },
     "value": 1
    }
   ]
  },
  {
   "service": "keryx-api",
   "scope": "Microsoft.AspNetCore.Authorization",
   "name": "aspnetcore.authorization.attempts",
   "unit": "{attempt}",
   "kind": "sum",
   "points": [
    {
     "attributes": {
      "aspnetcore.authorization.result": "success",
      "aspnetcore.user.is_authenticated": true
     },
     "value": 61
    },
    {
     "attributes": {
      "aspnetcore.authorization.result": "failure",
      "aspnetcore.user.is_authenticated": false
     },
     "value": 1
    }
   ]
  },
  {
   "service": "keryx-worker",
   "scope": "Keryx.Runs",
   "name": "keryx.fetch.duration",
   "unit": "s",
   "kind": "histogram",
   "points": [
    {
     "attributes": {
      "keryx.source.id": "src_jalnb6zpv3nh"
     },
     "count": 1,
     "sum": 1.072791
    },
    {
     "attributes": {
      "keryx.source.id": "src_4ckdrvalofid"
     },
     "count": 1,
     "sum": 1.0750567
    },
    {
     "attributes": {
      "keryx.source.id": "src_aw6m6ekmpaam"
     },
     "count": 1,
     "sum": 1.0773452
    },
    {
     "attributes": {
      "keryx.source.id": "src_we56nmfronxp"
     },
     "count": 1,
     "sum": 1.0756502
    },
    {
     "attributes": {
      "keryx.source.id": "src_4ti3gqel6qn4"
     },
     "count": 1,
     "sum": 1.0747455
    },
    {
     "attributes": {
      "keryx.source.id": "src_qjfzq2lidunw"
     },
     "count": 1,
     "sum": 1.0744469
    },
    {
     "attributes": {
      "keryx.source.id": "src_slywollj7ewm"
     },
     "count": 1,
     "sum": 1.0751228
    },
    {
     "attributes": {
      "keryx.source.id": "src_jjnr6jbs6ll3"
     },
     "count": 1,
     "sum": 1.0026436
    },
    {
     "attributes": {
      "keryx.source.id": "src_jrzxq5tph3px"
     },
     "count": 1,
     "sum": 4.0869385
    }
   ]
  },
  {
   "service": "keryx-api",
   "scope": "Microsoft.AspNetCore.MemoryPool",
   "name": "aspnetcore.memory_pool.evicted",
   "unit": "By",
   "kind": "sum",
   "points": [
    {
     "attributes": {
      "aspnetcore.memory_pool.owner": "kestrel"
     },
     "value": 16384
    }
   ]
  },
  {
   "service": "keryx-api",
   "scope": "Keryx.Api",
   "name": "keryx.auth.refused",
   "unit": "{request}",
   "kind": "sum",
   "points": [
    {
     "attributes": {
      "http.route": "v1/articles",
      "reason": "invalid_api_key",
      "status": 401
     },
     "value": 1
    }
   ]
  },
  {
   "service": "keryx-api",
   "scope": "Microsoft.AspNetCore.Diagnostics",
   "name": "aspnetcore.diagnostics.exceptions",
   "unit": "{exception}",
   "kind": "sum",
   "points": [
    {
     "attributes": {
      "aspnetcore.diagnostics.exception.result": "handled",
      "aspnetcore.diagnostics.handler.type": "Keryx.Api.Errors.ProblemDetailsMapper",
      "error.type": "Keryx.Application.Catalogue.ArticleNotFoundException"
     },
     "value": 1
    }
   ]
  },
  {
   "service": "keryx-worker",
   "scope": "Keryx.Runs",
   "name": "keryx.run.duration",
   "unit": "s",
   "kind": "histogram",
   "points": [
    {
     "attributes": {
      "keryx.run.outcome": "completed_with_issues"
     },
     "count": 1,
     "sum": 14.021832
    }
   ]
  },
  {
   "service": "keryx-worker",
   "scope": "Keryx.Runs",
   "name": "keryx.run.items",
   "unit": "{item}",
   "kind": "sum",
   "points": [
    {
     "attributes": {
      "result": "added"
     },
     "value": 18
    },
    {
     "attributes": {
      "result": "updated"
     },
     "value": 0
    },
    {
     "attributes": {
      "result": "unchanged"
     },
     "value": 0
    }
   ]
  },
  {
   "service": "keryx-worker",
   "scope": "Keryx.Runs",
   "name": "keryx.run.sources_failed",
   "unit": "{source}",
   "kind": "sum",
   "points": [
    {
     "attributes": {},
     "value": 3
    }
   ]
  }
 ],
 "consumerSpans": [
  {
   "name": "GET v1/articles",
   "traceId": "3bc78733e08a5a429d14096971f0e13a",
   "durationMs": 53.5,
   "attributes": {
    "http.request.method": "GET",
    "keryx.client.id": "cli_meeowqfkbn2m",
    "http.route": "v1/articles",
    "http.response.status_code": 200
   }
  },
  {
   "name": "GET v1/articles/{id}",
   "traceId": "3e8e5c95dc563aed237ed47fd20564fc",
   "durationMs": 122.3,
   "attributes": {
    "http.request.method": "GET",
    "keryx.client.id": "cli_meeowqfkbn2m",
    "http.route": "v1/articles/{id}",
    "http.response.status_code": 200
   }
  },
  {
   "name": "GET v1/articles/{id}",
   "traceId": "eed989e179224afdf5666b671d00f015",
   "durationMs": 26,
   "attributes": {
    "http.request.method": "GET",
    "keryx.client.id": "cli_meeowqfkbn2m",
    "http.route": "v1/articles/{id}",
    "http.response.status_code": 404
   }
  },
  {
   "name": "GET v1/articles",
   "traceId": "844687f7a459d8461e437b2f4a9b374d",
   "durationMs": 14.1,
   "attributes": {
    "http.request.method": "GET",
    "http.route": "v1/articles",
    "http.response.status_code": 401
   }
  }
 ],
 "logs": [
  {
   "service": "keryx-api",
   "scope": "Keryx.Api.Health.SchemaStatusLogger",
   "severity": "Information",
   "body": "The database is ready: its schema is at the version this build expects.",
   "attributes": {},
   "traceId": ""
  },
  {
   "service": "keryx-worker",
   "scope": "Keryx.Worker.WorkerReadinessGate",
   "severity": "Information",
   "body": "The database is ready: its schema is at the version this build expects.",
   "attributes": {},
   "traceId": ""
  },
  {
   "service": "keryx-api",
   "scope": "Keryx.Api.Consumer.ApiKeyAuthenticationHandler",
   "severity": "Information",
   "body": "AuthenticationScheme: {AuthenticationScheme} was challenged.",
   "attributes": {
    "AuthenticationScheme": "ApiKey"
   },
   "traceId": "844687f7a459d8461e437b2f4a9b374d"
  },
  {
   "service": "keryx-api",
   "scope": "Keryx.Api.Session.AccessRefusals",
   "severity": "Warning",
   "body": "Access refused: {Status} {Reason} on {Route}.",
   "attributes": {
    "Status": 401,
    "Reason": "invalid_api_key",
    "Route": "v1/articles"
   },
   "traceId": "844687f7a459d8461e437b2f4a9b374d"
  }
 ],
 "logScopes": [
  "keryx-api Microsoft.Hosting.Lifetime",
  "keryx-api Keryx.Api.Health.SchemaStatusLogger",
  "keryx-worker Microsoft.Hosting.Lifetime",
  "keryx-worker Keryx.Worker.WorkerReadinessGate",
  "keryx-api Microsoft.EntityFrameworkCore.Query",
  "keryx-api Keryx.Api.Consumer.ApiKeyAuthenticationHandler",
  "keryx-api Keryx.Api.Session.AccessRefusals"
 ],
 "refusal": {
  "responseTraceId": "844687f7a459d8461e437b2f4a9b374d",
  "span": {
   "name": "GET v1/articles",
   "traceId": "844687f7a459d8461e437b2f4a9b374d",
   "attributes": {
    "http.request.method": "GET",
    "http.route": "v1/articles",
    "http.response.status_code": 401
   }
  },
  "log": {
   "severity": "Warning",
   "body": "Access refused: {Status} {Reason} on {Route}.",
   "attributes": {
    "Status": 401,
    "Reason": "invalid_api_key",
    "Route": "v1/articles"
   },
   "traceId": "844687f7a459d8461e437b2f4a9b374d"
  }
 },
 "received": {
  "spans": 81,
  "metrics": 20,
  "logs": 12,
  "characters": 43288,
  "services": [
   "keryx-api",
   "keryx-worker"
  ]
 },
 "search": [
  {
   "what": "the alert e-mail address",
   "shown": "miriam.okafor@keryx.example",
   "found": 0
  },
  {
   "what": "the name Miriam Okafor",
   "shown": "Miriam Okafor",
   "found": 0
  },
  {
   "what": "the API key",
   "shown": "kx_live_3Ywq…",
   "found": 0
  },
  {
   "what": "its prefix",
   "shown": "kx_live_3Ywq",
   "found": 0
  },
  {
   "what": "the Authorization header",
   "shown": "Bearer",
   "found": 0
  },
  {
   "what": "the query string",
   "shown": "?region=toronto&limit=2",
   "found": 0
  },
  {
   "what": "the article id in the path",
   "shown": "art_hqpiq7nvkjrd",
   "found": 0
  },
  {
   "what": "an article title",
   "shown": "Redeemer 5K returns to the Toronto waterfront",
   "found": 0
  },
  {
   "what": "the session cookie",
   "shown": "cookie value",
   "found": 0
  },
  {
   "what": "an antiforgery token",
   "shown": "request_token",
   "found": 0
  },
  {
   "what": "a feed address",
   "shown": "redeemedrun.example",
   "found": 0
  }
 ]
};
