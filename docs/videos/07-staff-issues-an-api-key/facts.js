// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4307",
 "api": "localhost:5207",
 "run": {
  "outcome": "succeeded",
  "added": 11
 },
 "empty": {
  "title": "No products are connected yet",
  "text": "Each product that reads Keryx gets its own key, so you can see its usage and revoke it without touching the others."
 },
 "baseUrl": "http://localhost:5207/v1",
 "dialog": {
  "title": "New API key",
  "description": "One key per product, so each can be measured and revoked on its own.",
  "nameLabel": "Product name",
  "nameHelp": "The website, app or newsletter that will call Keryx with this key.",
  "scopes": [
   "articles:read",
   "events:read",
   "sources:read"
  ],
  "scopeTexts": [
   [
    "articles:read",
    "Published articles and their summaries"
   ],
   [
    "events:read",
    "Events with dates and places"
   ],
   [
    "sources:read",
    "The list of organisations and sources"
   ]
  ],
  "note": "The key is shown once, right after you create it. Keryx stores only its first characters.",
  "submit": "Create key"
 },
 "invalid": {
  "name": "Enter the product’s name so you can recognise its key later.",
  "scopes": "Choose at least one scope.",
  "focused": "key-name",
  "requestsSent": 0
 },
 "created": {
  "callout": "Key created for “Christian Fitness”. Copy it now — it won’t be shown again.",
  "copy": "Copy",
  "prefix": "kx_live_lVqY",
  "length": 32,
  "shape": "kx_live_ + 24 letters and digits",
  "badge": "New",
  "scopes": [
   "articles:read",
   "events:read"
  ],
  "firstRow": "Christian Fitness",
  "requestsSent": 1
 },
 "copied": "Key copied",
 "stored": {
  "columns": [
   "Id",
   "PublicId",
   "ProductName",
   "NormalizedName",
   "Scopes",
   "KeyPrefix",
   "KeyHash",
   "CreatedAt",
   "RevokedAt",
   "LastCallAt"
  ],
  "prefix": "kx_live_lVqY",
  "hash": "657c248b7340…",
  "hashLength": 64,
  "hashIsSha256OfTheKey": true,
  "rowsHoldingTheKey": 0
 },
 "reloaded": {
  "callouts": 0,
  "keyCell": "kx_live_lVqY…",
  "keyInThePage": false,
  "keyKeptOutsideTheScreen": false
 },
 "taken": {
  "message": "A key with that name already exists. Revoke it first, or name this product differently.",
  "status": 409,
  "code": "client_name_taken"
 },
 "second": {
  "prefix": "kx_live_SeVm",
  "length": 32,
  "scopes": [
   "articles:read"
  ],
  "products": [
   "Covenant Cycling site",
   "Christian Fitness"
  ]
 },
 "revokeDialog": {
  "title": "Revoke the key for Christian Fitness?",
  "description": "Requests with kx_live_lVqY… stop working immediately.",
  "body": "Each new request with this key will get 401 Unauthorized. This can’t be undone — create a new key to reconnect it.",
  "confirm": "Revoke key",
  "focused": "Cancel"
 },
 "revoked": {
  "toastTitle": "Key revoked",
  "toastText": "Christian Fitness now gets 401 Unauthorized. Create a new key to reconnect it.",
  "toastAction": [
   "New API key"
  ],
  "badge": "Revoked",
  "revokeButtons": 0
 },
 "revokedAtSet": true,
 "calls": [
  {
   "request": "GET /v1/articles?limit=2",
   "key": "kx_live_lVqY…",
   "status": 200,
   "code": null,
   "items": 2,
   "titles": [
    "Redeemer 5K returns to the Toronto waterfront",
    "Temple Fit opens a second studio in Mississauga"
   ]
  },
  {
   "request": "GET /v1/articles?limit=2",
   "key": "kx_live_SeVm…",
   "status": 200,
   "code": null,
   "items": 2,
   "titles": [
    "Redeemer 5K returns to the Toronto waterfront",
    "Temple Fit opens a second studio in Mississauga"
   ]
  },
  {
   "request": "GET /v1/events",
   "key": "kx_live_SeVm…",
   "status": 403,
   "code": "insufficient_scope",
   "required_scope": "events:read"
  },
  {
   "request": "GET /v1/articles?limit=2",
   "key": "kx_live_lVqY…",
   "status": 401,
   "code": "invalid_api_key",
   "wwwAuthenticate": "Bearer"
  },
  {
   "request": "GET /v1/articles?limit=2",
   "key": "none",
   "status": 401,
   "code": "invalid_api_key",
   "wwwAuthenticate": "Bearer"
  }
 ]
};
