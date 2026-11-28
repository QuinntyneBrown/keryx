import { expect, test, type Locator, type Page } from '@playwright/test';
import { ArticlesPage } from '../../../frontend/e2e/page-objects/admin/articles.page';
import { RunsPage } from '../../../frontend/e2e/page-objects/admin/runs.page';
import { SettingsPage } from '../../../frontend/e2e/page-objects/admin/settings.page';
import {
  addSource, adminCall, adminGet, bringToTop, detail, fact, followStageClock, frame, runFinished, shot, signIn, stage,
  type Mail, type RunView, type Size,
} from '../../../tools/video-record/shots';

// Journey 19 · Staff receives alerts. Everything here is the real admin app, API and worker on a
// recording stage. The alert address is set through Settings; the worker's real collection runs
// against the stand-in sites (tools/video-record/stage/world.mjs), three of which keep failing;
// and every e-mail is the worker's own, sent with MailKit over STARTTLS to the stage's mail sink
// (tools/video-record/stage/mail.mjs), which keeps what arrives. The run that fails does so
// because the database ends the connection its store stage is writing on, mid-run (the store stage cannot save); the digest
// arrives because the stage's clock is moved to 07:59:30 Toronto time, the only change made.
const SITES = [
  'redeemedrun.example', 'templefit.example', 'covenantcycling.example', 'shepherdstable.example', 'faithfitnessweekly.example', 'tcsn.example',
  'stbrendans.example', 'harvesthoops.example', 'lakeshorewellness.example',
];
const ADDRESS = 'miriam.okafor@keryx.example';

const text = async (locator: Locator) => (await locator.allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
const letter = ({ at, from, to, subject, text: body }: Mail) => ({ at, from, to, subject, lines: body.split('\n') });
const linkIn = (mail: Mail, label: string) => new RegExp(`${label} (\\S+)`).exec(mail.text)?.[1] ?? '';

/** The instant of `hh:mm:ss` Toronto time on the Toronto day after `now`, as ISO. */
function torontoTomorrowAt(now: Date, hh: number, mm: number, ss: number): string {
  const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
  const [y, m, d] = ymd.split('-').map(Number);
  const wanted = Date.UTC(y, m - 1, d + 1, hh, mm, ss);
  // What Toronto's wall clock reads at that instant taken as UTC, and the difference: its offset.
  const wall = (t: number) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Toronto', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' })
      .formatToParts(new Date(t)).map((part) => [part.type, part.value]));
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  };
  return new Date(wanted + (wanted - wall(wanted))).toISOString();
}

async function runFacts(runs: RunsPage) {
  const names = await runs.stepNames.evaluateAll((els) => els.map((el) => {
    const copy = el.cloneNode(true) as HTMLElement;
    copy.querySelectorAll('.visually-hidden').forEach((hidden) => hidden.remove());
    return (copy.textContent ?? '').replace(/\s+/g, ' ').trim();
  }));
  const words = await text(runs.stepWords);
  const summaries = await text(runs.stepDetails);
  return {
    heading: (await runs.detailHeading.innerText()).trim(),
    badge: (await runs.detailBadge.innerText()).trim(),
    meta: (await runs.detailMeta.innerText()).replace(/\s+/g, ' ').trim(),
    steps: names.map((name, i) => ({ name, word: words[i], summary: summaries[i] })),
    issues: (await text(runs.issueTitles)).map((title) => ({ title })),
    streaks: await runs.issueStreaks(),
  };
}

async function newTab(page: Page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
}

test('journey 19: staff receives alerts', async ({ page, browser }) => {
  const settings = new SettingsPage(page);
  const runs = new RunsPage(page);
  const alerts = page.getByRole('region', { name: 'Alerts' });

  // ── Setup, on camera: the alert address, through Settings ──────────────────────────────────
  await frame(page, 'XL');
  await signIn(page, 'staff', '/settings');
  await settings.form.waitFor();
  await expect(settings.alertStreak).toBeVisible();
  await bringToTop(alerts);
  await shot(page, 'settings-before');
  await detail(alerts, 'alerts-before', 12);
  const switches = async () => Object.fromEntries(await alerts.getByRole('switch').evaluateAll((els) =>
    els.map((el) => [(el.getAttribute('aria-label') ?? el.closest('label')?.textContent ?? el.parentElement?.textContent ?? '').replace(/\s+/g, ' ').trim(), el.getAttribute('aria-checked') ?? String((el as HTMLInputElement).checked)])));
  fact('before', {
    heading: (await alerts.locator('h2').innerText()).trim(),
    hint: (await alerts.locator('.settings-section__hint').innerText()).trim(),
    email: await settings.alertEmail.inputValue(),
    streak: await settings.alertStreak.inputValue(),
    suffix: (await alerts.locator('.input-affix__suffix').innerText()).trim(),
    switches: await switches(),
  });

  await settings.alertEmail.fill(ADDRESS);
  await expect(settings.save).toBeVisible();
  await bringToTop(alerts);
  await shot(page, 'settings-filled');
  fact('unsaved', (await settings.saveBarText.innerText()).trim());
  await settings.save.click();
  await expect(settings.saveBarText).toContainText('Saved');
  await bringToTop(alerts);
  await shot(page, 'settings-saved');
  await detail(alerts, 'alerts-saved', 12);
  await detail(settings.saveBar, 'savebar-saved', 8);
  fact('saved', (await settings.saveBarText.innerText()).trim());
  const stored = await adminGet<Record<string, unknown>>(page, '/admin/v1/settings');
  fact('settings', { alert_email: stored['alert_email'], alert_failure_streak: stored['alert_failure_streak'], alert_on_run_failure: stored['alert_on_run_failure'], daily_digest: stored['daily_digest'] });

  // The Alerts section at four widths, as saved.
  for (const size of ['XS', 'M', 'L', 'XL'] as Size[]) {
    await frame(page, size);
    await settings.open();
    await expect(settings.alertEmail).toHaveValue(ADDRESS);
    await bringToTop(alerts, size === 'XS' ? 72 : 96);
    await shot(page, `alerts-${size.toLowerCase()}`);
  }
  await frame(page, 'XL');

  // ── A source that keeps failing: three runs, one e-mail per failing source ──────────────────
  for (const host of SITES) await addSource(page, host);
  const collected: { id: string; outcome: string; sources_failed: unknown; mails: number; subjects: string[] }[] = [];
  let seen = 0;
  for (let n = 0; n < 3; n++) {
    const started = await adminCall<{ id: string }>(page, 'POST', '/admin/v1/runs');
    expect(started.status).toBe(202);
    const run = await runFinished(page, started.body.id);
    // The alerts follow the saved outcome; give the sink the e-mails of this run, if any.
    if (n === 2) await expect.poll(async () => (await stage.mail()).length, { timeout: 30_000 }).toBeGreaterThanOrEqual(3);
    const mail = await stage.mail();
    collected.push({ id: run.id, outcome: run.outcome, sources_failed: run['sources_failed'], mails: mail.length - seen, subjects: mail.slice(seen).map((m) => m.subject) });
    seen = mail.length;
  }
  fact('collected', collected);
  const sourceMail = (await stage.mail()).slice(0, seen);
  fact('sourceMail', sourceMail.map(letter));

  // The link in the first e-mail: the run, on Runs, with the streak on each issue.
  const latest = linkIn(sourceMail[0], 'See the latest run:');
  fact('link', latest);
  await page.goto(latest);
  await expect(runs.detailMeta).toContainText(collected[2].id);
  await expect(runs.issues.first()).toBeVisible();
  await shot(page, 'runs-streak');
  const issues = runs.detail.locator('section[aria-labelledby="issues-title"]');
  await issues.scrollIntoViewIfNeeded();
  await shot(page, 'runs-streak-issues');
  await detail(issues, 'issues-streak', 10);
  fact('streakRun', await runFacts(runs));

  // ── A run that fails: the database ends the connection it stores on ──────────────────────
  const hitsBefore = (await stage.hits()).length;
  const started = await adminCall<{ id: string }>(page, 'POST', '/admin/v1/runs');
  expect(started.status).toBe(202);
  // Once the run has fetched two feeds, the store stage is saving between sources.
  await expect.poll(async () => (await stage.hits()).slice(hitsBefore).filter((hit) => !hit.path.endsWith('robots.txt')).length, { timeout: 30_000, intervals: [100] }).toBeGreaterThanOrEqual(2);
  // The connection that last wrote (its last statement a COMMIT: the worker saving between sources) is ended by the server.
  const [[cut, wrote]] = await stage.sql(`select pg_terminate_backend(pid), left(query, 6) from pg_stat_activity where pid = (select pid from pg_stat_activity where datname = current_database() and pid <> pg_backend_pid() and query ilike 'commit%' order by state_change desc limit 1)`);
  fact('connectionCut', { ended: cut === 't', lastStatement: wrote });
  let failed: RunView | null = null;
  await expect.poll(async () => {
    try { failed = await runFinished(page, started.body.id, 60_000); } catch { failed = null; }
    return failed?.outcome ?? 'unknown';
  }, { timeout: 90_000 }).not.toBe('unknown');
  fact('failedRun', { id: failed!.id, outcome: failed!.outcome });
  await expect.poll(async () => (await stage.mail()).length, { timeout: 30_000 }).toBeGreaterThan(seen);
  const afterFailure = (await stage.mail()).slice(seen);
  fact('failedMail', afterFailure.map(letter));
  seen += afterFailure.length;

  const failedLink = linkIn(afterFailure.at(-1)!, 'See the run:');
  await page.goto(failedLink);
  await expect(runs.detailMeta).toContainText(failed!.id);
  await shot(page, 'runs-failed');
  await detail(runs.detail.locator('.card').first(), 'card-failed', 10);
  await detail(runs.detail.locator('section[aria-labelledby="pipeline-title"]'), 'pipeline-failed', 10);
  fact('failedView', await runFacts(runs));
  fact('runsList', { titles: await text(runs.runTitles), words: await text(runs.runWords) });
  await shot(page, 'runs-list');
  await detail(runs.history, 'history', 8);

  // ── A run the worker is stopped in the middle of: recovered as interrupted when it starts ──
  const hitsBeforeStop = (await stage.hits()).length;
  const cutShort = await adminCall<{ id: string }>(page, 'POST', '/admin/v1/runs');
  expect(cutShort.status).toBe(202);
  // Once the run has fetched two feeds, the worker process is stopped (SIGTERM), then started again.
  await expect.poll(async () => (await stage.hits()).slice(hitsBeforeStop).filter((hit) => !hit.path.endsWith('robots.txt')).length, { timeout: 30_000, intervals: [100] }).toBeGreaterThanOrEqual(2);
  const stopped = await stage.process('worker', 'stop');
  const whileStopped = await adminGet<RunView>(page, `/admin/v1/runs/${cutShort.body.id}`);
  fact('stopped', { running: stopped.running, outcomeWhileStopped: whileStopped.outcome });
  await stage.process('worker', 'start');
  const interrupted = await runFinished(page, cutShort.body.id, 60_000);
  fact('interruptedRun', { id: interrupted.id, outcome: interrupted.outcome, failure_reason: interrupted['failure_reason'] ?? null, sources_ok: interrupted['sources_ok'], sources_failed: interrupted['sources_failed'] });
  await expect.poll(async () => (await stage.mail()).slice(seen).filter((m) => m.text.includes(interrupted.id)).length, { timeout: 30_000 }).toBeGreaterThan(0);
  const afterStop = (await stage.mail()).slice(seen);
  fact('interruptedMail', afterStop.map(letter));
  seen += afterStop.length;
  await page.goto(linkIn(afterStop.find((m) => m.text.includes(interrupted.id))!, 'See the run:'));
  await expect(runs.detailMeta).toContainText(interrupted.id);
  await shot(page, 'runs-interrupted');
  await detail(runs.detail.locator('.card').first(), 'card-interrupted', 10);
  await detail(runs.detail.locator('section[aria-labelledby="pipeline-title"]'), 'pipeline-interrupted', 10);
  fact('interruptedView', await runFacts(runs));

  // ── The daily digest, at 08:00 Toronto time ─────────────────────────────────────────────────
  const held = await adminGet<{ items: { title: string }[]; total?: number }>(page, '/admin/v1/articles?status=needs_review');
  fact('held', held.items.map((item) => item.title));
  const now = new Date((await stage.clock()).now);
  const moved = await stage.clock({ now: torontoTomorrowAt(now, 7, 59, 30) });
  fact('clock', { now: moved.now, toronto: new Date(moved.now).toLocaleString('en-CA', { timeZone: 'America/Toronto', dateStyle: 'medium', timeStyle: 'medium' }) });
  await stage.process('worker', 'restart');
  // The digest worker sleeps on the clock until 08:00; the mail arrives about 30 seconds later.
  await expect.poll(async () => (await stage.mail()).slice(seen).filter((m) => /need(s)? review/.test(m.subject)).length, { timeout: 120_000, intervals: [1000] }).toBeGreaterThan(0);
  const digest = (await stage.mail()).slice(seen).find((m) => /need(s)? review/.test(m.subject))!;
  fact('digest', letter(digest));
  fact('otherMailAfterMove', (await stage.mail()).slice(seen).filter((m) => m.subject !== digest.subject).map((m) => m.subject));
  await page.close();

  // A new window whose clock agrees with the stage's: the digest's link, and its run.
  const context = await browser.newContext({ baseURL: stage.web, viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, locale: 'en-CA', timezoneId: 'America/Toronto', colorScheme: 'light', reducedMotion: 'reduce' });
  const later = await context.newPage();
  await newTab(later);
  await followStageClock(later);
  await signIn(later, 'staff', '/');
  const review = linkIn(digest, 'Review them:');
  fact('reviewLink', review);
  await later.goto(review);
  const articles = new ArticlesPage(later);
  await expect(articles.rows).toHaveCount(held.items.length);
  await shot(later, 'articles-review');
  fact('reviewRows', await text(articles.rows));
  await expect.poll(async () => (await adminGet<{ items: { outcome: string }[] }>(later, '/admin/v1/runs?worker=alert_digest')).items[0]?.outcome ?? 'none', { timeout: 30_000 }).not.toMatch(/none|running/);
  const digestRuns = await adminGet<{ items: Record<string, unknown>[] }>(later, '/admin/v1/runs?worker=alert_digest');
  fact('digestRuns', digestRuns.items.map(({ id, trigger, outcome, started_at, finished_at }) => ({ id, trigger, outcome, started_at, finished_at })));
  const listed = await adminGet<{ items: { id: string; worker?: string }[] }>(later, '/admin/v1/runs');
  fact('runsScreenListsDigest', listed.items.some((run) => run.id === digestRuns.items[0]?.['id']));
  await context.close();
});
