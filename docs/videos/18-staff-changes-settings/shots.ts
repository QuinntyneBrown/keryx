import { expect, test, type Locator } from '@playwright/test';
import { AddKeywordDialog } from '../../../frontend/e2e/page-objects/admin/add-keyword.dialog';
import { ArticlesPage } from '../../../frontend/e2e/page-objects/admin/articles.page';
import { LeaveSettingsDialog } from '../../../frontend/e2e/page-objects/admin/leave-settings.dialog';
import { RunsPage } from '../../../frontend/e2e/page-objects/admin/runs.page';
import { SettingsPage } from '../../../frontend/e2e/page-objects/admin/settings.page';
import { addSource, adminCall, adminGet, collect, detail, fact, frame, shot, signIn, type Size } from '../../../tools/video-record/shots';

// Journey 18 · Staff changes settings. Everything here is the real admin app on a recording
// stage: the settings are the stage database's seeded row, read and saved through the admin API
// by the screen itself. The change the film is about is made through the screen (a schedule
// choice, a word added through its dialog, the slider, the e-mail field, Save changes). Off
// camera: one stand-in site added and collected after the save, to show a setting taking effect,
// and one save made "elsewhere" through the admin API, to show a conflict.

const text = async (locator: Locator) => (await locator.innerText()).replace(/\s+/g, ' ').trim();
type Settings = Record<string, unknown> & { version: string };
const keep = (s: Settings) => Object.fromEntries(Object.entries(s).filter(([k]) => k !== 'version'));

test('journey 18: staff changes settings', async ({ page }) => {
  test.setTimeout(300_000);
  const settings = new SettingsPage(page);
  const keyword = new AddKeywordDialog(page);
  const leave = new LeaveSettingsDialog(page);
  const runs = new RunsPage(page);
  const articles = new ArticlesPage(page);
  const section = (name: string) => page.locator('main .settings-section', { has: page.locator('h2', { hasText: name }) });

  await frame(page, 'XL');
  await signIn(page, 'staff', '/runs');

  // ── Before: where the app reads the schedule ─────────────────────────────────────────────────
  await expect(runs.description).toContainText('Scheduled every');
  fact('runsBefore', await text(runs.description));
  await shot(page, 'runs-before');
  await detail(page.locator('main header.page-header'), 'runs-header-before', 14);

  const before = await adminGet<Settings>(page, '/admin/v1/settings');
  fact('before', keep(before));

  // ── Settings as it opens: five sections, then Account ────────────────────────────────────────
  await settings.navLink.click();
  await settings.heading.waitFor();
  await expect(settings.sectionHeadings.first()).toBeVisible();
  await shot(page, 'settings-open');
  fact('open', {
    heading: await text(settings.heading),
    description: await text(settings.description),
    sections: (await settings.sectionHeadings.allInnerTexts()).map((s) => s.trim()),
    options: (await settings.runEveryOptions.allInnerTexts()).map((s) => s.trim()),
    pressed: await text(settings.pressedOptions),
    schedule: await text(settings.scheduleLine),
    threshold: await text(settings.thresholdValue),
    thresholdHelp: await text(settings.thresholdHelp),
    exclusions: (await settings.chips('Excluded terms').allInnerTexts()).map((s) => s.trim()),
    switches: await settings.switches.evaluateAll((all) => all.map((el) => ({ label: el.closest('label')?.textContent?.trim() ?? '', checked: (el as HTMLInputElement).checked }))),
  });
  await detail(section('Schedule'), 'schedule-6', 0);

  // ── Schedule: every 3 hours ──────────────────────────────────────────────────────────────────
  await settings.option('3 hours').click();
  await expect(settings.option('3 hours')).toHaveAttribute('aria-pressed', 'true');
  await expect(settings.saveBar).toBeVisible();
  fact('scheduleChosen', { pressed: await text(settings.pressedOptions), schedule: await text(settings.scheduleLine), bar: await text(settings.saveBarText) });
  await detail(section('Schedule'), 'schedule-3', 0);
  await shot(page, 'dirty-schedule');

  // ── Relevance: an exclusion added through its dialog ─────────────────────────────────────────
  await section('Relevance').scrollIntoViewIfNeeded();
  await settings.addTo('Exclude').click();
  await expect(keyword.title).toBeVisible();
  await shot(page, 'keyword-open');
  fact('keywordDialog', { title: await text(keyword.title), description: await text(keyword.description), label: await text(keyword.label), help: await text(keyword.help), submit: await text(keyword.submit) });
  // A word already excluded is refused, ignoring case.
  await keyword.field.fill('Casino');
  await keyword.submit.click();
  await expect(keyword.error).toBeVisible();
  await detail(keyword.root.locator('.dialog__panel'), 'keyword-duplicate', 0);
  fact('keywordDuplicate', await text(keyword.error));
  await keyword.field.fill('bootcamp');
  await keyword.submit.click();
  await expect(keyword.root).toHaveCount(0);
  await expect(settings.newChips('Excluded terms')).toHaveText(['bootcamp']);
  fact('exclusionsDraft', (await settings.chips('Excluded terms').allInnerTexts()).map((s) => s.trim()));
  fact('focusAfterAdd', await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? ''));
  await detail(page.getByRole('list', { name: 'Excluded terms' }), 'exclusions-new', 14);

  // ── Relevance: the threshold, by the arrow keys ──────────────────────────────────────────────
  await settings.threshold.focus();
  await page.keyboard.press('ArrowRight');
  await expect(settings.thresholdValue).toHaveText('0.65');
  fact('threshold', { value: await text(settings.thresholdValue), help: await text(settings.thresholdHelp) });
  await detail(section('Relevance'), 'relevance', 0);

  // ── Alerts: an address that is not one, and a timeout of 0: nothing is sent ──────────────────
  const puts: string[] = [];
  page.on('request', (request) => {
    if (request.method() === 'PUT' && request.url().includes('/admin/v1/settings')) puts.push(request.url());
  });
  await settings.timeout.fill('0');
  await settings.alertEmail.fill('miriam.okafor@keryx');
  await settings.save.click();
  await expect(settings.summary).toBeVisible();
  await shot(page, 'invalid');
  await detail(settings.summary, 'invalid-summary', 12);
  await detail(settings.alertEmail.locator('xpath=ancestor::*[contains(@class, "field")][1]'), 'invalid-email', 12);
  await detail(settings.timeout.locator('xpath=ancestor::*[contains(@class, "field")][1]'), 'invalid-timeout', 12);
  await detail(settings.saveBar, 'invalid-bar', 0);
  fact('invalid', {
    title: await text(settings.summaryTitle),
    lines: (await settings.summaryLinks.allInnerTexts()).map((s) => s.trim()),
    timeout: await text(settings.fieldError(settings.timeout)),
    email: await text(settings.fieldError(settings.alertEmail)),
    bar: await text(settings.saveBarText),
    focusOnSummary: await settings.summary.evaluate((el) => el.contains(document.activeElement) || el === document.activeElement),
    requestsSent: puts.length,
  });
  // The server holds the same ranges: a request out of range is refused, field by field.
  const outOfRange = await adminCall<{ code: string; errors: Record<string, string[]> }>(page, 'PUT', '/admin/v1/settings', { ...before, timeout_seconds: 200, publish_threshold: 0.62 });
  fact('serverRefuses', { status: outOfRange.status, code: outOfRange.body.code, errors: outOfRange.body.errors });

  // ── Fixed, then saved ────────────────────────────────────────────────────────────────────────
  await settings.timeout.fill(String(before.timeout_seconds));
  await settings.alertEmail.fill('miriam.okafor@keryx.example');
  await section('Alerts').scrollIntoViewIfNeeded();
  // (The Alerts close-up is taken after the save: a fixed field keeps its message until the next Save.)
  await shot(page, 'dirty-ready');
  await detail(settings.saveBar, 'dirty-bar', 0);
  fact('dirtyBar', await text(settings.saveBarText));
  // Every schedule read the app sends from the save on (the shell's, Overview's and Runs' one store).
  const scheduleReads: string[] = [];
  page.on('request', (request) => {
    if (request.method() === 'GET' && request.url().includes('/admin/v1/overview/schedule')) scheduleReads.push(request.url());
  });
  const saving = page.waitForResponse((r) => r.request().method() === 'PUT' && r.url().endsWith('/admin/v1/settings'));
  await settings.save.click();
  const saved = await saving;
  await expect(settings.viewRuns).toBeVisible();
  await shot(page, 'saved');
  await detail(settings.saveBar, 'saved-bar', 0);
  await detail(section('Alerts'), 'alerts', 0);
  fact('saveResponse', saved.status());
  fact('savedBar', await text(settings.saveBarText));
  fact('savedNew', await settings.newChips('Excluded terms').count());
  const after = await adminGet<Settings>(page, '/admin/v1/settings');
  fact('after', keep(after));
  fact('changed', Object.keys(keep(after)).filter((k) => JSON.stringify(after[k]) !== JSON.stringify(before[k])));
  fact('versionChanged', after.version !== before.version);

  // ── After: Runs reads the new interval, in the same visit (L2-071 AC9) ─────────────────────
  // Opened from the confirmation's "View runs": no page load, so the document marked here is kept.
  await page.evaluate(() => document.documentElement.setAttribute('data-film-kept', ''));
  await settings.viewRuns.click();
  await expect(runs.heading).toHaveText('Runs');
  await expect(runs.description).toContainText('every 3 hours');
  fact('runsAfter', await text(runs.description));
  fact('sameVisit', await page.evaluate(() => document.documentElement.hasAttribute('data-film-kept')));
  fact('scheduleReads', scheduleReads.length);
  await shot(page, 'runs-after');
  await detail(page.locator('main header.page-header'), 'runs-header-after', 14);
  fact('schedule', await adminGet(page, '/admin/v1/overview/schedule'));

  // ── The new exclusion, in effect: Temple Fit Studio, added and collected off camera ──────────
  await addSource(page, 'templefit.example');
  const run = await collect(page);
  fact('run', Object.fromEntries(['outcome', 'added', 'held', 'off_topic', 'sources_ok'].map((k) => [k, run[k]])));
  const listed = await adminGet<{ items: { title: string; relevance: number; status: string }[] }>(page, '/admin/v1/articles?page_size=10');
  fact('articles', listed.items.map(({ title, relevance, status }) => ({ title, relevance, status })));
  await articles.open();
  await expect(articles.rows).toHaveCount(listed.items.length);
  await shot(page, 'articles');
  await detail(articles.table, 'articles-table', 8);
  const bootcamp = articles.rows.filter({ hasText: 'bootcamp' });
  await bootcamp.locator('.table__title').click();
  await expect(articles.detail).toBeVisible();
  await shot(page, 'article-bootcamp');
  await detail(articles.detail.locator('.dl'), 'bootcamp-facts', 14);
  fact('bootcamp', { status: await text(articles.panelStatus), terms: (await articles.panelTerms.allInnerTexts()).map((s) => s.trim()), values: (await articles.panelValues.allInnerTexts()).map((s) => s.replace(/\s+/g, ' ').trim()) });

  // ── Leaving with unsaved changes ─────────────────────────────────────────────────────────────
  await settings.open();
  await settings.switchNamed('Daily digest of held articles').click();
  await expect(settings.saveBar).toBeVisible();
  await settings.navigation.getByRole('link', { name: 'Overview' }).click();
  await expect(leave.stay).toBeFocused();
  await shot(page, 'leave');
  await detail(leave.root.locator('.dialog__panel'), 'leave-dialog', 0);
  fact('leave', { title: await text(leave.title), description: await text(leave.description), text: await text(leave.text), buttons: [await text(leave.stay), await text(leave.leave)] });
  await leave.stay.click();
  await expect(leave.root).toHaveCount(0);
  fact('stayed', { path: settings.path(), bar: await text(settings.saveBarText), digest: await settings.switchNamed('Daily digest of held articles').isChecked() });
  await settings.discard.click();
  await expect(settings.saveBar).toHaveCount(0);

  // ── A save over someone else's change ────────────────────────────────────────────────────────
  await settings.open();
  await expect(settings.retention).toBeVisible();
  const loaded = await adminGet<Settings>(page, '/admin/v1/settings');
  await settings.retention.fill('12');
  const elsewhere = await adminCall<Settings>(page, 'PUT', '/admin/v1/settings', { ...loaded, alert_failure_streak: 5 });
  fact('elsewhere', { status: elsewhere.status, alert_failure_streak: elsewhere.body.alert_failure_streak });
  const stale = page.waitForResponse((r) => r.request().method() === 'PUT' && r.url().endsWith('/admin/v1/settings'));
  await settings.save.click();
  const refused = await stale;
  await expect(settings.changed).toBeVisible();
  fact('conflict', { status: refused.status(), code: (await refused.json()).code, alert: await text(settings.changed), retentionStillOnScreen: await settings.retention.inputValue() });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await shot(page, 'conflict');
  await detail(settings.changed, 'conflict-alert', 12);
  const kept = await adminGet<Settings>(page, '/admin/v1/settings');
  fact('afterConflict', { retention_months: kept.retention_months, alert_failure_streak: kept.alert_failure_streak });
  await settings.reload.click();
  await expect(settings.changed).toHaveCount(0);
  fact('reloaded', { retention: await settings.retention.inputValue(), streak: await settings.alertStreak.inputValue() });

  // ── Settings at four widths ──────────────────────────────────────────────────────────────────
  for (const size of ['XS', 'M', 'L', 'XL'] as Size[]) {
    await frame(page, size);
    await settings.open();
    await expect(settings.runEvery).toBeVisible();
    await shot(page, `settings-${size.toLowerCase()}`);
  }
});
