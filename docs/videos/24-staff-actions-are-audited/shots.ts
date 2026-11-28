import { expect, test, type Locator, type Page } from '@playwright/test';
import { AddSourceDialog } from '../../../frontend/e2e/page-objects/admin/add-source.dialog';
import { ApiPage } from '../../../frontend/e2e/page-objects/admin/api.page';
import { ArticlesPage } from '../../../frontend/e2e/page-objects/admin/articles.page';
import { EditSourceDialog } from '../../../frontend/e2e/page-objects/admin/edit-source.dialog';
import { NewApiKeyDialog } from '../../../frontend/e2e/page-objects/admin/new-api-key.dialog';
import { RemoveSourceDialog } from '../../../frontend/e2e/page-objects/admin/remove-source.dialog';
import { RevokeApiKeyDialog } from '../../../frontend/e2e/page-objects/admin/revoke-api-key.dialog';
import { RunsPage } from '../../../frontend/e2e/page-objects/admin/runs.page';
import { SettingsPage } from '../../../frontend/e2e/page-objects/admin/settings.page';
import { SourcesPage } from '../../../frontend/e2e/page-objects/admin/sources.page';
import { addSource, adminCall, detail, fact, frame, runFinished, shot, signIn, stage } from '../../../tools/video-record/shots';

// Journey 24 · Staff actions are audited. Everything here is the real admin app on a recording
// stage. Each staff action the film is about is done through its screen: a source added and edited
// in the Sources dialogs, a collection started with Run now, a held article published, an issue
// muted, the alert address saved on Settings, a key created and revoked on API, a source removed.
// Keryx has no audit screen and no audit endpoint: the trail is the AuditEntries table, so after
// each action the film reads its newest rows from the stage's database, as an operator would.
// Off camera: three more sources added through the admin API with the same session (their entries
// are real, and the film shows them as what they are).
const FEED = 'https://redeemedrun.example/feed';
const HELD = 'Why strength training belongs in your faith routine';
const LAKESHORE = '“Source blocked Keryx” for Lakeshore Wellness Collective';
const ALERTS_TO = 'alerts@keryx.example';
const PRODUCT = 'Christian Fitness';

const words = (text: string) => text.replace(/\s+/g, ' ').trim();
const text = async (locator: Locator) => words(await locator.innerText());

interface Entry { id: number; subject: string; name: string; action: string; target: string; fields: string; at: string }

/** Every audit entry after `after`, oldest first, with the staff list's name for its subject. */
async function entries(after = 0): Promise<Entry[]> {
  const rows = await stage.sql(`select a."Id", a."SubjectId", coalesce(m."Name", ''), a."Action", a."TargetId", a."ChangedFields",
    to_char(a."OccurredAt" at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')
    from "AuditEntries" a left join "StaffMembers" m on m."SubjectId" = a."SubjectId" where a."Id" > ${after} order by a."Id"`);
  return rows.map(([id, subject, name, action, target, fields, at]) => ({ id: Number(id), subject, name, action, target, fields, at }));
}
const lastId = async () => Number((await stage.sql(`select coalesce(max("Id"), 0) from "AuditEntries"`))[0][0]);
const count = async (table: string, where = 'true') => Number((await stage.sql(`select count(*) from "${table}" where ${where}`))[0][0]);

/** Clicks `button` and returns the admin request it sent and the status the API answered. */
async function press(page: Page, button: Locator, method: string, path: RegExp) {
  const [response] = await Promise.all([
    page.waitForResponse((answer) => answer.request().method() === method && path.test(new URL(answer.url()).pathname)),
    button.click(),
  ]);
  return { request: `${method} ${new URL(response.url()).pathname}`, status: response.status(), body: await response.json().catch(() => null) };
}

test('journey 24: staff actions are audited', async ({ page }) => {
  test.setTimeout(600_000);
  const sources = new SourcesPage(page);
  const add = new AddSourceDialog(page);
  const edit = new EditSourceDialog(page);
  const remove = new RemoveSourceDialog(page);
  const runs = new RunsPage(page);
  const articles = new ArticlesPage(page);
  const settings = new SettingsPage(page);
  const api = new ApiPage(page);
  const newKey = new NewApiKeyDialog(page);
  const revoke = new RevokeApiKeyDialog(page);
  const rowOf = (name: string) => sources.rows.filter({ has: page.locator('.source .table__title', { hasText: name }) });
  const openMenu = async (name: string) => {
    await rowOf(name).getByRole('button', { name: `Actions for ${name}` }).click();
    await expect(sources.menu).toBeVisible();
  };
  const dismiss = async (toast: Locator) => {
    await toast.getByRole('button', { name: 'Dismiss' }).click();
    await expect(toast).toHaveCount(0);
  };
  const log: Record<string, unknown> = {};
  /** The entries an action wrote: every row after the mark taken before it. */
  const wrote = async (name: string, mark: number, extra: Record<string, unknown> = {}) => {
    const rows = await entries(mark);
    log[name] = { ...extra, entries: rows };
    fact('actions', log);
    return rows;
  };

  // ── The table, before anything is done ───────────────────────────────────────────────────
  await frame(page, 'XL');
  await signIn(page, 'staff', '/sources');
  await sources.heading.waitFor();
  fact('columns', (await stage.sql(`select column_name, data_type from information_schema.columns where table_name = 'AuditEntries' order by ordinal_position`)).map(([name, type]) => ({ name, type })));
  fact('atStart', await count('AuditEntries'));
  fact('staff', (await stage.sql(`select "SubjectId", "Name", "Role" from "StaffMembers"`)).map(([subject, name, role]) => ({ subject, name, role })));

  // ── 1. Add a source, in the Sources dialog ───────────────────────────────────────────────
  await expect(sources.rows).toHaveCount(1);
  let mark = await lastId();
  await sources.addSource.click();
  await expect(add.title).toBeVisible();
  await add.url.fill(FEED);
  await add.organisation.focus();
  await expect(add.hint).not.toContainText(/Paste a URL|runs once/);
  await add.organisation.fill('Redeemed Run Club');
  await add.region.selectOption({ label: 'Toronto' });
  await shot(page, 'add-filled');
  const added = await press(page, add.submit, 'POST', /^\/admin\/v1\/sources$/);
  await expect(sources.toast).toBeVisible();
  await expect(sources.rows).toHaveCount(2);
  await shot(page, 'added');
  await detail(sources.toast, 'toast-added', 12);
  const redeemedId = (added.body as { id: string }).id;
  await wrote('add', mark, { request: added.request, status: added.status, id: redeemedId, toast: await text(sources.toastTitle) });
  await dismiss(sources.toast);

  // ── A refused add: the same feed again, 409, and no entry ───────────────────────────────
  mark = await lastId();
  const sourcesBefore = await count('Sources');
  await sources.addSource.click();
  await expect(add.title).toBeVisible();
  await add.url.fill('HTTPS://RedeemedRun.example/feed/');
  await add.organisation.fill('Redeemed Run Club');
  await add.region.selectOption({ label: 'Toronto' });
  const refused = await press(page, add.submit, 'POST', /^\/admin\/v1\/sources$/);
  await expect(add.urlError).toBeVisible();
  await shot(page, 'refused');
  await detail(add.urlError, 'error-duplicate', 14);
  await wrote('refused', mark, { request: refused.request, status: refused.status, code: (refused.body as { code?: string })?.code ?? null, says: await text(add.urlError), sourcesBefore, sourcesAfter: await count('Sources') });
  await add.cancel.click();
  await expect(add.root).toHaveCount(0);

  // ── 2. Edit it, in the Edit source dialog ────────────────────────────────────────────────
  mark = await lastId();
  await openMenu('Redeemed Run Club');
  await sources.menuItem('Edit source').click();
  await expect(edit.title).toBeVisible();
  await edit.organisation.fill('Redeemed Run Club Toronto');
  await shot(page, 'edit-filled');
  const edited = await press(page, edit.submit, 'PUT', /^\/admin\/v1\/sources\//);
  await expect(edit.root).toHaveCount(0);
  await expect(sources.toastTitle).toHaveText('Source saved');
  await shot(page, 'edited');
  await detail(sources.toast, 'toast-edited', 12);
  await wrote('edit', mark, { request: edited.request, status: edited.status, toast: await text(sources.toastTitle) });
  await dismiss(sources.toast);

  // ── Off camera: three more sources, added with the same session through the admin API ───
  mark = await lastId();
  for (const host of ['templefit.example', 'faithfitnessweekly.example', 'lakeshorewellness.example']) await addSource(page, host);
  await wrote('setup', mark);

  // ── 3. Run now, on Runs ──────────────────────────────────────────────────────────────────
  await runs.open();
  await expect(runs.runNow).toBeVisible();
  mark = await lastId();
  const started = await press(page, runs.runNow, 'POST', /^\/admin\/v1\/runs$/);
  const runId = (started.body as { id: string }).id;
  await shot(page, 'run-started');
  const run = await runFinished(page, runId);
  await wrote('run', mark, { request: started.request, status: started.status, id: runId, outcome: run.outcome, added: run['added'], held: run['held'] });

  // ── 4. Publish a held article, on Articles ───────────────────────────────────────────────
  await articles.open();
  await articles.tab('Needs review').click();
  await expect(articles.tab('Needs review')).toHaveAttribute('aria-selected', 'true');
  await articles.rows.filter({ hasText: HELD }).getByRole('link').click();
  await expect(articles.panelStatus).toHaveText('Needs review');
  const articleId = articles.query().get('article')!;
  mark = await lastId();
  const published = await press(page, articles.publish, 'POST', /\/publish$/);
  await expect(articles.panelStatus).toHaveText('Published');
  await expect(articles.toast).toBeVisible();
  await shot(page, 'published');
  await detail(articles.toast, 'toast-published', 12);
  await wrote('publish', mark, { request: published.request, status: published.status, id: articleId, title: HELD, toast: await text(articles.toastTitle) });

  // ── 5. Mute an issue, on Runs ────────────────────────────────────────────────────────────
  await runs.open(`?run=${runId}`);
  await expect(runs.detailMeta).toContainText(runId);
  await runs.detail.locator('section[aria-labelledby="issues-title"]').scrollIntoViewIfNeeded();
  mark = await lastId();
  const muted = await press(page, runs.issueMute(LAKESHORE), 'POST', /\/mute$/);
  await expect(runs.issueUnmute(LAKESHORE)).toBeFocused();
  await expect(runs.toastTitle).toBeVisible();
  await shot(page, 'muted');
  await detail(runs.issues.filter({ hasText: 'Lakeshore Wellness Collective' }), 'row-muted', 10);
  await wrote('mute', mark, { request: muted.request, status: muted.status, toast: await text(runs.toastTitle) });

  // ── 6. Save settings: the alert address and the failure streak ──────────────────────────
  await settings.open();
  await expect(settings.alertEmail).toBeVisible();
  const streakBefore = await settings.alertStreak.inputValue();
  await settings.alertEmail.fill(ALERTS_TO);
  await settings.alertStreak.fill('5');
  await settings.alertEmail.scrollIntoViewIfNeeded();
  await shot(page, 'settings-dirty');
  mark = await lastId();
  const saved = await press(page, settings.save, 'PUT', /^\/admin\/v1\/settings$/);
  await expect(settings.viewRuns).toBeVisible();
  await shot(page, 'settings-saved');
  await detail(settings.saveBar, 'saved-bar', 0);
  const savedBody = saved.body as Record<string, unknown>;
  await wrote('settings', mark, { request: saved.request, status: saved.status, alert_email: savedBody['alert_email'], alert_failure_streak: savedBody['alert_failure_streak'], streakBefore, bar: await text(settings.saveBarText) });

  // ── 7. Create a key, on API ──────────────────────────────────────────────────────────────
  await api.open();
  mark = await lastId();
  await api.newKey.click();
  await expect(newKey.root).toBeVisible();
  await newKey.name.fill(PRODUCT);
  await newKey.scope('articles:read').check();
  await shot(page, 'key-filled');
  const created = await press(page, newKey.submit, 'POST', /^\/admin\/v1\/api-clients$/);
  await expect(api.callout).toBeVisible();
  const key = (await api.key.innerText()).trim();
  // The key itself is never pictured: the close-up is the product's row, which shows only its first characters.
  await detail(api.row(PRODUCT), 'row-created', 8);
  const clientId = (created.body as { client: { id: string } }).client.id;
  await wrote('create', mark, { request: created.request, status: created.status, id: clientId, prefix: key.slice(0, 12), callout: await text(api.calloutTitle) });

  // ── 8. Revoke it ─────────────────────────────────────────────────────────────────────────
  // The screen opened again: the one-time callout with the whole key is gone.
  await api.open();
  await expect(api.callout).toHaveCount(0);
  mark = await lastId();
  await api.revoke(PRODUCT).click();
  await expect(revoke.root).toBeVisible();
  await shot(page, 'revoke-open');
  const revoked = await press(page, revoke.confirm, 'POST', /\/revoke$/);
  await expect(revoke.container).toHaveCount(0);
  await expect(api.badge(PRODUCT).filter({ hasText: 'Revoked' })).toBeVisible();
  await shot(page, 'revoked');
  await detail(api.row(PRODUCT), 'row-revoked', 8);
  await wrote('revoke', mark, { request: revoked.request, status: revoked.status, badges: (await api.badge(PRODUCT).allInnerTexts()).map(words) });

  // ── 9. Remove a source, in its dialog ────────────────────────────────────────────────────
  await sources.open();
  await expect(sources.rows).toHaveCount(5);
  mark = await lastId();
  await openMenu('Temple Fit Studio');
  await sources.menuItem('Remove source').click();
  await expect(remove.title).toBeVisible();
  await shot(page, 'remove-open');
  const removed = await press(page, remove.confirm, 'DELETE', /^\/admin\/v1\/sources\//);
  await expect(remove.root).toHaveCount(0);
  await expect(sources.toastTitle).toHaveText('Source removed');
  await shot(page, 'removed');
  await detail(sources.toast, 'toast-removed', 12);
  await wrote('remove', mark, { request: removed.request, status: removed.status, toast: await text(sources.toastTitle) });
  await dismiss(sources.toast);

  // ── The whole trail, and what is not in it ───────────────────────────────────────────────
  const all = await entries();
  fact('trail', all);
  const rowText = (await stage.sql(`select row_to_json(a)::text from "AuditEntries" a`)).map(([json]) => json).join('\n');
  fact('notIn', {
    rows: all.length,
    keyPrefix: rowText.includes(key.slice(0, 12)),
    kxAnything: rowText.includes('kx_'),
    alertAddress: rowText.includes(ALERTS_TO),
    atSign: rowText.includes('@'),
    name: rowText.includes('Miriam'),
    feedText: rowText.includes('redeemedrun'),
  });
  fact('subjects', [...new Set(all.map((entry) => entry.subject))]);
  // The settings entry as the row stores it, its time written out in UTC.
  const sample = (await stage.sql(`select row_to_json(a)::text from (select "Id", "SubjectId", "Action", "TargetId", "ChangedFields",
    to_char("OccurredAt" at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as "OccurredAt" from "AuditEntries" where "Action" = 'settings_saved') a`))[0][0];
  fact('settingsRow', JSON.parse(sample));
});
