// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4309",
 "api": "localhost:5209",
 "pastItem": {
  "host": "redeemedrun.example",
  "mode": "ok",
  "items": 5
 },
 "run": {
  "id": "run_chy3hjhm4z2u",
  "outcome": "succeeded",
  "added": 19,
  "sources_ok": 6,
  "sources_total": 6
 },
 "key": "kx_live_CVNf…",
 "scopes": [
  "articles:read",
  "events:read",
  "sources:read"
 ],
 "now": "2026-11-28T13:39:05.682Z",
 "siteEvents": [
  {
   "host": "redeemedrun.example",
   "organization": "Redeemed Run Club",
   "slug": "harvest-fun-run",
   "title": "Harvest fun run brings 60 church runners to High Park",
   "inDays": -3,
   "at": "09:00",
   "hours": 2,
   "place": "High Park, Toronto"
  },
  {
   "host": "redeemedrun.example",
   "organization": "Redeemed Run Club",
   "slug": "redeemer-5k",
   "title": "Redeemer 5K returns to the Toronto waterfront",
   "inDays": 21,
   "at": "08:00",
   "hours": 3,
   "place": "Sunnyside Park, Toronto"
  },
  {
   "host": "covenantcycling.example",
   "organization": "Covenant Cycling",
   "slug": "ride-for-refuge",
   "title": "Ride for Refuge: a 50 km charity challenge through Oakville",
   "inDays": 35,
   "at": "09:00",
   "hours": 4,
   "place": "Coronation Park, Oakville"
  },
  {
   "host": "covenantcycling.example",
   "organization": "Covenant Cycling",
   "slug": "youth-clinic",
   "title": "Youth cycling clinic teaches road safety",
   "inDays": 12,
   "at": "10:00",
   "hours": 2,
   "place": "Bronte Athletic Park, Oakville"
  }
 ],
 "published": {
  "feed": "https://redeemedrun.example/feed",
  "title": "Redeemer 5K returns to the Toronto waterfront",
  "startdate": "2026-12-19T08:00:00-05:00",
  "enddate": "2026-12-19T11:00:00-05:00",
  "location": "Sunnyside Park, Toronto"
 },
 "events": {
  "request": "GET /v1/events",
  "status": 200,
  "headers": {
   "content-type": "application/json; charset=utf-8",
   "cache-control": "private, max-age=60"
  },
  "body": {
   "data": [
    {
     "id": "evt_i4fx6jvn43wn",
     "title": "Youth cycling clinic teaches road safety",
     "starts_at": "2026-12-10T15:00:00+00:00",
     "ends_at": "2026-12-10T17:00:00+00:00",
     "time_zone": "America/Toronto",
     "place_name": "Bronte Athletic Park, Oakville",
     "region": "oakville",
     "organization": {
      "id": "org_32cligtpf6ij",
      "name": "Covenant Cycling"
     },
     "url": "https://covenantcycling.example/news/youth-clinic",
     "article_id": "art_aqw3tk74mqey"
    },
    {
     "id": "evt_wtzsoctcfmac",
     "title": "Redeemer 5K returns to the Toronto waterfront",
     "starts_at": "2026-12-19T13:00:00+00:00",
     "ends_at": "2026-12-19T16:00:00+00:00",
     "time_zone": "America/Toronto",
     "place_name": "Sunnyside Park, Toronto",
     "region": "toronto",
     "organization": {
      "id": "org_ktmghg2dkucs",
      "name": "Redeemed Run Club"
     },
     "url": "https://redeemedrun.example/news/redeemer-5k",
     "article_id": "art_g4ymwo36pctj"
    },
    {
     "id": "evt_bhcs4piy6u5w",
     "title": "Ride for Refuge: a 50 km charity challenge through Oakville",
     "starts_at": "2027-01-02T14:00:00+00:00",
     "ends_at": "2027-01-02T18:00:00+00:00",
     "time_zone": "America/Toronto",
     "place_name": "Coronation Park, Oakville",
     "region": "oakville",
     "organization": {
      "id": "org_32cligtpf6ij",
      "name": "Covenant Cycling"
     },
     "url": "https://covenantcycling.example/news/ride-for-refuge",
     "article_id": "art_pz4c4thzxzpk"
    }
   ],
   "next_cursor": null
  }
 },
 "eventsBrief": {
  "count": 3,
  "next_cursor": null,
  "fields": [
   "id",
   "title",
   "starts_at",
   "ends_at",
   "time_zone",
   "place_name",
   "region",
   "organization",
   "url",
   "article_id"
  ],
  "items": [
   {
    "title": "Youth cycling clinic teaches road safety",
    "starts_at": "2026-12-10T15:00:00+00:00",
    "place_name": "Bronte Athletic Park, Oakville",
    "region": "oakville",
    "organization": "Covenant Cycling"
   },
   {
    "title": "Redeemer 5K returns to the Toronto waterfront",
    "starts_at": "2026-12-19T13:00:00+00:00",
    "place_name": "Sunnyside Park, Toronto",
    "region": "toronto",
    "organization": "Redeemed Run Club"
   },
   {
    "title": "Ride for Refuge: a 50 km charity challenge through Oakville",
    "starts_at": "2027-01-02T14:00:00+00:00",
    "place_name": "Coronation Park, Oakville",
    "region": "oakville",
    "organization": "Covenant Cycling"
   }
  ],
  "ordered": true,
  "allUpcoming": true
 },
 "fiveK": {
  "id": "evt_wtzsoctcfmac",
  "title": "Redeemer 5K returns to the Toronto waterfront",
  "starts_at": "2026-12-19T13:00:00+00:00",
  "ends_at": "2026-12-19T16:00:00+00:00",
  "time_zone": "America/Toronto",
  "place_name": "Sunnyside Park, Toronto",
  "region": "toronto",
  "organization": {
   "id": "org_ktmghg2dkucs",
   "name": "Redeemed Run Club"
  },
  "url": "https://redeemedrun.example/news/redeemer-5k",
  "article_id": "art_g4ymwo36pctj"
 },
 "fiveKArticle": {
  "request": "GET /v1/articles/art_g4ymwo36pctj",
  "status": 200,
  "title": "Redeemer 5K returns to the Toronto waterfront",
  "url": "https://redeemedrun.example/news/redeemer-5k"
 },
 "organizations": {
  "request": "GET /v1/organizations",
  "status": 200,
  "headers": {
   "content-type": "application/json; charset=utf-8",
   "cache-control": "private, max-age=60"
  },
  "body": {
   "data": [
    {
     "id": "org_32cligtpf6ij",
     "name": "Covenant Cycling",
     "kind": "other",
     "region": "oakville",
     "website_url": "https://covenantcycling.example",
     "article_count": 3
    },
    {
     "id": "org_4zpuabarzfih",
     "name": "Faith & Fitness Weekly",
     "kind": "gym",
     "region": "global",
     "website_url": "https://faithfitnessweekly.example",
     "article_count": 1
    },
    {
     "id": "org_ktmghg2dkucs",
     "name": "Redeemed Run Club",
     "kind": "club",
     "region": "toronto",
     "website_url": "https://redeemedrun.example",
     "article_count": 3
    },
    {
     "id": "org_dld6gpumsmzo",
     "name": "Shepherd's Table Kitchen",
     "kind": "other",
     "region": "markham",
     "website_url": "https://shepherdstable.example",
     "article_count": 2
    },
    {
     "id": "org_47qd63rv4jp2",
     "name": "Temple Fit Studio",
     "kind": "gym",
     "region": "mississauga",
     "website_url": "https://templefit.example",
     "article_count": 3
    },
    {
     "id": "org_uvgqka5mofoe",
     "name": "Toronto Church Sports Network",
     "kind": "church",
     "region": "toronto",
     "website_url": "https://tcsn.example",
     "article_count": 2
    }
   ],
   "next_cursor": null
  }
 },
 "filters": [
  {
   "request": "GET /v1/events?from=2026-12-12T00:00:00Z&to=2026-12-28T00:00:00Z",
   "status": 200,
   "titles": [
    "Redeemer 5K returns to the Toronto waterfront"
   ],
   "starts": [
    "2026-12-19T13:00:00+00:00"
   ]
  },
  {
   "request": "GET /v1/events?region=oakville",
   "status": 200,
   "titles": [
    "Youth cycling clinic teaches road safety",
    "Ride for Refuge: a 50 km charity challenge through Oakville"
   ],
   "starts": [
    "2026-12-10T15:00:00+00:00",
    "2027-01-02T14:00:00+00:00"
   ]
  },
  {
   "request": "GET /v1/events?org=org_32cligtpf6ij",
   "status": 200,
   "titles": [
    "Youth cycling clinic teaches road safety",
    "Ride for Refuge: a 50 km charity challenge through Oakville"
   ],
   "starts": [
    "2026-12-10T15:00:00+00:00",
    "2027-01-02T14:00:00+00:00"
   ]
  },
  {
   "request": "GET /v1/events?region=mississauga",
   "status": 200,
   "titles": [],
   "starts": []
  }
 ],
 "badRange": {
  "request": "GET /v1/events?from=2026-12-28T00:00:00Z&to=2026-12-12T00:00:00Z",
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
    "to": [
     "Give a to that is not earlier than from."
    ]
   },
   "trace_id": "e8dfc889e108acbc9f6cb0755535bc9f"
  }
 },
 "pastRow": [
  "evt_k7tpn34mczhe",
  "Harvest fun run brings 60 church runners to High Park",
  "2026-11-25 09:00:00-05",
  "High Park, Toronto"
 ],
 "pastArticle": {
  "id": "art_3mnzdudtzdyn",
  "title": "Harvest fun run brings 60 church runners to High Park"
 },
 "pastListed": false,
 "pastRead": {
  "request": "GET /v1/events/evt_k7tpn34mczhe",
  "status": 200,
  "starts_at": "2026-11-25T14:00:00+00:00",
  "title": "Harvest fun run brings 60 church runners to High Park",
  "place_name": "High Park, Toronto",
  "article_id": "art_3mnzdudtzdyn"
 },
 "orgsBrief": [
  {
   "name": "Covenant Cycling",
   "kind": "other",
   "region": "oakville",
   "website_url": "https://covenantcycling.example",
   "article_count": 3
  },
  {
   "name": "Faith & Fitness Weekly",
   "kind": "gym",
   "region": "global",
   "website_url": "https://faithfitnessweekly.example",
   "article_count": 1
  },
  {
   "name": "Redeemed Run Club",
   "kind": "club",
   "region": "toronto",
   "website_url": "https://redeemedrun.example",
   "article_count": 3
  },
  {
   "name": "Shepherd's Table Kitchen",
   "kind": "other",
   "region": "markham",
   "website_url": "https://shepherdstable.example",
   "article_count": 2
  },
  {
   "name": "Temple Fit Studio",
   "kind": "gym",
   "region": "mississauga",
   "website_url": "https://templefit.example",
   "article_count": 3
  },
  {
   "name": "Toronto Church Sports Network",
   "kind": "church",
   "region": "toronto",
   "website_url": "https://tcsn.example",
   "article_count": 2
  }
 ],
 "orgFields": [
  "id",
  "name",
  "kind",
  "region",
  "website_url",
  "article_count"
 ],
 "kindFilter": {
  "request": "GET /v1/organizations?kind=gym",
  "status": 200,
  "headers": {
   "content-type": "application/json; charset=utf-8",
   "cache-control": "private, max-age=60"
  },
  "body": {
   "data": [
    {
     "id": "org_4zpuabarzfih",
     "name": "Faith & Fitness Weekly",
     "kind": "gym",
     "region": "global",
     "website_url": "https://faithfitnessweekly.example",
     "article_count": 1
    },
    {
     "id": "org_47qd63rv4jp2",
     "name": "Temple Fit Studio",
     "kind": "gym",
     "region": "mississauga",
     "website_url": "https://templefit.example",
     "article_count": 3
    }
   ],
   "next_cursor": null
  }
 },
 "sources": {
  "request": "GET /v1/sources",
  "status": 200,
  "headers": {
   "content-type": "application/json; charset=utf-8",
   "cache-control": "private, max-age=60"
  },
  "body": {
   "data": [
    {
     "name": "Covenant Cycling",
     "kind": "rss",
     "organization": {
      "id": "org_32cligtpf6ij",
      "name": "Covenant Cycling"
     },
     "region": "oakville"
    },
    {
     "name": "Faith & Fitness Weekly",
     "kind": "rss",
     "organization": {
      "id": "org_4zpuabarzfih",
      "name": "Faith & Fitness Weekly"
     },
     "region": "global"
    },
    {
     "name": "Redeemed Run Club",
     "kind": "rss",
     "organization": {
      "id": "org_ktmghg2dkucs",
      "name": "Redeemed Run Club"
     },
     "region": "toronto"
    },
    {
     "name": "Shepherd's Table Kitchen",
     "kind": "rss",
     "organization": {
      "id": "org_dld6gpumsmzo",
      "name": "Shepherd's Table Kitchen"
     },
     "region": "markham"
    },
    {
     "name": "Temple Fit Studio",
     "kind": "rss",
     "organization": {
      "id": "org_47qd63rv4jp2",
      "name": "Temple Fit Studio"
     },
     "region": "mississauga"
    },
    {
     "name": "Toronto church fitness",
     "kind": "news_query",
     "organization": null,
     "region": "gta"
    },
    {
     "name": "Toronto Church Sports Network",
     "kind": "rss",
     "organization": {
      "id": "org_uvgqka5mofoe",
      "name": "Toronto Church Sports Network"
     },
     "region": "toronto"
    }
   ],
   "next_cursor": null
  }
 },
 "sourceFields": [
  "name",
  "kind",
  "organization",
  "region"
 ],
 "sourcesText": {
  "hasFeedAddress": false,
  "hasHealth": false,
  "hasQueryText": false
 },
 "narrow": {
  "key": "kx_live_6Vak…",
  "scopes": [
   "articles:read"
  ],
  "answers": [
   {
    "request": "GET /v1/events",
    "status": 403,
    "code": "insufficient_scope",
    "required_scope": "events:read",
    "title": "The API key lacks the scope this endpoint needs."
   },
   {
    "request": "GET /v1/organizations",
    "status": 403,
    "code": "insufficient_scope",
    "required_scope": "sources:read",
    "title": "The API key lacks the scope this endpoint needs."
   },
   {
    "request": "GET /v1/sources",
    "status": 403,
    "code": "insufficient_scope",
    "required_scope": "sources:read",
    "title": "The API key lacks the scope this endpoint needs."
   },
   {
    "request": "GET /v1/articles?limit=1",
    "status": 200,
    "code": null,
    "required_scope": null,
    "title": null
   }
  ]
 },
 "openapi": {
  "/v1/events": {
   "summary": null,
   "parameters": [
    "limit",
    "cursor",
    "from",
    "to",
    "region",
    "org"
   ],
   "responses": [
    "200",
    "400",
    "401",
    "403",
    "429"
   ],
   "security": null
  },
  "/v1/events/{id}": {
   "summary": null,
   "parameters": [
    "id"
   ],
   "responses": [
    "200",
    "401",
    "403",
    "404",
    "429"
   ],
   "security": null
  },
  "/v1/organizations": {
   "summary": null,
   "parameters": [
    "limit",
    "cursor",
    "region",
    "kind",
    "q"
   ],
   "responses": [
    "200",
    "400",
    "401",
    "403",
    "429"
   ],
   "security": null
  },
  "/v1/organizations/{id}": {
   "summary": null,
   "parameters": [
    "id"
   ],
   "responses": [
    "200",
    "401",
    "403",
    "404",
    "429"
   ],
   "security": null
  },
  "/v1/sources": {
   "summary": null,
   "parameters": [
    "limit",
    "cursor"
   ],
   "responses": [
    "200",
    "400",
    "401",
    "403",
    "429"
   ],
   "security": null
  }
 },
 "endpoints": [
  {
   "path": "/v1/events",
   "description": "Upcoming events, soonest first. Filter by region, org, from, to."
  },
  {
   "path": "/v1/events/{id}",
   "description": "One event with its time, zone, place and organization."
  },
  {
   "path": "/v1/organizations",
   "description": "Christian fitness organisations Keryx tracks."
  },
  {
   "path": "/v1/organizations/{id}",
   "description": "One organization with its kind, region and article count."
  },
  {
   "path": "/v1/sources",
   "description": "The sources Keryx reads, for attribution."
  }
 ],
 "panel": {
  "id": "art_g4ymwo36pctj",
  "title": "Redeemer 5K returns to the Toronto waterfront",
  "terms": [
   "Organisation",
   "Source",
   "Category",
   "Region",
   "Published",
   "Collected",
   "Relevance",
   "Tags"
  ],
  "values": [
   "Toronto Church Sports Network",
   "Toronto Church Sports Network",
   "Races & Challenges",
   "Toronto",
   "2h ago",
   "Today, 8:38 AM",
   "0.80",
   ""
  ]
 },
 "sourcesScreen": {
  "columns": [
   "Source",
   "Health",
   "Region",
   "Articles · 30d",
   "Last fetched",
   "Actions"
  ],
  "rows": [
   "Faith & Fitness Weekly RSS: faithfitnessweekly.example/rss Needs a look: 2 held for review Global 4 Today, 8:39 AM",
   "Covenant Cycling RSS: covenantcycling.example/feed Healthy Oakville 3 Today, 8:39 AM",
   "Redeemed Run Club RSS: redeemedrun.example/feed Healthy Toronto 5 Today, 8:39 AM",
   "Shepherd's Table Kitchen RSS: shepherdstable.example/feed Healthy Markham 2 Today, 8:39 AM",
   "Temple Fit Studio RSS: templefit.example/news/rss.xml Healthy Mississauga 4 Today, 8:39 AM",
   "Toronto church fitness News query: \"church\" AND (fitness OR run) near:Toronto Healthy Greater Toronto Area 0 Not yet",
   "Toronto Church Sports Network RSS: tcsn.example/feed Healthy Toronto 2 Today, 8:39 AM"
  ]
 }
};
