import { createHash } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { ApiPage } from '../../../frontend/e2e/page-objects/admin/api.page';
import { NewApiKeyDialog } from '../../../frontend/e2e/page-objects/admin/new-api-key.dialog';
import { RevokeApiKeyDialog } from '../../../frontend/e2e/page-objects/admin/revoke-api-key.dialog';
import { addSource, adminCall, collect, detail, fact, frame, product, shot, signIn, stage, type Answer, type Size } from '../../../tools/video-record/shots';

// Journey 7 · Staff issues an API key. Everything here is the real admin app on a recording stage:
// the keys are made and revoked through the API screen and its two dialogs, and every call a
// product makes is a real request to the API's own address with the key read from the screen.
// A key lives only in this stage's throwaway database and both are revoked before the end; no key
// is ever a fact: only its first twelve characters and its length are.
const HOSTS = ['redeemedrun.example', 'templefit.example', 'covenantcycling.example'];
const PRODUCT = 'Christian Fitness';
const SECOND = 'Covenant Cycling site';
const words = (text: string) => text.replace(/\s+/g, ' ').trim();
/** What a product's call returned, as the film prints it: the request, the status and the code. */
const told = (route: string, answer: Answer, withKey: string) => ({
  request: `GET ${route}`,
  key: withKey,
  status: answer.status,
  code: answer.json?.code ?? null,
  ...(answer.json?.required_scope ? { required_scope: answer.json.required_scope } : {}),
  ...(answer.headers['www-authenticate'] ? { wwwAuthenticate: answer.headers['www-authenticate'] } : {}),
  ...(Array.isArray(answer.json?.data) ? { items: answer.json.data.length, titles: answer.json.data.map((a: { title: string }) => a.title) } : {}),
});

test('journey 7: staff issues an API key', async ({ page }) => {
  const api = new ApiPage(page);
  const dialog = new NewApiKeyDialog(page);
  const revoke = new RevokeApiKeyDialog(page);
  let creates = 0;
  page.on('request', (request) => {
    if (request.method() === 'POST' && new URL(request.url()).pathname === '/admin/v1/api-clients') creates++;
  });
  const panel = dialog.root.locator('.dialog__panel');

  // ── Off camera: three sources and one collection, so the articles endpoint has something ──
  await frame(page, 'XL');
  await signIn(page, 'staff', '/api');
  await api.heading.waitFor();
  for (const host of HOSTS) await addSource(page, host);
  const run = await collect(page);
  fact('run', { outcome: run.outcome, added: run['added'] });

  // ── The screen with no key yet ──────────────────────────────────────────────────────────
  await api.open();
  await expect(api.emptyTitle).toBeVisible();
  await shot(page, 'api-empty');
  await detail(api.empty, 'empty', 12);
  fact('empty', { title: await api.emptyTitle.innerText(), text: words(await api.emptyText.innerText()) });
  await detail(api.usage, 'base-url', 12);
  fact('baseUrl', words(await api.baseUrl.innerText()));

  // ── New API key: the dialog as it opens ─────────────────────────────────────────────────
  await api.newKey.click();
  await expect(dialog.root).toBeVisible();
  await shot(page, 'dialog-open');
  await detail(panel, 'panel-open', 0);
  fact('dialog', {
    title: words(await dialog.root.locator('.dialog__title').innerText()),
    description: words(await dialog.root.locator('.dialog__description').innerText()),
    nameLabel: await dialog.nameLabel.innerText(),
    nameHelp: words(await dialog.nameHelp.innerText()),
    scopes: await dialog.scopes.evaluateAll((boxes) => boxes.map((box) => (box as HTMLInputElement).value)),
    scopeTexts: (await dialog.scopeTexts.allInnerTexts()).map((text) => text.split('\n').map((part) => part.trim()).filter(Boolean)),
    note: words(await dialog.note.innerText()),
    submit: await dialog.submit.innerText(),
  });

  // Create key with nothing entered: nothing is sent, and both entries say why.
  await dialog.submit.click();
  await expect(dialog.nameError).toBeVisible();
  await expect(dialog.scopeError).toBeVisible();
  await shot(page, 'dialog-invalid');
  await detail(panel, 'panel-invalid', 0);
  fact('invalid', {
    name: words(await dialog.nameError.innerText()),
    scopes: words(await dialog.scopeError.innerText()),
    focused: await dialog.focusedId(),
    requestsSent: creates,
  });

  // The product and its scopes.
  await dialog.name.fill(PRODUCT);
  await dialog.scope('articles:read').check();
  await dialog.scope('events:read').check();
  await expect(dialog.nameError).toHaveCount(0);
  await shot(page, 'dialog-filled');
  await detail(panel, 'panel-filled', 0);

  // Create key: the callout shows the whole key, this once.
  await dialog.submit.click();
  await expect(dialog.container).toHaveCount(0);
  await expect(api.callout).toBeVisible();
  const key = (await api.key.innerText()).trim();
  await shot(page, 'key-created');
  await detail(api.callout, 'callout', 12);
  await detail(api.row(PRODUCT), 'row-new', 8);
  fact('created', {
    callout: words(await api.calloutTitle.innerText()),
    copy: await api.copy.innerText(),
    prefix: key.slice(0, 12),
    length: key.length,
    shape: /^kx_(live|test)_[A-Za-z0-9]{24}$/.test(key) ? `${key.slice(0, 8)} + 24 letters and digits` : 'unexpected',
    badge: await api.badge(PRODUCT).innerText(),
    scopes: await api.scopes(PRODUCT).allInnerTexts(),
    firstRow: await api.products.first().innerText(),
    requestsSent: creates,
  });

  // Copy.
  await api.copy.click();
  await expect(api.toastTitle).toBeVisible();
  await detail(api.toast, 'toast-copied', 0);
  fact('copied', words(await api.toastTitle.innerText()));

  // What the database keeps: the columns, the prefix and a hash; the key is in none of them.
  const columns = (await stage.sql(`select column_name from information_schema.columns where table_name = 'ApiClients' order by ordinal_position`)).map(([name]) => name);
  const rows = (await stage.sql(`select row_to_json(c)::text from "ApiClients" c`)).map(([json]) => json);
  const [[prefix, hash]] = await stage.sql(`select "KeyPrefix", "KeyHash" from "ApiClients" where "ProductName" = '${PRODUCT}'`);
  fact('stored', {
    columns,
    prefix,
    hash: `${hash.slice(0, 12)}…`,
    hashLength: hash.length,
    hashIsSha256OfTheKey: hash === createHash('sha256').update(key).digest('hex'),
    rowsHoldingTheKey: rows.filter((json) => json.includes(key)).length,
  });

  // After a reload the key is gone: the list shows its first twelve characters.
  await page.reload();
  await expect(api.products).toHaveCount(1);
  await expect(api.callout).toHaveCount(0);
  await shot(page, 'after-reload');
  await detail(api.row(PRODUCT), 'row-prefix', 8);
  fact('reloaded', {
    callouts: await api.callout.count(),
    keyCell: words(await api.row(PRODUCT).locator('td').nth(1).innerText()),
    keyInThePage: (await api.markup()).includes(key),
    keyKeptOutsideTheScreen: (await api.keptOutsideTheScreen()).includes(key),
  });

  // ── A product calls with the key ────────────────────────────────────────────────────────
  const shown = `${key.slice(0, 12)}…`;
  const calls: ReturnType<typeof told>[] = [];
  calls.push(told('/v1/articles?limit=2', await product('/v1/articles?limit=2', key), shown));
  // Two more reads with the same key, so the Revoke dialog has real requests to count.
  const more = [told('/v1/events', await product('/v1/events', key), shown), told('/v1/articles?limit=5', await product('/v1/articles?limit=5', key), shown)];

  // ── The same name again, then a second key with one scope ───────────────────────────────
  await api.newKey.click();
  await expect(dialog.root).toBeVisible();
  await dialog.name.fill(PRODUCT);
  await dialog.scope('articles:read').check();
  await dialog.submit.click();
  await expect(dialog.nameError).toBeVisible();
  await shot(page, 'dialog-taken');
  await detail(panel, 'panel-taken', 0);
  const taken = await adminCall<{ code: string }>(page, 'POST', '/admin/v1/api-clients', { product_name: PRODUCT, scopes: ['articles:read'] });
  fact('taken', { message: words(await dialog.nameError.innerText()), status: taken.status, code: taken.body?.code ?? null });

  await dialog.name.fill(SECOND);
  await dialog.submit.click();
  await expect(dialog.container).toHaveCount(0);
  await expect(api.callout).toBeVisible();
  const second = (await api.key.innerText()).trim();
  const secondShown = `${second.slice(0, 12)}…`;
  await expect(api.products).toHaveCount(2);
  await shot(page, 'second-created');
  fact('second', { prefix: second.slice(0, 12), length: second.length, scopes: await api.scopes(SECOND).allInnerTexts(), products: await api.products.allInnerTexts() });
  calls.push(told('/v1/articles?limit=2', await product('/v1/articles?limit=2', second), secondShown));
  calls.push(told('/v1/events', await product('/v1/events', second), secondShown));

  fact('more', more);

  // ── Revoke, through its dialog ──────────────────────────────────────────────────────────
  // The API saves usage on its own 60 s timer: this waits, polling the database, for the five
  // product requests above to be saved, so the screen's last-24-hours counts are real.
  const flushed = async () => Number((await stage.sql(`select coalesce(sum("Requests"), 0) from "ApiUsageHours"`))[0][0]);
  await expect.poll(flushed, { timeout: 90_000, intervals: [500] }).toBe(calls.length + more.length);
  const [[usedFirst]] = await stage.sql(`select coalesce(sum(h."Requests"), 0) from "ApiUsageHours" h join "ApiClients" c on c."Id" = h."ClientId" where c."ProductName" = '${PRODUCT}'`);
  await page.reload();
  await expect(api.products).toHaveCount(2);
  fact('usage', { requestsSaved: Number(usedFirst), cells: await api.usageCells(), products: await api.products.allInnerTexts() });
  await api.revoke(PRODUCT).click();
  await expect(revoke.root).toBeVisible();
  await expect(revoke.cancel).toBeFocused();
  await shot(page, 'revoke-open');
  await detail(revoke.panel, 'panel-revoke', 0);
  fact('revokeDialog', {
    title: words(await revoke.root.locator('.dialog__title').innerText()),
    description: words(await revoke.root.locator('.dialog__description').innerText()),
    body: words(await revoke.body.innerText()),
    confirm: await revoke.confirm.innerText(),
    focused: await revoke.cancel.innerText(),
  });
  await revoke.confirm.click();
  await expect(revoke.container).toHaveCount(0);
  await expect(api.toast).toBeVisible();
  await expect(api.badge(PRODUCT)).toHaveText('Revoked');
  await shot(page, 'revoked');
  await detail(api.toast, 'toast-revoked', 0);
  await detail(api.row(PRODUCT), 'row-revoked', 8);
  fact('revoked', {
    toastTitle: words(await api.toastTitle.innerText()),
    toastText: words(await api.toastText.innerText()),
    toastAction: await api.toastAction.allInnerTexts(),
    badge: await api.badge(PRODUCT).innerText(),
    revokeButtons: await api.revoke(PRODUCT).count(),
  });
  const [[revokedAt]] = await stage.sql(`select "RevokedAt" from "ApiClients" where "ProductName" = '${PRODUCT}'`);
  fact('revokedAtSet', Boolean(revokedAt));

  // The very next request with the revoked key, and one with none.
  calls.push(told('/v1/articles?limit=2', await product('/v1/articles?limit=2', key), shown));
  calls.push(told('/v1/articles?limit=2', await product('/v1/articles?limit=2'), 'none'));
  fact('calls', calls);

  // ── The screen at four widths, after a reload ───────────────────────────────────────────
  await page.reload();
  await expect(api.products).toHaveCount(2);
  for (const size of ['XS', 'M', 'L', 'XL'] as Size[]) {
    await frame(page, size);
    await expect(api.products.first()).toBeVisible();
    await shot(page, `api-${size.toLowerCase()}`);
  }
  await frame(page, 'XL');

  // Off camera: the second key is revoked too, so no key outlives the recording.
  const secondId = (await stage.sql(`select "PublicId" from "ApiClients" where "ProductName" = '${SECOND}'`))[0][0];
  const ended = await adminCall(page, 'POST', `/admin/v1/api-clients/${secondId}/revoke`);
  expect(ended.status).toBe(200);
  expect((await product('/v1/articles?limit=2', second)).status).toBe(401);
});
