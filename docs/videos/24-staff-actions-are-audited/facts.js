// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4324",
 "api": "localhost:5224",
 "columns": [
  {
   "name": "Id",
   "type": "bigint"
  },
  {
   "name": "SubjectId",
   "type": "character varying"
  },
  {
   "name": "Action",
   "type": "character varying"
  },
  {
   "name": "TargetId",
   "type": "character varying"
  },
  {
   "name": "ChangedFields",
   "type": "character varying"
  },
  {
   "name": "OccurredAt",
   "type": "timestamp with time zone"
  }
 ],
 "atStart": 0,
 "staff": [
  {
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "role": "Editor"
  }
 ],
 "actions": {
  "add": {
   "request": "POST /admin/v1/sources",
   "status": 201,
   "id": "src_c4ez2nn6n443",
   "toast": "Source added",
   "entries": [
    {
     "id": 1,
     "subject": "staff-miriam",
     "name": "Miriam Okafor",
     "action": "source_added",
     "target": "src_c4ez2nn6n443",
     "fields": "[]",
     "at": "2026-11-28T13:44:21Z"
    }
   ]
  },
  "refused": {
   "request": "POST /admin/v1/sources",
   "status": 409,
   "code": "source_exists",
   "says": "This source is already in the list.",
   "sourcesBefore": 2,
   "sourcesAfter": 2,
   "entries": []
  },
  "edit": {
   "request": "PUT /admin/v1/sources/src_c4ez2nn6n443",
   "status": 200,
   "toast": "Source saved",
   "entries": [
    {
     "id": 2,
     "subject": "staff-miriam",
     "name": "Miriam Okafor",
     "action": "source_edited",
     "target": "src_c4ez2nn6n443",
     "fields": "[]",
     "at": "2026-11-28T13:44:22Z"
    }
   ]
  },
  "setup": {
   "entries": [
    {
     "id": 3,
     "subject": "staff-miriam",
     "name": "Miriam Okafor",
     "action": "source_added",
     "target": "src_parhgp6esa4a",
     "fields": "[]",
     "at": "2026-11-28T13:44:23Z"
    },
    {
     "id": 4,
     "subject": "staff-miriam",
     "name": "Miriam Okafor",
     "action": "source_added",
     "target": "src_weg5t3mximjq",
     "fields": "[]",
     "at": "2026-11-28T13:44:23Z"
    },
    {
     "id": 5,
     "subject": "staff-miriam",
     "name": "Miriam Okafor",
     "action": "source_added",
     "target": "src_3nwfryzfzb7f",
     "fields": "[]",
     "at": "2026-11-28T13:44:23Z"
    }
   ]
  },
  "run": {
   "request": "POST /admin/v1/runs",
   "status": 202,
   "id": "run_y3iblwtcjqee",
   "outcome": "completed_with_issues",
   "added": 12,
   "held": 2,
   "entries": [
    {
     "id": 6,
     "subject": "staff-miriam",
     "name": "Miriam Okafor",
     "action": "run_started",
     "target": "run_y3iblwtcjqee",
     "fields": "[]",
     "at": "2026-11-28T13:44:23Z"
    }
   ]
  },
  "publish": {
   "request": "POST /admin/v1/articles/art_asy7ozfct64e/publish",
   "status": 200,
   "id": "art_asy7ozfct64e",
   "title": "Why strength training belongs in your faith routine",
   "toast": "Article published",
   "entries": [
    {
     "id": 7,
     "subject": "staff-miriam",
     "name": "Miriam Okafor",
     "action": "article_published",
     "target": "art_asy7ozfct64e",
     "fields": "[]",
     "at": "2026-11-28T13:44:32Z"
    }
   ]
  },
  "mute": {
   "request": "POST /admin/v1/issues/iss_62twr4ewzd2f/mute",
   "status": 200,
   "toast": "Issue muted",
   "entries": [
    {
     "id": 8,
     "subject": "staff-miriam",
     "name": "Miriam Okafor",
     "action": "issue_muted",
     "target": "iss_62twr4ewzd2f",
     "fields": "[]",
     "at": "2026-11-28T13:44:32Z"
    }
   ]
  },
  "settings": {
   "request": "PUT /admin/v1/settings",
   "status": 200,
   "alert_email": "alerts@keryx.example",
   "alert_failure_streak": 5,
   "streakBefore": "3",
   "bar": "Saved at 8:44 AM. Keryx now collects every 6 hours — the next run is at 12:00 PM.",
   "entries": [
    {
     "id": 9,
     "subject": "staff-miriam",
     "name": "Miriam Okafor",
     "action": "settings_saved",
     "target": "settings",
     "fields": "[\"alert_email\",\"alert_failure_streak\"]",
     "at": "2026-11-28T13:44:33Z"
    }
   ]
  },
  "create": {
   "request": "POST /admin/v1/api-clients",
   "status": 201,
   "id": "cli_2vvetq4uzalb",
   "prefix": "kx_live_HmGT",
   "callout": "Key created for “Christian Fitness”. Copy it now — it won’t be shown again.",
   "entries": [
    {
     "id": 10,
     "subject": "staff-miriam",
     "name": "Miriam Okafor",
     "action": "api_key_created",
     "target": "cli_2vvetq4uzalb",
     "fields": "[]",
     "at": "2026-11-28T13:44:34Z"
    }
   ]
  },
  "revoke": {
   "request": "POST /admin/v1/api-clients/cli_2vvetq4uzalb/revoke",
   "status": 200,
   "badges": [
    "Revoked"
   ],
   "entries": [
    {
     "id": 11,
     "subject": "staff-miriam",
     "name": "Miriam Okafor",
     "action": "api_key_revoked",
     "target": "cli_2vvetq4uzalb",
     "fields": "[]",
     "at": "2026-11-28T13:44:35Z"
    }
   ]
  },
  "remove": {
   "request": "DELETE /admin/v1/sources/src_parhgp6esa4a",
   "status": 204,
   "toast": "Source removed",
   "entries": [
    {
     "id": 12,
     "subject": "staff-miriam",
     "name": "Miriam Okafor",
     "action": "source_removed",
     "target": "src_parhgp6esa4a",
     "fields": "[]",
     "at": "2026-11-28T13:44:35Z"
    }
   ]
  }
 },
 "trail": [
  {
   "id": 1,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "source_added",
   "target": "src_c4ez2nn6n443",
   "fields": "[]",
   "at": "2026-11-28T13:44:21Z"
  },
  {
   "id": 2,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "source_edited",
   "target": "src_c4ez2nn6n443",
   "fields": "[]",
   "at": "2026-11-28T13:44:22Z"
  },
  {
   "id": 3,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "source_added",
   "target": "src_parhgp6esa4a",
   "fields": "[]",
   "at": "2026-11-28T13:44:23Z"
  },
  {
   "id": 4,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "source_added",
   "target": "src_weg5t3mximjq",
   "fields": "[]",
   "at": "2026-11-28T13:44:23Z"
  },
  {
   "id": 5,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "source_added",
   "target": "src_3nwfryzfzb7f",
   "fields": "[]",
   "at": "2026-11-28T13:44:23Z"
  },
  {
   "id": 6,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "run_started",
   "target": "run_y3iblwtcjqee",
   "fields": "[]",
   "at": "2026-11-28T13:44:23Z"
  },
  {
   "id": 7,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "article_published",
   "target": "art_asy7ozfct64e",
   "fields": "[]",
   "at": "2026-11-28T13:44:32Z"
  },
  {
   "id": 8,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "issue_muted",
   "target": "iss_62twr4ewzd2f",
   "fields": "[]",
   "at": "2026-11-28T13:44:32Z"
  },
  {
   "id": 9,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "settings_saved",
   "target": "settings",
   "fields": "[\"alert_email\",\"alert_failure_streak\"]",
   "at": "2026-11-28T13:44:33Z"
  },
  {
   "id": 10,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "api_key_created",
   "target": "cli_2vvetq4uzalb",
   "fields": "[]",
   "at": "2026-11-28T13:44:34Z"
  },
  {
   "id": 11,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "api_key_revoked",
   "target": "cli_2vvetq4uzalb",
   "fields": "[]",
   "at": "2026-11-28T13:44:35Z"
  },
  {
   "id": 12,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "source_removed",
   "target": "src_parhgp6esa4a",
   "fields": "[]",
   "at": "2026-11-28T13:44:35Z"
  }
 ],
 "notIn": {
  "rows": 12,
  "keyPrefix": false,
  "kxAnything": false,
  "alertAddress": false,
  "atSign": false,
  "name": false,
  "feedText": false
 },
 "subjects": [
  "staff-miriam"
 ],
 "settingsRow": {
  "Id": 9,
  "SubjectId": "staff-miriam",
  "Action": "settings_saved",
  "TargetId": "settings",
  "ChangedFields": "[\"alert_email\",\"alert_failure_streak\"]",
  "OccurredAt": "2026-11-28T13:44:33Z"
 }
};
