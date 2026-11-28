import { expect, test, type Locator } from '@playwright/test';
import { EditSourceDialog } from '../../../frontend/e2e/page-objects/admin/edit-source.dialog';
import { RemoveSourceDialog } from '../../../frontend/e2e/page-objects/admin/remove-source.dialog';
import { SourcesPage } from '../../../frontend/e2e/page-objects/admin/sources.page';
import { addSource, collect, detail, detailAll, fact, frame, shot, signIn, stage, type Size } from '../../../tools/video-record/shots';

// Journey 17 · Staff maintains sources. Everything here is the real admin app on a recording
// stage: the nine stand-in sites (tools/video-record/stage/world.mjs) are added and collected once
// off camera, then the film's subject is done through the screen: the kind chips, a row's menu,
// Test fetch now, Edit source, a site that comes back, and Remove source with Undo.
const HOSTS = [
  'redeemedrun.example',
  'templefit.example',
  'covenantcycling.example',
  'shepherdstable.example',
  'faithfitnessweekly.example',
  'tcsn.example',
  'stbrendans.example',
  'harvesthoops.example',
  'lakeshorewellness.example',
];

const text = async (locator: Locator) => (await locator.innerText()).replace(/\s+/g, ' ').trim();

test('journey 17: staff maintains sources', async ({ page }) => {
  test.setTimeout(600_000);
  const sources = new SourcesPage(page);
  const edit = new EditSourceDialog(page);
  const remove = new RemoveSourceDialog(page);

  /** Every row as the table reads it. */
  const table = async () => {
    const count = await sources.rows.count();
    const rows = [];
    for (let i = 0; i < count; i++) {
      const row = sources.row(i);
      rows.push({
        name: await text(row.name),
        address: await text(row.address),
        health: await text(row.health),
        region: await text(row.region),
        articles: await text(row.articles),
        lastFetched: await text(row.lastFetched),
      });
    }
    return rows;
  };
  const rowOf = (name: string) => sources.rows.filter({ has: page.locator('.source .table__title', { hasText: name }) });
  const healthOf = async (name: string) => text(rowOf(name).locator('td.from-lg .health'));
  const openMenu = async (name: string) => {
    await rowOf(name).getByRole('button', { name: `Actions for ${name}` }).click();
    await expect(sources.menu).toBeVisible();
  };
  const toast = async () => ({ title: await text(sources.toastTitle), text: await text(sources.toastText) });
  const dismiss = async () => {
    await sources.toastDismiss.click();
    await expect(sources.toast).toHaveCount(0);
  };
  const testFetch = async (name: string, shotName: string) => {
    await openMenu(name);
    await sources.menuItem('Test fetch now').click();
    await expect(sources.toastTitle).toHaveText(`Tested ${name}`);
    await shot(page, shotName);
    await detail(sources.toast, `toast-${shotName}`, 12);
    const said = await toast();
    await dismiss();
    return said;
  };
  const counts = async () => (await stage.sql(`select count(*) filter (where "RemovedAt" is null), count(*) filter (where "RemovedAt" is not null) from "Sources"`))[0];

  // ── Off camera: staff signed in, the nine sites added and collected once ─────────────────
  await frame(page, 'XL');
  await signIn(page, 'staff', '/sources');
  await sources.heading.waitFor();
  for (const host of HOSTS) await addSource(page, host);
  const run = await collect(page);
  fact('run', { outcome: run.outcome, added: run['added'] ?? null });

  // ── The list: every health, failing first ───────────────────────────────────────────────
  await sources.open();
  await expect(sources.rows).toHaveCount(10);
  await shot(page, 'sources-all');
  fact('header', await text(sources.description));
  fact('caption', await text(sources.caption));
  fact('columns', await sources.columns.allInnerTexts());
  fact('rows', await table());
  fact('range', await text(sources.range));
  fact('chips', await sources.chips.allInnerTexts());
  await detail(sources.range.locator('..'), 'footer', 12);
  await detailAll([sources.rows.nth(0), sources.rows.nth(4)], 'rows-top', 8);
  await detail(sources.description, 'header', 12);

  // ── The kind chips ──────────────────────────────────────────────────────────────────────
  const kinds: Record<string, unknown> = {};
  await sources.chip('News query').click();
  await expect(sources.chip('News query')).toHaveAttribute('aria-pressed', 'true');
  await expect(sources.rows).toHaveCount(1);
  await shot(page, 'kind-news-query');
  kinds['News query'] = { url: sources.search(), rows: await sources.rows.count(), range: await text(sources.range), names: (await table()).map((row) => row.name) };
  await sources.chip('Eventbrite').click();
  await expect(sources.chip('Eventbrite')).toHaveAttribute('aria-pressed', 'true');
  await expect(sources.empty).toBeVisible();
  await shot(page, 'kind-eventbrite');
  await detail(sources.empty, 'empty-eventbrite', 12);
  kinds['Eventbrite'] = { url: sources.search(), title: await text(sources.emptyTitle), text: await text(sources.emptyText), actions: await sources.emptyAction.allInnerTexts() };
  await sources.chip('RSS').click();
  await expect(sources.chip('RSS')).toHaveAttribute('aria-pressed', 'true');
  await expect(sources.rows).toHaveCount(9);
  await shot(page, 'kind-rss');
  await detailAll([sources.chips.first(), sources.chips.last()], 'chips-rss', 12);
  kinds['RSS'] = { url: sources.search(), rows: await sources.rows.count(), range: await text(sources.range) };
  fact('kinds', kinds);
  await sources.chip('All').click();
  await expect(sources.rows).toHaveCount(10);

  // ── A row's menu ────────────────────────────────────────────────────────────────────────
  await openMenu('Redeemed Run Club');
  await shot(page, 'menu-open');
  await detailAll([sources.menu, rowOf('Redeemed Run Club').getByRole('button', { name: /^Actions for / })], 'menu', 12);
  fact('menu', { button: 'Actions for Redeemed Run Club', items: await sources.menuItems.allInnerTexts(), focused: await text(page.locator(':focus')) });
  await page.keyboard.press('Escape');
  await expect(sources.menu).toHaveCount(0);

  // ── Test fetch now, on a healthy and on a failing source ────────────────────────────────
  const hitsBefore = (await stage.hits()).length;
  const healthy = await testFetch('Redeemed Run Club', 'test-healthy');
  const failingBefore = await healthOf("St. Brendan's Parish Athletics");
  const failing = await testFetch("St. Brendan's Parish Athletics", 'test-failing');
  fact('testFetch', { healthy, failing, healthBefore: failingBefore, healthAfter: await healthOf("St. Brendan's Parish Athletics") });
  fact('testRequests', (await stage.hits()).slice(hitsBefore).map(({ host, path, status }) => `${host}${path} ${status}`));

  // ── Edit source: a failing source, its organisation named as it publishes it ───────────
  await openMenu('Harvest Hoops League');
  await sources.menuItem('Edit source').click();
  await expect(edit.title).toBeVisible();
  await shot(page, 'edit-open');
  const opened = {
    title: await text(edit.title),
    description: await text(edit.description),
    alertTitle: await text(edit.lastFetchTitle),
    alert: await text(edit.lastFetch),
    url: await edit.url.inputValue(),
    organisation: await edit.organisation.inputValue(),
    region: await edit.region.locator('option:checked').innerText(),
  };
  await edit.organisation.fill('Harvest Hoops League Pickering');
  await shot(page, 'edit-filled');
  await edit.submit.click();
  await expect(edit.root).toHaveCount(0);
  await expect(sources.toastTitle).toHaveText('Source saved');
  await expect(rowOf('Harvest Hoops League Pickering')).toHaveCount(1);
  await shot(page, 'edit-saved');
  await detail(sources.toast, 'toast-saved', 12);
  await detail(rowOf('Harvest Hoops League Pickering'), 'row-edited', 8);
  const [[org, region]] = await stage.sql(`select "OrganizationName", "RegionSlug" from "Sources" where "NormalizedAddress" = 'https://harvesthoops.example/feed'`);
  fact('edit', {
    opened,
    saved: await toast(),
    row: (await table()).find((row) => row.name === 'Harvest Hoops League Pickering'),
    stored: { organization: org, region },
  });
  await dismiss();

  // ── A site comes back ───────────────────────────────────────────────────────────────────
  await stage.site('stbrendans.example', { mode: 'ok' });
  const back = await testFetch("St. Brendan's Parish Athletics", 'test-back');
  const backHealth = await healthOf("St. Brendan's Parish Athletics");
  // The next run fetches it, off camera: its health follows the fetch (L2-004 AC4).
  const second = await collect(page);
  await sources.open();
  await expect(sources.rows).toHaveCount(10);
  await shot(page, 'sources-after-run');
  const brendan = (await table()).find((row) => row.name === "St. Brendan's Parish Athletics");
  await detail(rowOf("St. Brendan's Parish Athletics"), 'row-back', 8);
  fact('back', { test: back, healthAfterTest: backHealth, run: second.outcome, row: brendan, header: await text(sources.description) });

  // ── Remove source, then Undo ────────────────────────────────────────────────────────────
  const name = 'Temple Fit Studio';
  const [[templeId]] = await stage.sql(`select "PublicId" from "Sources" where "OrganizationName" = '${name}'`);
  const stays = async () => Number((await stage.sql(`select count(*) from "ArticleProvenance" p join "Sources" s on s."Id" = p."SourceId" where s."PublicId" = '${templeId}'`))[0][0]);
  const before = { header: await text(sources.description), rows: await sources.rows.count(), range: await text(sources.range), sources: await counts(), articles: await stays() };
  await openMenu(name);
  await sources.menuItem('Remove source').click();
  await expect(remove.title).toBeVisible();
  await shot(page, 'remove-open');
  await detail(remove.root, 'remove-dialog', 12);
  const asked = { title: await text(remove.title), description: await text(remove.description), text: await text(remove.text), focused: await text(page.locator(':focus')), confirm: await text(remove.confirm) };
  await remove.confirm.click();
  await expect(remove.root).toHaveCount(0);
  await expect(sources.toastTitle).toHaveText('Source removed');
  await expect(sources.rows).toHaveCount(9);
  await shot(page, 'removed');
  await detail(sources.toast, 'toast-removed', 12);
  const [[removedAt]] = await stage.sql(`select coalesce("RemovedAt"::text, 'null') from "Sources" where "PublicId" = '${templeId}'`);
  const gone = { toast: await toast(), action: await text(sources.toastAction), header: await text(sources.description), rows: await sources.rows.count(), range: await text(sources.range), listed: await rowOf(name).count(), sources: await counts(), removedAt: removedAt !== 'null', articles: await stays() };
  await sources.toastAction.click();
  await expect(rowOf(name)).toHaveCount(1);
  await expect(sources.rows).toHaveCount(10);
  await shot(page, 'restored');
  await detail(rowOf(name), 'row-restored', 8);
  const [[restoredAt]] = await stage.sql(`select coalesce("RemovedAt"::text, 'null') from "Sources" where "PublicId" = '${templeId}'`);
  const restored = { header: await text(sources.description), rows: await sources.rows.count(), range: await text(sources.range), sources: await counts(), removedAt: restoredAt, articles: await stays(), toasts: await sources.toast.count(), row: (await table()).find((row) => row.name === name) };
  fact('remove', { id: templeId, before, asked, gone, restored });

  // ── Sources at four widths ──────────────────────────────────────────────────────────────
  for (const size of ['XS', 'M', 'L', 'XL'] as Size[]) {
    await frame(page, size);
    await sources.open();
    await expect(sources.rows).toHaveCount(10);
    await shot(page, `sources-${size.toLowerCase()}`);
  }
  fact('scroll', await page.evaluate(() => document.documentElement.scrollWidth));
});
