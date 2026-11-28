// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4325",
 "api": "localhost:5225",
 "alertEmail": {
  "status": 200,
  "alert_email": "miriam.okafor@keryx.example"
 },
 "run": {
  "id": "run_cknk5yaivoln",
  "outcome": "completed_with_issues",
  "trigger": "manual",
  "started_at": "2026-11-28T13:45:16.768662+00:00",
  "finished_at": "2026-11-28T13:45:30.445591+00:00",
  "added": 18,
  "updated": 0,
  "unchanged": 0,
  "sources_ok": 6,
  "sources_failed": 3,
  "sources_total": 9
 },
 "client": {
  "id": "cli_qz2xk4hgz7bk",
  "prefix": "kx_live_hmVk…"
 },
 "requests": [
  {
   "request": "GET /v1/articles?region=toronto&limit=2",
   "key": true,
   "status": 200,
   "count": 2
  },
  {
   "request": "GET /v1/articles/art_r2twlkdakbof",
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
   "trace_id": "efab15599ee8d289affafa3f5801e362"
  }
 ],
 "screen": {
  "heading": "Today, 8:45 AM",
  "badge": "Completed with issues",
  "meta": "run_cknk5yaivoln · Manual · took 0m 13s"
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
  "traceId": "33436335305eabd10ba4d7b38cf4fa9a",
  "service": "keryx-worker",
  "scope": "Keryx.Runs",
  "spans": [
   {
    "name": "collection.run",
    "kind": "internal",
    "depth": 0,
    "spanId": "fbe1e7ff97e64ae9",
    "parent": null,
    "startMs": 0,
    "durationMs": 4624.2,
    "attributes": {
     "keryx.run.id": "run_cknk5yaivoln"
    },
    "host": null
   },
   {
    "name": "collection.fetch",
    "kind": "internal",
    "depth": 1,
    "spanId": "f96b0c15b5551bf8",
    "parent": "collection.run",
    "startMs": 606,
    "durationMs": 3158.8,
    "attributes": {
     "keryx.stage": "fetch"
    },
    "host": null
   },
   {
    "name": "collection.parse",
    "kind": "internal",
    "depth": 1,
    "spanId": "627697d0770c7614",
    "parent": "collection.run",
    "startMs": 606,
    "durationMs": 3158.8,
    "attributes": {
     "keryx.stage": "parse"
    },
    "host": null
   },
   {
    "name": "collection.classify",
    "kind": "internal",
    "depth": 1,
    "spanId": "54ecd27593d5c6c5",
    "parent": "collection.run",
    "startMs": 606,
    "durationMs": 3158.8,
    "attributes": {
     "keryx.stage": "classify"
    },
    "host": null
   },
   {
    "name": "collection.deduplicate",
    "kind": "internal",
    "depth": 1,
    "spanId": "4bd4b8b57803dcee",
    "parent": "collection.run",
    "startMs": 606,
    "durationMs": 3158.8,
    "attributes": {
     "keryx.stage": "deduplicate"
    },
    "host": null
   },
   {
    "name": "collection.store",
    "kind": "internal",
    "depth": 1,
    "spanId": "a4fa0ecef88ddf3a",
    "parent": "collection.run",
    "startMs": 606,
    "durationMs": 3158.8,
    "attributes": {
     "keryx.stage": "store"
    },
    "host": null
   },
   {
    "name": "source.fetch",
    "kind": "client",
    "depth": 2,
    "spanId": "8ee01fc8405e4273",
    "parent": "collection.fetch",
    "startMs": 612,
    "durationMs": 136.3,
    "attributes": {
     "keryx.source.id": "src_kby42grtbe4d"
    },
    "host": "redeemedrun.example"
   },
   {
    "name": "source.fetch",
    "kind": "client",
    "depth": 2,
    "spanId": "b40e1697d238f5df",
    "parent": "collection.fetch",
    "startMs": 613,
    "durationMs": 122.7,
    "attributes": {
     "keryx.source.id": "src_h7pjmrfnnfhk"
    },
    "host": "stbrendans.example"
   },
   {
    "name": "source.fetch",
    "kind": "client",
    "depth": 2,
    "spanId": "61ac0d793e014c13",
    "parent": "collection.fetch",
    "startMs": 613,
    "durationMs": 123.1,
    "attributes": {
     "keryx.source.id": "src_5y5xoho7crzo"
    },
    "host": "shepherdstable.example"
   },
   {
    "name": "source.fetch",
    "kind": "client",
    "depth": 2,
    "spanId": "6f9bb763541e0432",
    "parent": "collection.fetch",
    "startMs": 613,
    "durationMs": 123.1,
    "attributes": {
     "keryx.source.id": "src_6xmd2tokimql"
    },
    "host": "faithfitnessweekly.example"
   },
   {
    "name": "source.fetch",
    "kind": "client",
    "depth": 2,
    "spanId": "428d8fd991588056",
    "parent": "collection.fetch",
    "startMs": 613,
    "durationMs": 123.3,
    "attributes": {
     "keryx.source.id": "src_lrc6wgavppfm"
    },
    "host": "templefit.example"
   },
   {
    "name": "source.fetch",
    "kind": "client",
    "depth": 2,
    "spanId": "781b4e947a8e5d84",
    "parent": "collection.fetch",
    "startMs": 613,
    "durationMs": 135.3,
    "attributes": {
     "keryx.source.id": "src_wjeukf6vmlch"
    },
    "host": "tcsn.example"
   },
   {
    "name": "source.fetch",
    "kind": "client",
    "depth": 2,
    "spanId": "7c519c28a793ad77",
    "parent": "collection.fetch",
    "startMs": 613,
    "durationMs": 135.7,
    "attributes": {
     "keryx.source.id": "src_ksnqmf6b5fj3"
    },
    "host": "covenantcycling.example"
   },
   {
    "name": "source.fetch",
    "kind": "client",
    "depth": 2,
    "spanId": "af7b4fa059569f0c",
    "parent": "collection.fetch",
    "startMs": 624,
    "durationMs": 3125,
    "attributes": {
     "keryx.source.id": "src_ynbodqktqqk3"
    },
    "host": "harvesthoops.example"
   },
   {
    "name": "source.fetch",
    "kind": "client",
    "depth": 2,
    "spanId": "4d63bf248ffbb426",
    "parent": "collection.fetch",
    "startMs": 750,
    "durationMs": 15.2,
    "attributes": {
     "keryx.source.id": "src_aph6upvcm3f3"
    },
    "host": "lakeshorewellness.example"
   },
   {
    "name": "collection.publish",
    "kind": "internal",
    "depth": 1,
    "spanId": "f8547fe6cfeb069e",
    "parent": "collection.run",
    "startMs": 3772,
    "durationMs": 722.1,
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
     "value": 40960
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
     "value": 57344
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
     "value": 839680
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
     "value": 2
    },
    {
     "attributes": {
      "network.transport": "tcp",
      "network.type": "ipv4",
      "server.address": "127.0.0.1",
      "server.port": 5225
     },
     "value": 2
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
     "sum": 1.6847314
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
     "sum": 0.0844212
    },
    {
     "attributes": {
      "http.request.method": "GET",
      "http.response.status_code": 302,
      "network.protocol.version": "1.1",
      "url.scheme": "http"
     },
     "count": 1,
     "sum": 1.0849776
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
     "sum": 0.1873021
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
     "sum": 0.0864633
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
     "sum": 0.1280093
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
     "sum": 0.3255163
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
     "sum": 0.5498236999999999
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
     "sum": 0.2652753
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
     "sum": 0.36000270000000006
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
     "sum": 0.1130265
    },
    {
     "attributes": {
      "http.request.method": "GET",
      "http.response.status_code": 200,
      "http.route": "admin/v1/runs/{id}",
      "network.protocol.version": "1.1",
      "url.scheme": "http"
     },
     "count": 28,
     "sum": 0.6971623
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
     "sum": 0.1113955
    },
    {
     "attributes": {
      "http.request.method": "GET",
      "http.response.status_code": 200,
      "http.route": "v1/articles",
      "keryx.client.id": "cli_qz2xk4hgz7bk",
      "network.protocol.version": "1.1",
      "url.scheme": "http"
     },
     "count": 1,
     "sum": 0.0721297
    },
    {
     "attributes": {
      "http.request.method": "GET",
      "http.response.status_code": 200,
      "http.route": "v1/articles/{id}",
      "keryx.client.id": "cli_qz2xk4hgz7bk",
      "network.protocol.version": "1.1",
      "url.scheme": "http"
     },
     "count": 1,
     "sum": 0.052916
    },
    {
     "attributes": {
      "http.request.method": "GET",
      "http.response.status_code": 404,
      "http.route": "v1/articles/{id}",
      "keryx.client.id": "cli_qz2xk4hgz7bk",
      "network.protocol.version": "1.1",
      "url.scheme": "http"
     },
     "count": 1,
     "sum": 0.0452377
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
     "sum": 0.0064428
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
      "http.route": "admin/v1/runs"
     },
     "value": 3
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
     "value": 28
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
     "sum": 0.0026844999999999994
    },
    {
     "attributes": {
      "aspnetcore.authentication.result": "success",
      "aspnetcore.authentication.scheme": "Cookies"
     },
     "count": 107,
     "sum": 0.6515964000000004
    },
    {
     "attributes": {
      "aspnetcore.authentication.result": "success",
      "aspnetcore.authentication.scheme": "ApiKey"
     },
     "count": 6,
     "sum": 0.0217522
    },
    {
     "attributes": {
      "aspnetcore.authentication.result": "none",
      "aspnetcore.authentication.scheme": "ApiKey"
     },
     "count": 2,
     "sum": 0.0000159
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
     "count": 1,
     "sum": 5.7341685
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
     "count": 2,
     "sum": 12.2865517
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
     "value": 63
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
      "keryx.source.id": "src_h7pjmrfnnfhk"
     },
     "count": 1,
     "sum": 0.1245224
    },
    {
     "attributes": {
      "keryx.source.id": "src_lrc6wgavppfm"
     },
     "count": 1,
     "sum": 0.1248346
    },
    {
     "attributes": {
      "keryx.source.id": "src_5y5xoho7crzo"
     },
     "count": 1,
     "sum": 0.1246305
    },
    {
     "attributes": {
      "keryx.source.id": "src_wjeukf6vmlch"
     },
     "count": 1,
     "sum": 0.1353186
    },
    {
     "attributes": {
      "keryx.source.id": "src_kby42grtbe4d"
     },
     "count": 1,
     "sum": 0.1363754
    },
    {
     "attributes": {
      "keryx.source.id": "src_ksnqmf6b5fj3"
     },
     "count": 1,
     "sum": 0.1357007
    },
    {
     "attributes": {
      "keryx.source.id": "src_6xmd2tokimql"
     },
     "count": 1,
     "sum": 0.1246226
    },
    {
     "attributes": {
      "keryx.source.id": "src_aph6upvcm3f3"
     },
     "count": 1,
     "sum": 0.0152547
    },
    {
     "attributes": {
      "keryx.source.id": "src_ynbodqktqqk3"
     },
     "count": 1,
     "sum": 3.1251025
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
     "sum": 13.676929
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
  }
 ],
 "consumerSpans": [
  {
   "name": "GET v1/articles",
   "traceId": "02217c91c0b3efb4932e59f0fe446937",
   "durationMs": 72.1,
   "attributes": {
    "http.request.method": "GET",
    "keryx.client.id": "cli_qz2xk4hgz7bk",
    "http.route": "v1/articles",
    "http.response.status_code": 200
   }
  },
  {
   "name": "GET v1/articles/{id}",
   "traceId": "81ac7a4ed01ec4ce79ba004a8a61f096",
   "durationMs": 52.9,
   "attributes": {
    "http.request.method": "GET",
    "keryx.client.id": "cli_qz2xk4hgz7bk",
    "http.route": "v1/articles/{id}",
    "http.response.status_code": 200
   }
  },
  {
   "name": "GET v1/articles/{id}",
   "traceId": "1e1bdfd904117d34ec769e0d48b9fe75",
   "durationMs": 45.2,
   "attributes": {
    "http.request.method": "GET",
    "keryx.client.id": "cli_qz2xk4hgz7bk",
    "http.route": "v1/articles/{id}",
    "http.response.status_code": 404
   }
  },
  {
   "name": "GET v1/articles",
   "traceId": "efab15599ee8d289affafa3f5801e362",
   "durationMs": 6.5,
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
   "traceId": "efab15599ee8d289affafa3f5801e362"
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
   "traceId": "efab15599ee8d289affafa3f5801e362"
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
  "responseTraceId": "efab15599ee8d289affafa3f5801e362",
  "span": {
   "name": "GET v1/articles",
   "traceId": "efab15599ee8d289affafa3f5801e362",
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
   "traceId": "efab15599ee8d289affafa3f5801e362"
  }
 },
 "received": {
  "spans": 83,
  "metrics": 20,
  "logs": 12,
  "characters": 44005,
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
   "shown": "kx_live_hmVk…",
   "found": 0
  },
  {
   "what": "its prefix",
   "shown": "kx_live_hmVk",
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
   "shown": "art_r2twlkdakbof",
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
