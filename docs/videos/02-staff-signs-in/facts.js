// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4302",
 "api": "localhost:5202",
 "signedOut": {
  "asked": "/",
  "shown": "/sign-in?return=%2F",
  "me": {
   "status": 401,
   "code": null,
   "cacheControl": "no-store"
  },
  "runs": {
   "status": 401,
   "code": null,
   "cacheControl": "no-store"
  },
  "cookies": [],
  "sessions": 0
 },
 "screen": {
  "heading": "Sign in to Keryx",
  "text": "The admin is for Keryx staff. You sign in with your organisation account; Keryx never sees or stores your password.",
  "button": "Sign in"
 },
 "provider": {
  "host": "localhost:5302",
  "path": "/authorize",
  "title": "Choose an account · Stage identity provider",
  "heading": "Choose an account",
  "to": "to continue to Keryx admin",
  "note": "Stage identity provider · this machine only · no password is asked for or kept",
  "people": [
   "Miriam Okafor · Keryx staff",
   "Daniel Reyes · not on the staff list"
  ],
  "asked": {
   "response_type": "code",
   "code_challenge_method": "S256",
   "client_id": "keryx-admin",
   "scope": "openid profile"
  },
  "lengths": {
   "state": 390,
   "nonce": 115,
   "code_challenge": 43
  }
 },
 "hops": [
  "302 localhost:4302/admin/v1/auth/sign-in",
  "200 localhost:5302/authorize",
  "302 localhost:5302/authorize",
  "302 localhost:4302/admin/v1/auth/callback",
  "200 localhost:4302/"
 ],
 "staff": {
  "landed": "/",
  "heading": "Overview",
  "me": {
   "status": 200,
   "code": null,
   "cacheControl": "no-store"
  },
  "profile": {
   "name": "Miriam Okafor",
   "initials": "MO",
   "role": "Editor"
  },
  "shell": {
   "initials": "MO",
   "name": "Miriam Okafor",
   "role": "Editor"
  },
  "cookies": [
   {
    "name": ".AspNetCore.Cookies",
    "httpOnly": true,
    "secure": true,
    "sameSite": "Lax"
   }
  ],
  "sessions": 1,
  "badges": 0,
  "scriptReads": {
   "cookies": [],
   "localStorage": [],
   "sessionStorage": []
  }
 },
 "account": {
  "heading": "Account",
  "label": "Signed in as",
  "value": "Miriam Okafor · Editor"
 },
 "signOut": {
  "shown": "/sign-in?state=signed-out",
  "notice": "You’re signed out On a shared computer, close this tab as well.",
  "button": "Sign in",
  "me": {
   "status": 401,
   "code": null,
   "cacheControl": "no-store"
  },
  "runs": {
   "status": 401,
   "code": null,
   "cacheControl": "no-store"
  },
  "cookies": [
   {
    "name": ".AspNetCore.Antiforgery.…",
    "httpOnly": true,
    "secure": true,
    "sameSite": "Strict"
   }
  ],
  "sessions": {
   "before": 1,
   "after": 0
  },
  "back": {
   "shown": "/sign-in?return=%2Fsettings",
   "state": null,
   "adminForm": 0,
   "notices": 0,
   "heading": "Sign in to Keryx",
   "button": "Sign in"
  }
 },
 "deepLink": {
  "asked": "/runs",
  "shown": "/sign-in?return=%2Fruns",
  "landed": "/runs",
  "heading": "Runs"
 },
 "outside": {
  "asked": "https://elsewhere.example/",
  "landedHost": "localhost:4302",
  "landed": "/"
 },
 "visitor": {
  "landed": "/forbidden",
  "heading": "This account can’t open Keryx admin",
  "text": "You’re signed in, but this account isn’t on the Keryx staff list. Ask whoever runs Keryx to add you, or sign in with a different account.",
  "action": "Sign in with a different account",
  "navigation": 0,
  "me": {
   "status": 403,
   "code": "not_staff",
   "cacheControl": "no-store"
  },
  "runs": {
   "status": 403,
   "code": "not_staff",
   "cacheControl": "no-store"
  },
  "cookies": [
   {
    "name": ".AspNetCore.Antiforgery.…",
    "httpOnly": true,
    "secure": true,
    "sameSite": "Strict"
   },
   {
    "name": ".AspNetCore.Cookies",
    "httpOnly": true,
    "secure": true,
    "sameSite": "Lax"
   }
  ],
  "sessions": 1
 },
 "switch": {
  "prompt": "select_account",
  "heading": "Choose an account",
  "sessions": 0
 },
 "staffRecorded": [
  [
   "Miriam Okafor",
   "Editor"
  ]
 ]
};
