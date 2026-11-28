import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Helpers for a film's `shots.ts` (docs/videos/README.md, "Screenshots"). A shot is a PNG of the
 * running admin app at double density, saved in the film's `shots/`; `film.js` then draws a
 * browser window, a tablet or a phone around it. The app is the real one: its production build
 * in front of the real API, worker and database of a recording stage (tools/video-record/stage).
 * Nothing here answers a request for the app, and nothing fakes a screen.
 */

const info = JSON.parse(process.env['KERYX_STAGE_INFO'] ?? 'null') as {
  n: number;
  web: string;
  api: string;
  control: string;
  identity: string;
  database: string;
  userAgentContact: string;
  mailFrom: string;
  setup: string;
} | null;
if (!info) throw new Error('Run this through tools/video-record/record.mjs <video folder>.');

const folder = process.env['KERYX_VIDEO_DIR'] ?? '.';
/** Where the pictures go: `<video folder>/shots`. */
export const shotsDir = path.resolve(folder, 'shots');

/** The four form factors a film shows. */
export const SIZES = {
  XS: { width: 390, height: 780 },
  M: { width: 768, height: 1024 },
  L: { width: 1024, height: 768 },
  XL: { width: 1440, height: 900 },
} as const;
export type Size = keyof typeof SIZES;
export type Theme = 'light' | 'dark';

/** Sets the window and the device's colour scheme before a state is opened, with reduced motion. The admin is light first. */
export async function frame(page: Page, size: Size, theme: Theme = 'light'): Promise<void> {
  await page.setViewportSize(SIZES[size]);
  await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
}

/** Waits until the bundled faces are drawn and two frames have passed. */
async function settle(page: Page): Promise<void> {
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
}

function file(name: string): string {
  mkdirSync(shotsDir, { recursive: true });
  return path.join(shotsDir, `${name}.png`);
}

/** Saves what the window shows as `shots/<name>.png`. */
export async function shot(page: Page, name: string): Promise<void> {
  await settle(page);
  await page.screenshot({ path: file(name), animations: 'disabled', caret: 'hide' });
}

/** Saves one region with `pad` CSS pixels of air around it: the close-up of a scene. */
export async function detail(region: Locator, name: string, pad = 16): Promise<void> {
  await detailAll([region], name, pad);
}

/** Saves the smallest region holding every one of `regions`, with `pad` CSS pixels of air. */
export async function detailAll(regions: Locator[], name: string, pad = 16): Promise<void> {
  const page = regions[0].page();
  await regions[0].scrollIntoViewIfNeeded();
  await settle(page);
  const boxes = await Promise.all(regions.map((region) => region.boundingBox()));
  if (boxes.some((box) => !box)) throw new Error(`A region of "${name}" is not on the page.`);
  const all = boxes as { x: number; y: number; width: number; height: number }[];
  const view = page.viewportSize()!;
  const x = Math.max(0, Math.min(...all.map((box) => box.x)) - pad);
  const y = Math.max(0, Math.min(...all.map((box) => box.y)) - pad);
  const right = Math.min(view.width, Math.max(...all.map((box) => box.x + box.width)) + pad);
  const bottom = Math.min(view.height, Math.max(...all.map((box) => box.y + box.height)) + pad);
  await page.screenshot({ path: file(name), animations: 'disabled', caret: 'hide', clip: { x, y, width: right - x, height: bottom - y } });
}

/** Brings a region to the top of the window, `offset` pixels down, before a shot. */
export async function bringToTop(region: Locator, offset = 96): Promise<void> {
  await region.evaluate((el, by) => {
    const top = el.getBoundingClientRect().top + window.scrollY - by;
    window.scrollTo({ top, behavior: 'instant' as ScrollBehavior });
  }, offset);
}

// ── The stage ────────────────────────────────────────────────────────────────────────────────

async function control<T>(route: string, body?: unknown): Promise<T> {
  const response = await fetch(`${info!.control}${route}`, body === undefined ? undefined : { method: 'POST', body: JSON.stringify(body) });
  const answer = await response.json();
  if (!response.ok) throw new Error(`stage ${route}: ${answer.error}`);
  return answer as T;
}

export interface SiteItem {
  slug: string;
  hours: number;
  title: string;
  summary: string;
  link?: string;
  tags?: string[];
  event?: { inDays: number; at: string; hours: number; place: string };
}
export interface Mail { at: string; from: string; to: string; subject: string; text: string; html: string }
export interface Span { service: string; scope: string; name: string; kind: string; traceId: string; spanId: string; parentSpanId: string; startedAt: string; durationMs: number; attributes: Record<string, unknown> }
export interface Metric { service: string; scope: string; name: string; unit: string; kind: string; points: { attributes: Record<string, unknown>; value?: number; count?: number; sum?: number }[] }
export interface LogLine { service: string; scope: string; severity: string; body: unknown; attributes: Record<string, unknown>; traceId: string }

/**
 * The recording stage this film runs on. `web` is the admin app's origin and `api` the API's own
 * address, where a product calls `/v1`. The rest changes or reads the world around Keryx: the
 * stand-in sites it collects from, the mail it sends, the telemetry it exports, its clock.
 */
export const stage = {
  n: info.n,
  web: info.web,
  api: info.api,
  /** What `Keryx.Cli migrate` and `seed` printed when the stage's database was made. */
  setup: info.setup,
  userAgentContact: info.userAgentContact,
  /** The stand-in sites: host → organization, region, feed address, mode and items (tools/video-record/stage/world.mjs). */
  sites: () => control<Record<string, { organization: string; region: string; feed: string; mode: string; items: SiteItem[] }>>('/sites'),
  /** Changes a site as a real one changes: `mode` 'ok' | 'gone' (404) | 'error' (503) | 'robots' (blocks Keryx) | 'html' (not a feed) | 'slow' (never answers); a new, corrected or withdrawn item. */
  site: (host: string, change: { mode?: string; crawlDelay?: number; addItem?: SiteItem; editItem?: Partial<SiteItem> & { slug: string }; removeItem?: string }) =>
    control<{ host: string; mode: string; items: number }>(`/site/${host}`, change),
  /** Every request the stand-in web received: who asked for what, and with which User-Agent. */
  hits: () => control<{ at: string; scheme: string; host: string; path: string; status: number; userAgent: string }[]>('/hits'),
  /** Makes a name resolve to these addresses (none: it stops resolving). */
  host: (name: string, addresses?: string[]) => control<Record<string, string[]>>(`/host/${name}`, { addresses }),
  /** The e-mails the worker sent, as the mail sink received them. */
  mail: () => control<Mail[]>('/mail'),
  /** The spans, metrics and log lines the API and the worker exported over OTLP. */
  telemetry: () => control<{ spans: Span[]; metrics: Metric[]; logs: LogLine[] }>('/telemetry'),
  /** Reads the stage's clock, or moves it: to an instant (`now`) or forward (`advanceSeconds`). The API, the worker and the stand-ins share it. */
  clock: (change?: { now?: string; advanceSeconds?: number }) => control<{ offsetSeconds: number; now: string }>('/clock', change),
  /** The log of 'api' or 'worker' so far. */
  log: async (name: 'api' | 'worker') => (await control<{ text: string }>(`/log/${name}`)).text,
  /** Rows of a query on the stage's database, read only by convention: for what no screen or endpoint serves. */
  sql: async (sql: string) => (await control<{ rows: string[][] }>('/sql', { sql })).rows,
  /** Stops, starts or restarts 'api' or 'worker'. */
  process: (name: 'api' | 'worker', action: 'stop' | 'start' | 'restart') => control<{ name: string; running: boolean }>(`/process/${name}`, { action }),
  /** Runs a Keryx.Cli command ('migrate', 'seed') against the stage's database and returns what it printed. */
  cli: async (command: string) => (await control<{ output: string }>(`/cli/${command}`, {})).output,
};

/** Makes the page's own clock agree with the stage's, when a film has moved it. Call before the app is opened. */
export async function followStageClock(page: Page): Promise<void> {
  const { offsetSeconds } = await stage.clock();
  await page.addInitScript((offset) => {
    const RealDate = Date;
    class StageDate extends RealDate {
      constructor(...args: ConstructorParameters<typeof Date> | []) {
        if (args.length === 0) super(RealDate.now() + offset);
        else super(...(args as ConstructorParameters<typeof Date>));
      }
      static override now() { return RealDate.now() + offset; }
    }
    (globalThis as { Date: DateConstructor }).Date = StageDate as unknown as DateConstructor;
  }, offsetSeconds * 1000);
}

// ── Real flows a film repeats ────────────────────────────────────────────────────────────────

/**
 * Signs in as the app does: the Sign in button, the redirect to the identity provider, an account
 * chosen there, and the callback. `who` is 'staff' (Miriam Okafor, on the staff list) or
 * 'visitor' (Daniel Reyes, not on it). Leaves the page where the app lands.
 */
export async function signIn(page: Page, who: 'staff' | 'visitor' = 'staff', returnTo = '/'): Promise<void> {
  await page.goto(`/sign-in${returnTo === '/' ? '' : `?return=${encodeURIComponent(returnTo)}`}`);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.locator(`[data-person="${who}"]`).click();
  await page.waitForURL(who === 'staff' ? (url) => !url.pathname.startsWith('/sign-in') && url.origin === new URL(stage.web).origin : /\/forbidden/);
  if (who === 'staff') await expect(page.getByRole('navigation').first()).toBeVisible();
}

/** One state-changing admin call from the signed-in page, as the app makes it: the session cookie and a fresh antiforgery token. */
export async function adminCall<T = unknown>(page: Page, method: 'POST' | 'PUT' | 'DELETE', route: string, body?: unknown): Promise<{ status: number; body: T }> {
  return page.evaluate(async ({ method, route, body }) => {
    const token = (await (await fetch('/admin/v1/auth/antiforgery', { credentials: 'include', cache: 'no-store' })).json()).request_token;
    const response = await fetch(route, { method, credentials: 'include', headers: { 'X-XSRF-TOKEN': token, ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body) });
    return { status: response.status, body: await response.json().catch(() => null) };
  }, { method, route, body }) as Promise<{ status: number; body: T }>;
}

/** One admin read from the signed-in page. */
export async function adminGet<T = unknown>(page: Page, route: string): Promise<T> {
  return page.evaluate(async (route) => (await fetch(route, { credentials: 'include', cache: 'no-store' })).json(), route) as Promise<T>;
}

/** Adds a stand-in site as an RSS source through the admin API, off camera: for the sources a film needs but is not about. */
export async function addSource(page: Page, host: string): Promise<string> {
  const site = (await stage.sites())[host];
  if (!site) throw new Error(`The stage has no site ${host}.`);
  const made = await adminCall<{ id: string }>(page, 'POST', '/admin/v1/sources', { kind: 'rss', address: site.feed, organization_name: site.organization, region: site.region });
  if (made.status !== 201) throw new Error(`Adding ${host} answered ${made.status}: ${JSON.stringify(made.body)}`);
  return made.body.id;
}

export interface RunView { id: string; outcome: string; trigger: string; [key: string]: unknown }

/** Waits until a run is no longer running, and returns it as the admin API serves it. */
export async function runFinished(page: Page, id: string, timeoutMs = 180_000): Promise<RunView> {
  const until = Date.now() + timeoutMs;
  for (;;) {
    const run = await adminGet<RunView>(page, `/admin/v1/runs/${id}`);
    if (run.outcome && run.outcome !== 'running') return run;
    if (Date.now() > until) throw new Error(`Run ${id} was still running after ${timeoutMs / 1000} s.`);
    await page.waitForTimeout(500);
  }
}

/** Starts a collection run as "Run now" does and waits for the worker to finish it, off camera. */
export async function collect(page: Page): Promise<RunView> {
  const started = await adminCall<{ id: string }>(page, 'POST', '/admin/v1/runs');
  if (started.status !== 202) throw new Error(`Starting a run answered ${started.status}: ${JSON.stringify(started.body)}`);
  return runFinished(page, started.body.id);
}

/** Creates an API client through the admin API and returns its key, which is shown this once. */
export async function issueKey(page: Page, name: string, scopes: string[] = ['articles:read', 'events:read', 'sources:read']): Promise<{ id: string; key: string }> {
  const made = await adminCall<{ client: { id: string }; key: string }>(page, 'POST', '/admin/v1/api-clients', { product_name: name, scopes });
  if (made.status !== 201) throw new Error(`Creating the client answered ${made.status}: ${JSON.stringify(made.body)}`);
  return { id: made.body.client.id, key: made.body.key };
}

export interface Answer { status: number; headers: Record<string, string>; text: string; json: any }

/** One request a consuming product would send to the API's own address: `product('/v1/articles?limit=2', key)`. */
export async function product(route: string, key?: string, headers: Record<string, string> = {}): Promise<Answer> {
  const response = await fetch(`${stage.api}${route}`, { headers: { ...(key ? { Authorization: `Bearer ${key}` } : {}), ...headers } });
  const text = await response.text();
  let json: unknown = null;
  try { json = JSON.parse(text); } catch { /* not JSON */ }
  return { status: response.status, headers: Object.fromEntries(response.headers), text, json };
}

// ── Facts: what really came back, for the film to print ──────────────────────────────────────

const facts: Record<string, unknown> = { web: new URL(info.web).host, api: new URL(info.api).host };
const writeFacts = () =>
  writeFileSync(path.resolve(folder, 'facts.js'), `// Recorded by shots.ts from the running system. Do not edit.\nwindow.FILM_FACTS = ${JSON.stringify(facts, null, 1)};\n`);
writeFacts();
/**
 * Keeps a value the film prints (a status, a header, a count, a response) under `name` in the
 * folder's `facts.js`, which `slides.html` loads before `film.js` as `Film.facts`. A terminal in
 * a film shows what was recorded here, never something typed from memory. An API key is never
 * a fact: record its first twelve characters.
 */
export function fact(name: string, value: unknown): void {
  facts[name] = value;
  writeFacts();
}
