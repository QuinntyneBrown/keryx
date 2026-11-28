// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4322",
 "api": "localhost:5222",
 "run": {
  "outcome": "completed_with_issues",
  "added": 19,
  "duplicates": 1,
  "held": 2,
  "off_topic": 3,
  "rejected": 1,
  "sources_ok": 6,
  "sources_failed": 3
 },
 "today": {
  "utc": "2026-11-28T14:26:05.777Z",
  "toronto": "2026-11-28"
 },
 "list": {
  "total": 19,
  "tabs": [
   "All 19",
   "Needs review 2",
   "Published 14",
   "Hidden 3"
  ],
  "range": "Showing 1–10 of 19 articles",
  "button": "Export CSV"
 },
 "filtered": {
  "published": 14,
  "toronto": 5,
  "query": "?status=published&region=toronto",
  "range": "Showing 1–5 of 5 articles",
  "titles": [
   "Couch to 5K training plan starts in Toronto this month",
   "Sunrise running group now meets twice a week",
   "=HYPERLINK(\"https://example.com\",\"click\")",
   "Harvest Hoops tips off in Pickering church gyms",
   "Redeemer 5K returns to the Toronto waterfront"
  ]
 },
 "formulaOnScreen": {
  "title": "=HYPERLINK(\"https://example.com\",\"click\")",
  "status": "Published",
  "links": 0
 },
 "toast": {
  "title": "Export started",
  "text": "articles-2026-11-28.csv will download when it’s ready — 5 rows.",
  "tone": "toast--info"
 },
 "filteredCsv": {
  "request": [
   "GET /admin/v1/articles/export?status=published&region=toronto"
  ],
  "status": 200,
  "contentType": "text/csv; charset=utf-8",
  "disposition": "attachment; filename=articles-2026-11-28.csv",
  "suggested": "articles-2026-11-28.csv",
  "bytes": 1285,
  "lines": [
   "\"id\",\"title\",\"organization\",\"category\",\"region\",\"relevance\",\"status\",\"published_at\",\"collected_at\",\"url\"",
   "\"art_sxnsafs3lko6\",\"Couch to 5K training plan starts in Toronto this month\",\"Redeemed Run Club\",\"races-challenges\",\"toronto\",\"0.60\",\"published\",\"2026-11-27T11:25:27Z\",\"2026-11-28T14:25:51Z\",\"https://redeemedrun.example/news/couch-to-5k\"",
   "\"art_4jw5owgh43g2\",\"Sunrise running group now meets twice a week\",\"Redeemed Run Club\",\"faith-wellness\",\"toronto\",\"1.00\",\"published\",\"2026-11-28T05:25:27Z\",\"2026-11-28T14:25:51Z\",\"https://redeemedrun.example/news/sunrise-running-group\"",
   "\"art_ozaol5od7zbe\",\"'=HYPERLINK(\"\"https://example.com\"\",\"\"click\"\")\",\"Redeemed Run Club\",\"faith-wellness\",\"toronto\",\"1.00\",\"published\",\"2026-11-28T13:25:27Z\",\"2026-11-28T14:25:51Z\",\"https://redeemedrun.example/news/formula-title\"",
   "\"art_uue46uczemce\",\"Harvest Hoops tips off in Pickering church gyms\",\"Toronto Church Sports Network\",\"gyms-studios\",\"toronto\",\"0.60\",\"published\",\"2026-11-27T23:25:27Z\",\"2026-11-28T14:25:51Z\",\"https://tcsn.example/news/hoops-tip-off\"",
   "\"art_oew2fnwg5wwg\",\"Redeemer 5K returns to the Toronto waterfront\",\"Toronto Church Sports Network\",\"races-challenges\",\"toronto\",\"0.80\",\"published\",\"2026-11-28T12:25:27Z\",\"2026-11-28T14:25:51Z\",\"https://redeemedrun.example/news/redeemer-5k\""
  ],
  "header": [
   "id",
   "title",
   "organization",
   "category",
   "region",
   "relevance",
   "status",
   "published_at",
   "collected_at",
   "url"
  ],
  "rows": 5,
  "titles": [
   "Couch to 5K training plan starts in Toronto this month",
   "Sunrise running group now meets twice a week",
   "'=HYPERLINK(\"https://example.com\",\"click\")",
   "Harvest Hoops tips off in Pickering church gyms",
   "Redeemer 5K returns to the Toronto waterfront"
  ],
  "regions": [
   "toronto"
  ],
  "statuses": [
   "published"
  ],
  "sameAsList": true
 },
 "toastAll": {
  "title": "Export started",
  "text": "articles-2026-11-28.csv will download when it’s ready — 19 rows."
 },
 "allCsv": {
  "request": [
   "GET /admin/v1/articles/export"
  ],
  "status": 200,
  "contentType": "text/csv; charset=utf-8",
  "disposition": "attachment; filename=articles-2026-11-28.csv",
  "suggested": "articles-2026-11-28.csv",
  "bytes": 4581,
  "lines": [
   "\"id\",\"title\",\"organization\",\"category\",\"region\",\"relevance\",\"status\",\"published_at\",\"collected_at\",\"url\"",
   "\"art_kcsqdc5jhe66\",\"Sponsored: win a year of protein powder\",\"Temple Fit Studio\",\"faith-wellness\",\"mississauga\",\"0.10\",\"hidden\",\"2026-11-26T02:25:27Z\",\"2026-11-28T14:25:51Z\",\"https://templefit.example/news/win-supplements\"",
   "\"art_26viabg2venw\",\"Nutrition night: meal prep for busy families\",\"Temple Fit Studio\",\"nutrition\",\"mississauga\",\"0.80\",\"published\",\"2026-11-26T08:25:27Z\",\"2026-11-28T14:25:51Z\",\"https://templefit.example/news/nutrition-night\"",
   "\"art_63cvrkvwonhi\",\"Strength for every body: a six week bootcamp\",\"Temple Fit Studio\",\"gyms-studios\",\"mississauga\",\"0.80\",\"published\",\"2026-11-27T08:25:27Z\",\"2026-11-28T14:25:51Z\",\"https://templefit.example/news/six-week-bootcamp\"",
   "\"art_iosn7wlicyl5\",\"Temple Fit opens a second studio in Mississauga\",\"Temple Fit Studio\",\"gyms-studios\",\"mississauga\",\"0.80\",\"published\",\"2026-11-28T09:25:27Z\",\"2026-11-28T14:25:51Z\",\"https://templefit.example/news/second-studio\"",
   "\"art_74guhzvpm4fa\",\"Casino night fundraisers: do they fit a wellness ministry?\",\"Faith & Fitness Weekly\",\"ministry-programs\",\"global\",\"0.10\",\"hidden\",\"2026-11-25T20:25:27Z\",\"2026-11-28T14:25:51Z\",\"https://faithfitnessweekly.example/news/casino-night\""
  ],
  "header": [
   "id",
   "title",
   "organization",
   "category",
   "region",
   "relevance",
   "status",
   "published_at",
   "collected_at",
   "url"
  ],
  "rows": 19,
  "sameAsList": true,
  "statuses": {
   "hidden": 3,
   "published": 14,
   "needs_review": 2
  }
 },
 "formulaCsv": {
  "line": "\"art_ozaol5od7zbe\",\"'=HYPERLINK(\"\"https://example.com\"\",\"\"click\"\")\",\"Redeemed Run Club\",\"faith-wellness\",\"toronto\",\"1.00\",\"published\",\"2026-11-28T13:25:27Z\",\"2026-11-28T14:25:51Z\",\"https://redeemedrun.example/news/formula-title\"",
  "title": "'=HYPERLINK(\"https://example.com\",\"click\")",
  "startsWithQuote": true,
  "cells": 10
 },
 "widthXS": {
  "scrollWidth": 390,
  "exportVisible": true
 },
 "widthM": {
  "scrollWidth": 768,
  "exportVisible": true
 },
 "widthL": {
  "scrollWidth": 1024,
  "exportVisible": true
 },
 "widthXL": {
  "scrollWidth": 1440,
  "exportVisible": true
 }
};
