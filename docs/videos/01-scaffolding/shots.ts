import { expect, test } from '@playwright/test';
import { OverviewPage } from '../../../frontend/e2e/page-objects/admin/overview.page';
import { SignInPage } from '../../../frontend/e2e/page-objects/admin/sign-in.page';
import { SourcesPage } from '../../../frontend/e2e/page-objects/admin/sources.page';
import { detail, detailAll, fact, frame, product, shot, signIn, stage } from '../../../tools/video-record/shots';

// Journey 1 · Scaffolding. Everything here is the real system on a recording stage
// (tools/video-record/): a PostgreSQL database made for this film, migrated and seeded by the
// product's own Keryx.Cli, the API and the worker started against it, and the admin app's
// production build in front of them. No screen is the subject; the film shows what the parts
// printed and answered, and the app's first screens as proof that it is alive.

/** EF Core logs its failed read of the history table that does not exist yet: two `fail:` blocks. */
const withoutHistoryProbe = (output: string) => {
  const lines = output.split('\n');
  const kept: string[] = [];
  let skipping = false;
  for (const line of lines) {
    if (/^(fail|info|warn|dbug|trce|crit): /.test(line)) skipping = line.startsWith('fail: ');
    else if (!/^\s/.test(line)) skipping = false;
    if (!skipping && line.trim()) kept.push(line.trimEnd());
  }
  return { kept, failBlocks: lines.filter((line) => line.startsWith('fail: ')).length };
};

const counts = async () => {
  const [[regions, categories, settings, sources]] = await stage.sql(
    `select (select count(*) from "Regions"), (select count(*) from "Categories"), (select count(*) from "Settings"), (select count(*) from "Sources")`,
  );
  return { regions: Number(regions), categories: Number(categories), settings: Number(settings), sources: Number(sources) };
};

test('journey 1: scaffolding', async ({ page }) => {
  // What Keryx.Cli migrate and seed printed when the stage made this film's database.
  const setup = withoutHistoryProbe(stage.setup);
  fact('setup', setup.kept);
  fact('setupFailBlocks', setup.failBlocks);
  fact('setupFailCategories', [...new Set(stage.setup.split('\n').filter((line) => line.startsWith('fail: ')).map((line) => line.slice(6).replace(/\[\d+\]$/, '').trim()))]);

  const [[applied, first, last]] = await stage.sql(
    `select count(*), min("MigrationId"), max("MigrationId") from "__EFMigrationsHistory"`,
  );
  fact('migrations', { applied: Number(applied), first, last });

  // Seed again, and migrate again: neither changes anything.
  const before = await counts();
  const seedAgain = (await stage.cli('seed')).split('\n').filter((line) => line.startsWith('Seed data'));
  const after = await counts();
  fact('seedAgain', { printed: seedAgain, before, after });
  const migrateAgain = withoutHistoryProbe(await stage.cli('migrate'));
  fact('migrateAgain', migrateAgain.kept.filter((line) => line.startsWith('Migrations applied')));
  const [[appliedAfter]] = await stage.sql(`select count(*) from "__EFMigrationsHistory"`);
  fact('migrationsAfter', Number(appliedAfter));
  const [[seeded, seededKind, seededRegion]] = await stage.sql(`select "OrganizationName", "Kind", "RegionSlug" from "Sources"`);
  fact('seededSource', { name: seeded, kind: seededKind, region: seededRegion });

  // Health: no credential, the status word alone.
  const answer = async (route: string) => {
    const a = await product(route);
    return { route, status: a.status, type: a.headers['content-type'], body: a.text };
  };
  fact('health', [await answer('/health/live'), await answer('/health/ready')]);

  // What the API and the worker logged about the schema as they started.
  const READY = 'The database is ready: its schema is at the version this build expects.';
  await expect.poll(async () => (await stage.log('worker')).includes(READY), { message: 'the worker logged that the database is ready' }).toBe(true);
  const said = async (name: 'api' | 'worker') => {
    const lines = (await stage.log(name)).split('\n');
    const i = lines.findIndex((line) => line.includes(READY));
    return { category: lines[i - 1]?.trim() ?? '', line: lines[i]?.trim() ?? '' };
  };
  fact('ready', { api: await said('api'), worker: await said('worker') });

  // Every endpoint needs a credential unless it says otherwise.
  const articles = await product('/v1/articles');
  fact('articlesNoKey', { status: articles.status, type: articles.headers['content-type'], body: articles.json });
  const me = await fetch(`${stage.web}/admin/v1/me`);
  const meText = await me.text();
  let meBody: unknown = meText;
  try { meBody = JSON.parse(meText); } catch { /* not JSON */ }
  fact('meSignedOut', { status: me.status, type: me.headers.get('content-type'), body: meBody });

  // The admin app: the sign-in screen, then, signed in, the first screens of a new database.
  await frame(page, 'XL');
  const signInPage = new SignInPage(page);
  await page.goto('/');
  await signInPage.heading.waitFor();
  fact('signInUrl', new URL(page.url()).pathname);
  fact('signIn', { heading: await signInPage.heading.innerText(), button: await signInPage.button.innerText() });
  await shot(page, 'sign-in');
  await detailAll([page.locator('svg').first(), signInPage.heading, page.getByText(/^The admin is for Keryx staff/), signInPage.button], 'sign-in-card', 28);

  await signIn(page, 'staff', '/');
  const overview = new OverviewPage(page);
  await expect(overview.heading).toBeVisible();
  // The seeded source exists but no run has happened yet, so Overview shows its empty state
  // in place of the run status, articles and issues (L2-046 AC2), its text naming the next step.
  await expect(overview.pageStateTitle).toHaveText('Nothing has been collected yet');
  await expect(overview.pageStateText).toContainText('The first run starts on schedule, or press Run now to start it.');
  await expect(overview.statusCard).toHaveCount(0);
  await expect(overview.latest).toHaveCount(0);
  await expect(overview.attention).toHaveCount(0);
  await shot(page, 'overview');
  await detail(overview.pageState, 'overview-empty', 12);
  fact('overview', {
    heading: await overview.heading.innerText(),
    description: await page.locator('.page-header__description').first().innerText(),
    title: await overview.pageStateTitle.innerText(),
    text: await overview.pageStateText.innerText(),
    actions: (await overview.pageStateActions.allInnerTexts()).map((text) => text.replace(/\s+/g, ' ').trim()),
    statusCards: await overview.statusCard.count(),
    latestSections: await overview.latest.count(),
    attentionSections: await overview.attention.count(),
  });

  const sources = new SourcesPage(page);
  await sources.open();
  await expect(sources.rows).toHaveCount(1);
  await shot(page, 'sources');
  await detail(sources.rows.first(), 'sources-row', 12);
  const row = sources.row(0);
  fact('sourcesRow', { name: await row.name.innerText(), address: await row.address.innerText(), region: await row.region.innerText() });
});
