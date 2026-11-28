// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4312",
 "api": "localhost:5212",
 "firstRun": {
  "outcome": "succeeded",
  "added": 12,
  "held": 2,
  "off_topic": 3
 },
 "held": {
  "title": "Why strength training belongs in your faith routine",
  "id": "art_d6tn4l2rbhm7",
  "status": "needs_review",
  "actions": [
   "Publish",
   "Hide from API"
  ],
  "alert": "Held because its relevance score is below the 0.60 publish threshold.",
  "decided_by": "system",
  "status_reason": "below_publish_threshold",
  "relevance": 0.48,
  "threshold": 0.6,
  "summary": "A coach and a pastor on discipline, rest and patience."
 },
 "tabsBefore": [
  "All 12",
  "Needs review 2",
  "Published 7",
  "Hidden 3"
 ],
 "servedBefore": {
  "list": 200,
  "count": 7,
  "listed": false,
  "byId": 404,
  "code": "article_not_found"
 },
 "published": {
  "request": "POST /admin/v1/articles/art_d6tn4l2rbhm7/publish",
  "sent": {},
  "http": 200,
  "body": {
   "id": "art_d6tn4l2rbhm7",
   "status": "published",
   "decided_by": "staff",
   "previous_status": "needs_review"
  },
  "panel": {
   "id": "art_d6tn4l2rbhm7",
   "status": "Published",
   "actions": [
    "Hide from API"
   ],
   "alert": null
  },
  "notice": {
   "title": "Article published",
   "text": "“Why strength training belongs in your faith routine” is now served by the API.",
   "action": "Undo"
  },
  "status": "published",
  "decided_by": "staff",
  "status_reason": null,
  "relevance": 0.48,
  "threshold": 0.6,
  "summary": "A coach and a pastor on discipline, rest and patience."
 },
 "tabsPublished": [
  "All 12",
  "Needs review 1",
  "Published 8",
  "Hidden 3"
 ],
 "servedPublished": {
  "list": 200,
  "count": 8,
  "listed": true,
  "byId": 200,
  "code": null
 },
 "noticeStayedSeconds": 8,
 "served": {
  "title": "Nutrition night: meal prep for busy families",
  "id": "art_lscjqcknmedm",
  "status": "published",
  "actions": [
   "Hide from API"
  ],
  "alert": null,
  "decided_by": "system",
  "status_reason": null,
  "relevance": 0.8,
  "threshold": 0.6,
  "summary": "A dietitian from our church family shares recipes and a week of healthy eating."
 },
 "servedBeforeHide": {
  "list": 200,
  "count": 8,
  "listed": true,
  "byId": 200,
  "code": null
 },
 "hidden": {
  "request": "POST /admin/v1/articles/art_lscjqcknmedm/hide",
  "sent": {},
  "http": 200,
  "body": {
   "id": "art_lscjqcknmedm",
   "status": "hidden",
   "decided_by": "staff",
   "previous_status": "published"
  },
  "panel": {
   "id": "art_lscjqcknmedm",
   "status": "Hidden",
   "actions": [
    "Publish"
   ],
   "alert": null
  },
  "notice": {
   "title": "Hidden from the API",
   "text": "“Nutrition night: meal prep for busy families” is no longer served. It stays in Keryx.",
   "action": "Undo"
  },
  "status": "hidden",
  "decided_by": "staff",
  "status_reason": null,
  "relevance": 0.8,
  "threshold": 0.6,
  "summary": "A dietitian from our church family shares recipes and a week of healthy eating."
 },
 "tabsHidden": [
  "All 12",
  "Needs review 1",
  "Published 7",
  "Hidden 4"
 ],
 "servedHidden": {
  "list": 200,
  "count": 7,
  "listed": false,
  "byId": 404,
  "code": "article_not_found"
 },
 "undone": {
  "request": "POST /admin/v1/articles/art_lscjqcknmedm/revert",
  "sent": {
   "previous_status": "published"
  },
  "http": 200,
  "body": {
   "id": "art_lscjqcknmedm",
   "status": "published",
   "decided_by": "system",
   "previous_status": null
  },
  "panel": {
   "id": "art_lscjqcknmedm",
   "status": "Published",
   "actions": [
    "Hide from API"
   ],
   "alert": null
  },
  "status": "published",
  "decided_by": "system",
  "status_reason": null,
  "relevance": 0.8,
  "threshold": 0.6,
  "summary": "A dietitian from our church family shares recipes and a week of healthy eating."
 },
 "tabsUndone": [
  "All 12",
  "Needs review 1",
  "Published 8",
  "Hidden 3"
 ],
 "servedUndone": {
  "list": 200,
  "count": 8,
  "listed": true,
  "byId": 200,
  "code": null
 },
 "undoneAgain": {
  "request": "POST /admin/v1/articles/art_lscjqcknmedm/revert",
  "sent": {
   "previous_status": "published"
  },
  "http": 409,
  "code": "revert_unavailable",
  "after": "published"
 },
 "otherSession": {
  "request": "POST /admin/v1/articles/art_d6tn4l2rbhm7/revert",
  "sent": {
   "previous_status": "needs_review"
  },
  "http": 409,
  "code": "revert_unavailable",
  "actions": [
   "Hide from API"
  ],
  "notices": 0,
  "after": {
   "status": "published",
   "decided_by": "staff",
   "status_reason": null,
   "relevance": 0.48,
   "threshold": 0.6,
   "summary": "A coach and a pastor on discipline, rest and patience."
  },
  "sessions": 2
 },
 "nextRun": {
  "outcome": "succeeded",
  "added": 0,
  "updated": 1,
  "unchanged": 11,
  "held": 2
 },
 "afterRun": {
  "title": "Why strength training belongs in your faith routine",
  "status": "published",
  "decided_by": "staff",
  "status_reason": null,
  "relevance": 0.48,
  "threshold": 0.6,
  "summary": "A coach and a pastor on discipline, rest and patience. Corrected: the series runs for six weeks.",
  "served": {
   "list": 200,
   "count": 8,
   "listed": true,
   "byId": 200,
   "code": null
  }
 },
 "tabsAfterRun": [
  "All 12",
  "Needs review 1",
  "Published 8",
  "Hidden 3"
 ],
 "layoutXL": {
  "columns": [
   "Article",
   "Relevance",
   "Status"
  ],
  "context": "Global · Faith & Wellness",
  "brokenWords": [],
  "tableOverflow": 0,
  "pageOverflow": 0
 },
 "layoutL": {
  "columns": [
   "Article",
   "Relevance",
   "Status"
  ],
  "context": "Global · Faith & Wellness",
  "brokenWords": [],
  "tableOverflow": 6,
  "pageOverflow": 0
 }
};
