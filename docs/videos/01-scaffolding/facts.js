// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4301",
 "api": "localhost:5201",
 "setup": [
  "Migrations applied: 25",
  "Seed data added: regions 14, categories 6, settings 1, sources 1"
 ],
 "setupFailBlocks": 2,
 "setupFailCategories": [
  "Microsoft.EntityFrameworkCore.Database.Command"
 ],
 "migrations": {
  "applied": 25,
  "first": "20261127085248_Initial",
  "last": "20261128061629_AuditEntries"
 },
 "seedAgain": {
  "printed": [
   "Seed data added: regions 0, categories 0, settings 0, sources 0"
  ],
  "before": {
   "regions": 14,
   "categories": 6,
   "settings": 1,
   "sources": 1
  },
  "after": {
   "regions": 14,
   "categories": 6,
   "settings": 1,
   "sources": 1
  }
 },
 "migrateAgain": [
  "Migrations applied: 0"
 ],
 "migrationsAfter": 25,
 "seededSource": {
  "name": "Toronto church fitness",
  "kind": "news_query",
  "region": "gta"
 },
 "health": [
  {
   "route": "/health/live",
   "status": 200,
   "type": "text/plain",
   "body": "Healthy"
  },
  {
   "route": "/health/ready",
   "status": 200,
   "type": "text/plain",
   "body": "Healthy"
  }
 ],
 "ready": {
  "api": {
   "category": "info: Keryx.Api.Health.SchemaStatusLogger[197800596]",
   "line": "The database is ready: its schema is at the version this build expects."
  },
  "worker": {
   "category": "info: Keryx.Worker.WorkerReadinessGate[197800596]",
   "line": "The database is ready: its schema is at the version this build expects."
  }
 },
 "articlesNoKey": {
  "status": 401,
  "type": "application/problem+json; charset=utf-8",
  "body": {
   "type": "https://tools.ietf.org/html/rfc9110#section-15.5.2",
   "title": "A valid API key is required.",
   "status": 401,
   "trace_id": "80e6c2f9adba1f18872366174ada62dc",
   "code": "invalid_api_key"
  }
 },
 "meSignedOut": {
  "status": 401,
  "type": "application/problem+json; charset=utf-8",
  "body": {
   "type": "https://tools.ietf.org/html/rfc9110#section-15.5.2",
   "title": "Unauthorized",
   "status": 401,
   "trace_id": "4c196b7ea050943a76888262b34637fd"
  }
 },
 "signInUrl": "/sign-in",
 "signIn": {
  "heading": "Sign in to Keryx",
  "button": "Sign in"
 },
 "overview": {
  "heading": "Overview",
  "description": "Christian fitness news collected across Toronto & the GTA.",
  "latest": "Latest articles",
  "viewAll": "View all 0",
  "latestItems": 0,
  "statusCards": 0,
  "attention": "Nothing needs attention Every source responded in the last run."
 },
 "sourcesRow": {
  "name": "Toronto church fitness",
  "address": "News query:\n\"church\" AND (fitness OR run) near:Toronto",
  "region": "Greater Toronto Area"
 }
};
