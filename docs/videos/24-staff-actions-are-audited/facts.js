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
   "id": "src_bwarcnqbvks2",
   "toast": "Source added",
   "entries": [
    {
     "id": 1,
     "subject": "staff-miriam",
     "name": "Miriam Okafor",
     "action": "source_added",
     "target": "src_bwarcnqbvks2",
     "fields": "[]",
     "at": "2026-11-28T14:31:16Z"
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
   "request": "PUT /admin/v1/sources/src_bwarcnqbvks2",
   "status": 200,
   "toast": "Source saved",
   "entries": [
    {
     "id": 2,
     "subject": "staff-miriam",
     "name": "Miriam Okafor",
     "action": "source_edited",
     "target": "src_bwarcnqbvks2",
     "fields": "[]",
     "at": "2026-11-28T14:31:18Z"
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
     "target": "src_islb7gw7ddqt",
     "fields": "[]",
     "at": "2026-11-28T14:31:19Z"
    },
    {
     "id": 4,
     "subject": "staff-miriam",
     "name": "Miriam Okafor",
     "action": "source_added",
     "target": "src_hdyz6wynjxaj",
     "fields": "[]",
     "at": "2026-11-28T14:31:19Z"
    },
    {
     "id": 5,
     "subject": "staff-miriam",
     "name": "Miriam Okafor",
     "action": "source_added",
     "target": "src_ulwplqlg3kor",
     "fields": "[]",
     "at": "2026-11-28T14:31:19Z"
    }
   ]
  },
  "run": {
   "request": "POST /admin/v1/runs",
   "status": 202,
   "id": "run_xlb4eyfad6xv",
   "outcome": "completed_with_issues",
   "added": 12,
   "held": 2,
   "entries": [
    {
     "id": 6,
     "subject": "staff-miriam",
     "name": "Miriam Okafor",
     "action": "run_started",
     "target": "run_xlb4eyfad6xv",
     "fields": "[]",
     "at": "2026-11-28T14:31:19Z"
    }
   ]
  },
  "publish": {
   "request": "POST /admin/v1/articles/art_mu3fyllr6k6e/publish",
   "status": 200,
   "id": "art_mu3fyllr6k6e",
   "title": "Why strength training belongs in your faith routine",
   "toast": "Article published",
   "entries": [
    {
     "id": 7,
     "subject": "staff-miriam",
     "name": "Miriam Okafor",
     "action": "article_published",
     "target": "art_mu3fyllr6k6e",
     "fields": "[]",
     "at": "2026-11-28T14:31:29Z"
    }
   ]
  },
  "mute": {
   "request": "POST /admin/v1/issues/iss_kxqkwlotbxfc/mute",
   "status": 200,
   "toast": "Issue muted",
   "entries": [
    {
     "id": 8,
     "subject": "staff-miriam",
     "name": "Miriam Okafor",
     "action": "issue_muted",
     "target": "iss_kxqkwlotbxfc",
     "fields": "[]",
     "at": "2026-11-28T14:31:29Z"
    }
   ]
  },
  "settings": {
   "request": "PUT /admin/v1/settings",
   "status": 200,
   "alert_email": "alerts@keryx.example",
   "alert_failure_streak": 5,
   "streakBefore": "3",
   "bar": "Saved at 9:31 AM. Keryx now collects every 6 hours — the next run is at 12:00 PM.",
   "entries": [
    {
     "id": 9,
     "subject": "staff-miriam",
     "name": "Miriam Okafor",
     "action": "settings_saved",
     "target": "settings",
     "fields": "[\"alert_email\",\"alert_failure_streak\"]",
     "at": "2026-11-28T14:31:30Z"
    }
   ]
  },
  "create": {
   "request": "POST /admin/v1/api-clients",
   "status": 201,
   "id": "cli_75ajyedtacsv",
   "prefix": "kx_live_QTrp",
   "callout": "Key created for “Christian Fitness”. Copy it now — it won’t be shown again.",
   "entries": [
    {
     "id": 10,
     "subject": "staff-miriam",
     "name": "Miriam Okafor",
     "action": "api_key_created",
     "target": "cli_75ajyedtacsv",
     "fields": "[]",
     "at": "2026-11-28T14:31:31Z"
    }
   ]
  },
  "revoke": {
   "request": "POST /admin/v1/api-clients/cli_75ajyedtacsv/revoke",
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
     "target": "cli_75ajyedtacsv",
     "fields": "[]",
     "at": "2026-11-28T14:31:32Z"
    }
   ]
  },
  "remove": {
   "request": "DELETE /admin/v1/sources/src_islb7gw7ddqt",
   "status": 204,
   "toast": "Source removed",
   "entries": [
    {
     "id": 12,
     "subject": "staff-miriam",
     "name": "Miriam Okafor",
     "action": "source_removed",
     "target": "src_islb7gw7ddqt",
     "fields": "[]",
     "at": "2026-11-28T14:31:33Z"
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
   "target": "src_bwarcnqbvks2",
   "fields": "[]",
   "at": "2026-11-28T14:31:16Z"
  },
  {
   "id": 2,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "source_edited",
   "target": "src_bwarcnqbvks2",
   "fields": "[]",
   "at": "2026-11-28T14:31:18Z"
  },
  {
   "id": 3,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "source_added",
   "target": "src_islb7gw7ddqt",
   "fields": "[]",
   "at": "2026-11-28T14:31:19Z"
  },
  {
   "id": 4,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "source_added",
   "target": "src_hdyz6wynjxaj",
   "fields": "[]",
   "at": "2026-11-28T14:31:19Z"
  },
  {
   "id": 5,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "source_added",
   "target": "src_ulwplqlg3kor",
   "fields": "[]",
   "at": "2026-11-28T14:31:19Z"
  },
  {
   "id": 6,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "run_started",
   "target": "run_xlb4eyfad6xv",
   "fields": "[]",
   "at": "2026-11-28T14:31:19Z"
  },
  {
   "id": 7,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "article_published",
   "target": "art_mu3fyllr6k6e",
   "fields": "[]",
   "at": "2026-11-28T14:31:29Z"
  },
  {
   "id": 8,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "issue_muted",
   "target": "iss_kxqkwlotbxfc",
   "fields": "[]",
   "at": "2026-11-28T14:31:29Z"
  },
  {
   "id": 9,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "settings_saved",
   "target": "settings",
   "fields": "[\"alert_email\",\"alert_failure_streak\"]",
   "at": "2026-11-28T14:31:30Z"
  },
  {
   "id": 10,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "api_key_created",
   "target": "cli_75ajyedtacsv",
   "fields": "[]",
   "at": "2026-11-28T14:31:31Z"
  },
  {
   "id": 11,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "api_key_revoked",
   "target": "cli_75ajyedtacsv",
   "fields": "[]",
   "at": "2026-11-28T14:31:32Z"
  },
  {
   "id": 12,
   "subject": "staff-miriam",
   "name": "Miriam Okafor",
   "action": "source_removed",
   "target": "src_islb7gw7ddqt",
   "fields": "[]",
   "at": "2026-11-28T14:31:33Z"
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
  "OccurredAt": "2026-11-28T14:31:30Z"
 }
};
