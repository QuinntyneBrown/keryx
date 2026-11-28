// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4318",
 "api": "localhost:5218",
 "runsBefore": "Scheduled every 6 hours · next at 12:00 PM (in 3h 21m)",
 "before": {
  "interval_hours": 6,
  "timeout_seconds": 30,
  "publish_threshold": 0.6,
  "topics": [
   "fitness",
   "running",
   "strength",
   "sports ministry",
   "wellness",
   "church",
   "faith",
   "nutrition"
  ],
  "exclusions": [
   "casino",
   "supplement ads",
   "sponsored"
  ],
  "focus_areas": [
   "Toronto",
   "Mississauga",
   "Brampton",
   "Markham",
   "Vaughan",
   "Oakville",
   "Richmond Hill",
   "Pickering",
   "Ajax"
  ],
  "include_ontario_wide": true,
  "include_national": false,
  "merge_duplicates": true,
  "retention_months": 24,
  "alert_email": null,
  "alert_failure_streak": 3,
  "alert_on_run_failure": true,
  "daily_digest": true
 },
 "open": {
  "heading": "Settings",
  "description": "How Keryx collects, filters and stores news.",
  "sections": [
   "Schedule",
   "Relevance",
   "Geography",
   "Storage",
   "Alerts",
   "Account"
  ],
  "options": [
   "1 hour",
   "3 hours",
   "6 hours",
   "12 hours",
   "Day"
  ],
  "pressed": "6 hours",
  "schedule": "cron: 0 */6 * * * · next 12:00 PM",
  "threshold": "0.60",
  "thresholdHelp": "Scores from 0.45 to 0.60 wait in Needs review. Below 0.45 are hidden.",
  "exclusions": [
   "casino",
   "supplement ads",
   "sponsored"
  ],
  "switches": [
   {
    "label": "Ontario-wide organisations",
    "checked": true
   },
   {
    "label": "National Canadian news",
    "checked": false
   },
   {
    "label": "Match by URL and similar headline (90%)",
    "checked": true
   },
   {
    "label": "When a whole run fails",
    "checked": true
   },
   {
    "label": "Daily digest of held articles",
    "checked": true
   }
  ]
 },
 "scheduleChosen": {
  "pressed": "3 hours",
  "schedule": "cron: 0 */3 * * * · next 9:00 AM",
  "bar": "You have unsaved changes."
 },
 "keywordDialog": {
  "title": "Add an exclusion",
  "description": "It is added to the list; nothing changes until you save Settings.",
  "label": "Term",
  "help": "A word or short phrase, like “casino” or “sponsored”. Items that mention it score lower.",
  "submit": "Add exclusion"
 },
 "keywordDuplicate": "“Casino” is already excluded. Enter a different word or phrase.",
 "exclusionsDraft": [
  "casino",
  "supplement ads",
  "sponsored",
  "bootcamp"
 ],
 "focusAfterAdd": "Add to Exclude",
 "threshold": {
  "value": "0.65",
  "help": "Scores from 0.45 to 0.65 wait in Needs review. Below 0.45 are hidden."
 },
 "invalid": {
  "title": "Fix 2 fields to save your changes",
  "lines": [
   "Timeout per source: enter a timeout between 5 and 120 seconds.",
   "E-mail: enter an address like name@example.com."
  ],
  "timeout": "Enter a timeout between 5 and 120 seconds.",
  "email": "Enter an e-mail address like name@example.com.",
  "bar": "2 fields need fixing before you can save.",
  "focusOnSummary": true,
  "requestsSent": 0
 },
 "serverRefuses": {
  "status": 400,
  "code": "validation_failed",
  "errors": {
   "timeout_seconds": [
    "Enter a timeout between 5 and 120 seconds."
   ],
   "publish_threshold": [
    "Choose a threshold from 0.30 to 0.90 in steps of 0.05."
   ]
  }
 },
 "dirtyBar": "2 fields need fixing before you can save.",
 "saveResponse": 200,
 "savedBar": "Saved at 8:39 AM. Keryx now collects every 3 hours — the next run is at 9:00 AM.",
 "savedNew": 0,
 "after": {
  "interval_hours": 3,
  "timeout_seconds": 30,
  "publish_threshold": 0.65,
  "topics": [
   "fitness",
   "running",
   "strength",
   "sports ministry",
   "wellness",
   "church",
   "faith",
   "nutrition"
  ],
  "exclusions": [
   "casino",
   "supplement ads",
   "sponsored",
   "bootcamp"
  ],
  "focus_areas": [
   "Toronto",
   "Mississauga",
   "Brampton",
   "Markham",
   "Vaughan",
   "Oakville",
   "Richmond Hill",
   "Pickering",
   "Ajax"
  ],
  "include_ontario_wide": true,
  "include_national": false,
  "merge_duplicates": true,
  "retention_months": 24,
  "alert_email": "miriam.okafor@keryx.example",
  "alert_failure_streak": 3,
  "alert_on_run_failure": true,
  "daily_digest": true
 },
 "changed": [
  "interval_hours",
  "publish_threshold",
  "exclusions",
  "alert_email"
 ],
 "versionChanged": true,
 "runsStale": "Scheduled every 6 hours · next at 12:00 PM (in 3h 21m)",
 "runsAfter": "Scheduled every 3 hours · next at 9:00 AM (in 21m)",
 "schedule": {
  "next_run_at": "2026-11-28T14:00:00+00:00",
  "interval_hours": 3,
  "time_zone": "America/Toronto",
  "failing_sources": 0
 },
 "run": {
  "outcome": "succeeded",
  "added": 4,
  "held": 0,
  "off_topic": 2,
  "sources_ok": 1
 },
 "articles": [
  {
   "title": "Sponsored: win a year of protein powder",
   "relevance": 0.1,
   "status": "hidden"
  },
  {
   "title": "Nutrition night: meal prep for busy families",
   "relevance": 0.8,
   "status": "published"
  },
  {
   "title": "Strength for every body: a six week bootcamp",
   "relevance": 0.1,
   "status": "hidden"
  },
  {
   "title": "Temple Fit opens a second studio in Mississauga",
   "relevance": 0.8,
   "status": "published"
  }
 ],
 "bootcamp": {
  "status": "Hidden",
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
   "Temple Fit Studio",
   "Temple Fit Studio",
   "Gyms & Studios",
   "Mississauga",
   "1d ago",
   "Today, 8:39 AM",
   "0.10",
   ""
  ]
 },
 "leave": {
  "title": "Leave without saving?",
  "description": "Your changes to Settings aren’t saved.",
  "text": "If you leave now, they’re lost and Keryx keeps its saved settings. Stay to save or discard them.",
  "buttons": [
   "Stay",
   "Leave"
  ]
 },
 "stayed": {
  "path": "/settings",
  "bar": "You have unsaved changes.",
  "digest": false
 },
 "elsewhere": {
  "status": 200,
  "alert_failure_streak": 5
 },
 "conflict": {
  "status": 409,
  "code": "settings_changed",
  "alert": "Settings changed elsewhere Someone saved Settings after you opened them, so nothing was overwritten. Your changes are still here: note them, reload to see the latest settings, then make them again. Reload settings",
  "retentionStillOnScreen": "12"
 },
 "afterConflict": {
  "retention_months": 24,
  "alert_failure_streak": 5
 },
 "reloaded": {
  "retention": "24",
  "streak": "5"
 }
};
