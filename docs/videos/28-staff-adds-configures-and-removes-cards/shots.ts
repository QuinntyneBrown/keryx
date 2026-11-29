import { expect, test, type Page, type Response } from '@playwright/test';
import { CardDialog } from '../../../frontend/e2e/page-objects/admin/card.dialog';
import { DashboardsPage } from '../../../frontend/e2e/page-objects/admin/dashboards.page';
import { addSource, collect, detail, fact, frame, shot, signIn, stage, type Size } from '../../../tools/video-record/shots';

// Journey 28 · Staff adds, configures and removes cards. Everything here is the real admin app on
// a recording stage: each save is the app's own request to the real API with the dashboard's
// version in If-Match, and each card's data is read from the stage's database. The sources and
// the one collection that give the cards their data are set up off camera; adding, configuring
// and removing a card are done through the screen.
const HOSTS = ['redeemedrun.example', 'templefit.example', 'covenantcycling.example', 'shepherdstable.example', 'faithfitnessweekly.example',
  'tcsn.example', 'stbrendans.example', 'harvesthoops.example', 'lakeshorewellness.example'];

const words = (text: string) => text.replace(/\s+/g, ' ').trim();

interface Saved { method: string; path: string; ifMatch: string | null; status: number; etag: string | null; code: string | null }

/** Keeps every dashboard request the page sends and its answer: saves, and each card's data read. */
function watch(page: Page) {
  const saves: Saved[] = [];
  const reads: string[] = [];
  page.on('response', async (response: Response) => {
    const request = response.request();
    const url = new URL(request.url());
    if (!url.pathname.startsWith('/admin/v1/dashboards')) return;
    if (request.method() === 'GET') {
      const card = /\/cards\/([^/]+)\/data$/.exec(url.pathname);
      if (card) reads.push(card[1]);
      return;
    }
    let code: string | null = null;
    if (response.status() >= 400) code = (await response.json().catch(() => null))?.code ?? null;
    saves.push({ method: request.method(), path: url.pathname, ifMatch: (await request.allHeaders())['if-match'] ?? null, status: response.status(), etag: response.headers()['etag'] ?? null, code });
  });
  return { saves, reads };
}

/** Records every text the header's save status shows, in order, from now on. */
async function recordStatus(page: Page) {
  await page.evaluate(() => {
    const seen: string[] = [];
    (window as unknown as { kxStatus: string[] }).kxStatus = seen;
    const read = () => {
      const text = document.querySelector('main .page-header__heading [role="status"]')?.textContent?.trim() ?? '';
      if (text && seen.at(-1) !== text) seen.push(text);
    };
    read();
    new MutationObserver(read).observe(document.querySelector('main')!, { childList: true, subtree: true, characterData: true });
  });
}
const statusSeen = (page: Page) => page.evaluate(() => (window as unknown as { kxStatus: string[] }).kxStatus);

test('journey 28: staff adds, configures and removes cards', async ({ page }) => {
  test.setTimeout(300_000);
  const screen = new DashboardsPage(page);
  const dialog = new CardDialog(page);

  // ── Off camera: nine sources and one collection, so the cards have data ───────────────────
  await frame(page, 'XL');
  await signIn(page, 'staff', '/sources');
  for (const host of HOSTS) await addSource(page, host);
  const run = await collect(page);
  fact('run', { id: run.id, outcome: run.outcome, added: run['added'] });

  // ── The dashboard as it first opens ───────────────────────────────────────────────────────
  const { saves, reads } = watch(page);
  await screen.navLink.click();
  await expect(screen.cards).toHaveCount(9);
  await expect(screen.saveStatus).toHaveText('Saved');
  await expect(screen.cardSkeletons).toHaveCount(0);
  const dashboardPath = screen.path();
  await shot(page, 'dashboard');
  fact('dashboard', { path: dashboardPath, heading: await screen.heading.innerText(), titles: await screen.cardTitles.allInnerTexts(), sizes: await screen.sizes() });
  const [[version0]] = await stage.sql(`select "Version" from "Dashboards" limit 1`);
  fact('version0', version0);

  // ── Add card: the eight types, then a type's settings ─────────────────────────────────────
  await screen.addCard.click();
  await expect(dialog.title).toHaveText('Add a card');
  await expect(dialog.typeNames).toHaveCount(8);
  await shot(page, 'add-types');
  await detail(page.locator('.dialog__panel'), 'add-types-panel', 0);
  fact('addTypes', { title: await dialog.title.innerText(), description: await dialog.description.innerText(), names: await dialog.typeNames.allInnerTexts(), lines: await dialog.typeLines.allInnerTexts(), actions: await dialog.actions.allInnerTexts() });

  await dialog.type('Latest articles').check();
  await dialog.submit.click();
  await expect(dialog.title).toHaveText('Add a card · Latest articles');
  await expect(dialog.cardTitleHelp).toBeVisible();
  await shot(page, 'add-settings');
  await detail(page.locator('.dialog__panel'), 'add-settings-panel', 0);
  const settingLabels = (await dialog.labels.allInnerTexts()).map(words);
  const options: Record<string, string[]> = {};
  const values: Record<string, string> = {};
  for (const label of settingLabels.filter((l) => l !== 'Title')) {
    options[label] = await dialog.options(label);
    values[label] = await dialog.setting(label).evaluate((select: HTMLSelectElement) => select.selectedOptions[0]?.textContent?.trim() ?? '');
  }
  fact('addSettings', {
    title: await dialog.title.innerText(), description: await dialog.description.innerText(), labels: settingLabels, options, values,
    help: words(await dialog.cardTitleHelp.innerText()), sizes: (await dialog.sizeLabels.allInnerTexts()).map(words),
    checkedSize: await dialog.root.locator('input[name="card-size"]:checked').evaluate((input) => input.closest('.choice-card')?.textContent?.replace(/\s+/g, ' ').trim()),
    actions: await dialog.actions.allInnerTexts(),
  });

  await dialog.setting('Status').selectOption({ label: 'Needs review' });
  await dialog.size('Wide').check();
  await expect(dialog.cardTitleHelp).toContainText('Latest articles · Needs review');
  await shot(page, 'add-chosen');
  await detail(page.locator('.dialog__panel'), 'add-chosen-panel', 0);
  fact('addChosen', { help: words(await dialog.cardTitleHelp.innerText()) });
  for (const size of ['XS', 'M', 'L'] as Size[]) {
    await frame(page, size);
    await shot(page, `add-chosen-${size.toLowerCase()}`);
  }
  await frame(page, 'XL');

  // ── The card is added at the end, its heading focused ─────────────────────────────────────
  const readsBeforeAdd = reads.length;
  await dialog.submit.click();
  await expect(dialog.root).toHaveCount(0);
  await expect(screen.cards).toHaveCount(10);
  const addedTitle = 'Latest articles · Needs review';
  await expect(screen.cardTitles.last()).toHaveText(addedTitle);
  expect(await screen.focusedIsCardHeading()).toBe(true);
  await expect(screen.listCard(addedTitle).items.first()).toBeVisible();
  await expect(screen.saveStatus).toHaveText('Saved');
  await shot(page, 'added');
  await detail(screen.item(addedTitle), 'added-card', 14);
  fact('added', {
    focused: await screen.focusedText(), isHeading: await screen.focusedIsCardHeading(), count: await screen.cards.count(),
    last: await screen.cardTitles.last().innerText(), size: await screen.item(addedTitle).getAttribute('data-size'),
    items: (await screen.listCard(addedTitle).titles.allInnerTexts()).map(words), save: saves.at(-1), readsAfter: reads.slice(readsBeforeAdd),
  });

  // ── Configure card: Upcoming events, 7 days to 90 days ────────────────────────────────────
  const events7 = 'Upcoming events · 7 days';
  const events90 = 'Upcoming events · 90 days';
  await screen.reveal(events7);
  await expect(screen.cardSkeleton(events7)).toHaveCount(0);
  await screen.scrollToTop();
  await shot(page, 'before-configure');
  await detail(screen.item(events7), 'events7-card', 14);
  fact('before', { state: words(await screen.card(events7).locator('.dash-card__body').innerText()) });
  await screen.cardOptions(events7).click();
  await expect(screen.menuItems().first()).toHaveText('Configure…');
  await shot(page, 'card-menu');
  await detail(page.locator('.menu'), 'card-menu-panel', 10);
  fact('menu', (await screen.menuItems().allInnerTexts()).map(words));
  await screen.menuItem('Configure…').click();
  await expect(dialog.title).toHaveText(`Configure “${events7}”`);
  await shot(page, 'configure');
  await detail(page.locator('.dialog__panel'), 'configure-panel', 0);
  fact('configure', { title: await dialog.title.innerText(), description: await dialog.description.innerText(), actions: await dialog.actions.allInnerTexts() });
  await dialog.setting('Range').selectOption({ label: '90 days' });
  await expect(dialog.cardTitleHelp).toContainText(events90);
  await shot(page, 'configure-chosen');
  await detail(page.locator('.dialog__panel'), 'configure-chosen-panel', 0);
  const readsBeforeConfigure = reads.length;
  const cardIds = await screen.cards.evaluateAll((cards) => cards.map((card) => (card.getAttribute('aria-labelledby') ?? '').replace(/-title$/, '')));
  await dialog.submit.click();
  await expect(dialog.root).toHaveCount(0);
  await expect(screen.card(events90)).toBeVisible();
  await expect(screen.listCard(events90).items.first()).toBeVisible();
  await expect(screen.saveStatus).toHaveText('Saved');
  await shot(page, 'configured');
  await detail(screen.item(events90), 'events90-card', 14);
  const configuredId = cardIds[(await screen.cardTitles.allInnerTexts()).indexOf(events90)];
  fact('configured', {
    focused: await screen.focusedText(), items: (await screen.listCard(events90).titles.allInnerTexts()).map(words),
    metas: (await screen.listCard(events90).metas.allInnerTexts()).map(words), save: saves.at(-1),
    readsAfter: reads.slice(readsBeforeConfigure), cardId: configuredId, cards: cardIds.length,
  });

  // ── Remove, with Undo; the header reads Saving… then Saved ────────────────────────────────
  // The stage answers on loopback in a few milliseconds, faster than a screenshot. For the
  // pictures of "Saving…" only, the browser's own network emulation adds 1.5 s of latency to
  // every request (Chromium's DevTools protocol), as a slow connection would; the requests still
  // go to the real API, which answers them.
  await screen.scrollToTop();
  await recordStatus(page);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 1500, downloadThroughput: -1, uploadThroughput: -1 });
  const removed = 'New articles · 24 hours';
  const placeBefore = (await screen.cardTitles.allInnerTexts()).indexOf(removed);
  await screen.cardOptions(removed).click();
  await screen.menuItem('Remove').click();
  await expect(screen.card(removed)).toHaveCount(0);
  await expect(screen.toastTitle).toHaveText('Card removed');
  await expect(screen.saveStatus).toHaveText('Saving…');
  await shot(page, 'removed-saving');
  await detail(screen.toast, 'toast-removed', 12);
  await detail(page.locator('main .page-header__heading'), 'status-saving', 12);
  fact('removedFocus', await screen.focusedText());
  await expect(screen.saveStatus).toHaveText('Saved', { timeout: 30_000 });
  await detail(page.locator('main .page-header__heading'), 'status-saved', 12);
  fact('removed', { title: await screen.toastTitle.innerText(), text: await screen.toastText.innerText(), action: await screen.toastAction.innerText(), count: await screen.cards.count(), place: placeBefore + 1, save: saves.at(-1) });
  await screen.toastAction.click();
  await expect(screen.cards).toHaveCount(10, { timeout: 30_000 });
  await expect(screen.saveStatus).toHaveText('Saved', { timeout: 30_000 });
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await expect(screen.cardSkeletons).toHaveCount(0);
  await screen.scrollToTop();
  await shot(page, 'undone');
  fact('undone', { place: (await screen.cardTitles.allInnerTexts()).indexOf(removed) + 1, count: await screen.cards.count(), save: saves.at(-1), status: await statusSeen(page) });

  // ── Another tab changes the dashboard; this one is not overwritten ────────────────────────
  const other = await page.context().newPage();
  const otherScreen = new DashboardsPage(other);
  const otherWatch = watch(other);
  await other.goto(dashboardPath);
  await expect(otherScreen.cards).toHaveCount(10);
  await otherScreen.cardOptions('Needs review').click();
  await otherScreen.sizeChoice('Wide').click();
  await expect(otherScreen.saveStatus).toHaveText('Saved');
  await expect(otherScreen.item('Needs review')).toHaveAttribute('data-size', 'wide');
  await expect(otherScreen.cardSkeletons).toHaveCount(0);
  await shot(other, 'other-tab');
  await expect.poll(() => stage.sql(`select "Version" from "Dashboards" limit 1`)).not.toEqual([[String(saves.at(-1)?.etag ?? '').replace(/"/g, '')]]);
  fact('otherTab', otherWatch.saves);
  await other.close();

  await page.bringToFront();
  await screen.cardOptions('Collection').click();
  await screen.sizeChoice('Large').click();
  await expect(screen.conflictTitle).toHaveText('This dashboard changed in another tab');
  await screen.scrollToTop();
  await shot(page, 'conflict');
  await detail(screen.conflict, 'conflict-alert', 12);
  await frame(page, 'M');
  await detail(screen.conflict, 'conflict-alert-m', 12);
  await frame(page, 'XL');
  fact('conflict', { title: await screen.conflictTitle.innerText(), text: words(await screen.conflict.innerText()), save: saves.at(-1), needsReview: await screen.item('Needs review').getAttribute('data-size'), collection: await screen.item('Collection').getAttribute('data-size') });
  await screen.conflictReload.click();
  await expect(screen.conflict).toHaveCount(0);
  await expect(screen.item('Needs review')).toHaveAttribute('data-size', 'wide');
  await expect(screen.cardSkeletons).toHaveCount(0);
  await shot(page, 'reloaded');
  fact('reloaded', { needsReview: await screen.item('Needs review').getAttribute('data-size'), collection: await screen.item('Collection').getAttribute('data-size') });

  // ── What was saved, and what the audit kept ───────────────────────────────────────────────
  fact('saves', saves);
  fact('audit', await stage.sql(`select "Action", "TargetId", to_char("OccurredAt" at time zone 'UTC', 'HH24:MI:SS') from "AuditEntries" order by "Id"`));
  fact('versionNow', (await stage.sql(`select "Version" from "Dashboards" limit 1`))[0][0]);
});
