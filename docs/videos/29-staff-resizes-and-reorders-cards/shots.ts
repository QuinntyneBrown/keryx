import { expect, test, type Page, type Response } from '@playwright/test';
import { DashboardsPage } from '../../../frontend/e2e/page-objects/admin/dashboards.page';
import { addSource, adminGet, collect, detail, fact, frame, shot, signIn, stage, type Size } from '../../../tools/video-record/shots';

// Journey 29 · Staff resizes and reorders cards. Everything here is the real admin app on a
// recording stage: each size and move is chosen in a card's menu or made with the mouse on the
// screen, and each save is the app's own request to the real API with the dashboard's version in
// If-Match. The sources and the one collection that give the cards their data are set up off
// camera. A second browser, signed in on its own, reads the layout as last saved.
const HOSTS = ['redeemedrun.example', 'templefit.example', 'covenantcycling.example', 'shepherdstable.example', 'faithfitnessweekly.example',
  'tcsn.example', 'stbrendans.example', 'harvesthoops.example', 'lakeshorewellness.example'];

const words = (text: string) => text.replace(/\s+/g, ' ').trim();

interface Saved { method: string; path: string; ifMatch: string | null; status: number; etag: string | null; sizes: string[] | null }

/** Keeps every dashboard save the page sends, its version, its answer and the sizes it sent. */
function watch(page: Page) {
  const saves: Saved[] = [];
  page.on('response', async (response: Response) => {
    const request = response.request();
    const url = new URL(request.url());
    if (!url.pathname.startsWith('/admin/v1/dashboards') || request.method() === 'GET') return;
    const body = request.postDataJSON() as { cards?: { id: string; size: string }[] } | null;
    saves.push({ method: request.method(), path: url.pathname, ifMatch: (await request.allHeaders())['if-match'] ?? null, status: response.status(),
      etag: response.headers()['etag'] ?? null, sizes: body?.cards?.map((card) => card.size) ?? null });
  });
  return saves;
}

/** The menu that is open: each item's name, whether it is checked and whether it is unavailable. */
async function menuState(page: Page) {
  return page.locator('.menu .menu__item').evaluateAll((items) => items.map((item) => ({
    name: item.textContent?.replace(/\s+/g, ' ').trim() ?? '',
    checked: item.getAttribute('aria-checked'),
    disabled: item.getAttribute('aria-disabled'),
  })));
}

async function layout(screen: DashboardsPage) {
  return { titles: await screen.cardTitles.allInnerTexts(), sizes: await screen.sizes() };
}

test('journey 29: staff resizes and reorders cards', async ({ page, browser }) => {
  test.setTimeout(300_000);
  const screen = new DashboardsPage(page);

  // ── Off camera: nine sources and one collection, so the cards have data ───────────────────
  await frame(page, 'XL');
  await signIn(page, 'staff', '/sources');
  for (const host of HOSTS) await addSource(page, host);
  await collect(page);

  // ── The dashboard as it first opens ───────────────────────────────────────────────────────
  const saves = watch(page);
  await screen.navLink.click();
  await expect(screen.cards).toHaveCount(9);
  await expect(screen.cardSkeletons).toHaveCount(0);
  const dashboardPath = screen.path();
  await shot(page, 'dashboard');
  await detail(screen.item('Next event'), 'event-large', 12);
  fact('first', { ...(await layout(screen)), path: dashboardPath, columns: await screen.columns() });
  const event = screen.eventCard('Next event');
  fact('eventLarge', { category: await event.category.innerText(), region: await event.region.innerText(), title: await event.title.innerText(),
    facts: (await event.facts.allInnerTexts()).map(words), organization: await event.organization.innerText(), firstSeen: await event.firstSeen.innerText(), link: words(await event.link.innerText()) });

  // ── Size from the card's menu, the current one checked ────────────────────────────────────
  const review = 'Needs review';
  await screen.cardOptions(review).click();
  await expect(screen.checkedSize()).toHaveText('Small');
  await shot(page, 'size-menu');
  await detail(page.locator('.menu'), 'size-menu-small', 10);
  fact('sizeMenu', await menuState(page));
  await screen.sizeChoice('Large').click();
  await expect(screen.item(review)).toHaveAttribute('data-size', 'large');
  await expect(screen.announcement).toHaveText(`${review} is now large`);
  await expect(screen.saveStatus).toHaveText('Saved');
  await expect(screen.cardSkeletons).toHaveCount(0);
  await shot(page, 'sized');
  fact('sized', { announcement: await screen.announcement.innerText(), save: saves.at(-1), ...(await layout(screen)) });
  await screen.cardOptions(review).click();
  await expect(screen.checkedSize()).toHaveText('Large');
  await detail(page.locator('.menu'), 'size-menu-large', 10);
  await screen.cardOptions(review).click();
  await expect(page.locator('.menu')).toHaveCount(0);

  // ── Edit layout: Done, grips and resize corners ───────────────────────────────────────────
  await screen.editLayout.click();
  await expect(screen.editLayout).toHaveText('Done');
  await expect(screen.editLayout).toHaveAttribute('aria-pressed', 'true');
  await expect(screen.grips).toHaveCount(9);
  await expect(screen.resizeCorners).toHaveCount(9);
  await shot(page, 'editing');
  await detail(page.locator('main .page-header__actions'), 'done-button', 10);
  await detail(screen.item('Collection'), 'card-handles', 12);
  fact('editing', { button: words(await screen.editLayout.innerText()), pressed: await screen.editLayout.getAttribute('aria-pressed'),
    grips: await screen.grips.count(), corners: await screen.resizeCorners.count(), notice: words(await screen.editNotice.innerText()),
    gripName: await screen.grips.first().getAttribute('aria-label'), cornerName: await screen.resizeCorners.first().getAttribute('aria-label') });

  // ── Move earlier, Move later ──────────────────────────────────────────────────────────────
  await screen.cardOptions('Next event').click();
  await expect(screen.menuItem('Move earlier')).toHaveAttribute('aria-disabled', 'true');
  await shot(page, 'menu-first');
  await detail(page.locator('.menu'), 'menu-first-panel', 10);
  fact('menuFirst', await menuState(page));
  await screen.menuItem('Move later').click();
  await expect(screen.cardTitles.nth(1)).toHaveText('Next event');
  await expect(screen.announcement).toHaveText('Next event moved to place 2 of 9');
  await expect(screen.saveStatus).toHaveText('Saved');
  await expect(screen.cardOptions('Next event')).toBeFocused();
  await expect(screen.cardSkeletons).toHaveCount(0);
  await shot(page, 'moved-later');
  fact('movedLater', { announcement: await screen.announcement.innerText(), focused: await screen.focusedName(), save: saves.at(-1), ...(await layout(screen)) });

  const live = 'Live collection';
  const livePlace = (await screen.cardTitles.allInnerTexts()).indexOf(live) + 1;
  await screen.cardOptions(live).click();
  await screen.menuItem('Move earlier').click();
  await expect(screen.announcement).toHaveText(`${live} moved to place ${livePlace - 1} of 9`);
  await expect(screen.saveStatus).toHaveText('Saved');
  await expect(screen.cardOptions(live)).toBeFocused();
  fact('movedEarlier', { from: livePlace, announcement: await screen.announcement.innerText(), focused: await screen.focusedName(), save: saves.at(-1), ...(await layout(screen)) });
  await screen.scrollToTop();

  // ── A pointer drag by the grip: Collection onto the first card ────────────────────────────
  const moving = 'Collection';
  const onto = (await screen.cardTitles.allInnerTexts())[0];
  const grip = await screen.card(moving).locator('.dash-card__grip').boundingBox();
  const targetBox = await screen.card(onto).boundingBox();
  if (!grip || !targetBox) throw new Error('The cards to drag are not on the screen.');
  const from = { x: grip.x + grip.width / 2, y: grip.y + grip.height / 2 };
  const to = { x: targetBox.x + targetBox.width / 2, y: targetBox.y + targetBox.height / 2 };
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + 10, from.y + 10, { steps: 2 });
  await page.mouse.move(to.x, to.y, { steps: 12 });
  await expect(screen.item(moving)).toHaveAttribute('data-dragging', '');
  await expect(screen.item(onto)).toHaveAttribute('data-drop-target', '');
  await shot(page, 'dragging');
  await page.mouse.move(to.x + 1, to.y + 1);
  await page.mouse.up();
  await expect(screen.cardTitles.first()).toHaveText(moving);
  await expect(screen.saveStatus).toHaveText('Saved');
  await expect(screen.cardSkeletons).toHaveCount(0);
  await shot(page, 'dropped');
  fact('dragged', { card: moving, onto, announcement: await screen.announcement.innerText(), save: saves.at(-1), ...(await layout(screen)) });

  // ── A corner drag: Next event, from large to the nearest size ─────────────────────────────
  await screen.pullCorner('Next event', 0.3, 0.3);
  await expect(screen.item('Next event')).toHaveAttribute('data-size', 'small');
  await shot(page, 'resizing');
  await screen.release();
  await expect(screen.announcement).toHaveText('Next event is now small');
  await expect(screen.saveStatus).toHaveText('Saved');
  await expect(screen.cardSkeletons).toHaveCount(0);
  await shot(page, 'resized');
  await detail(screen.item('Next event'), 'event-small', 12);
  fact('cornered', { announcement: await screen.announcement.innerText(), save: saves.at(-1), ...(await layout(screen)) });
  fact('eventSmall', { category: await event.category.innerText(), region: await event.region.innerText(), title: await event.title.innerText(),
    facts: (await event.facts.allInnerTexts()).map(words), organization: await event.organization.count(), link: await event.link.count() });

  // ── Escape ends edit mode ─────────────────────────────────────────────────────────────────
  await page.locator('body').click({ position: { x: 1300, y: 20 } }).catch(() => undefined);
  await screen.press('Escape');
  await expect(screen.editLayout).toHaveText('Edit layout');
  await expect(screen.grips).toHaveCount(0);
  fact('ended', { button: words(await screen.editLayout.innerText()), pressed: await screen.editLayout.getAttribute('aria-pressed') });

  // ── Five sizes in quick succession on one card: each saved in order ───────────────────────
  const quick = 'API requests · 24 hours';
  await screen.reveal(quick);
  const before = saves.length;
  for (const size of ['Wide', 'Tall', 'Large', 'Full width', 'Wide']) {
    await screen.cardOptions(quick).click();
    await screen.sizeChoice(size).click();
  }
  await expect(screen.saveStatus).toHaveText('Saved');
  await expect.poll(() => saves.length).toBe(before + 5);
  const id = dashboardPath.split('/').pop();
  const stored = await adminGet<{ version: number; cards: { size: string }[] }>(page, `/admin/v1/dashboards/${id}`);
  const shown = await layout(screen);
  fact('quick', { card: quick, saves: saves.slice(before).map(({ ifMatch, status, etag, sizes }) => ({ ifMatch, status, etag, size: sizes?.[shown.titles.indexOf(quick)] })),
    storedVersion: stored.version, storedSizes: stored.cards.map((card) => card.size), shownSizes: shown.sizes });

  // ── The layout again: after a reload, and in another browser ──────────────────────────────
  const saved = await layout(screen);
  await page.reload();
  await expect(screen.cards).toHaveCount(9);
  await expect(screen.cardSkeletons).toHaveCount(0);
  await screen.scrollToTop();
  await shot(page, 'reloaded');
  fact('reloaded', { ...(await layout(screen)), same: JSON.stringify(await layout(screen)) === JSON.stringify(saved) });

  const elsewhere = await browser.newContext({ baseURL: stage.web, viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, locale: 'en-CA', timezoneId: 'America/Toronto', reducedMotion: 'reduce' });
  const other = await elsewhere.newPage();
  const otherScreen = new DashboardsPage(other);
  await signIn(other, 'staff', '/dashboards');
  await expect(otherScreen.cards).toHaveCount(9);
  await expect(otherScreen.cardSkeletons).toHaveCount(0);
  await shot(other, 'other-browser');
  fact('otherBrowser', { ...(await layout(otherScreen)), same: JSON.stringify(await layout(otherScreen)) === JSON.stringify(saved) });
  await elsewhere.close();

  // ── Edit layout at four widths ────────────────────────────────────────────────────────────
  await screen.editLayout.click();
  await expect(screen.grips).toHaveCount(9);
  const columns: Record<string, number> = {};
  for (const size of ['XS', 'M', 'L', 'XL'] as Size[]) {
    await frame(page, size);
    await screen.scrollToTop();
    await expect(screen.cardSkeletons).toHaveCount(0);
    await shot(page, `editing-${size.toLowerCase()}`);
    columns[size] = await screen.columns();
  }
  fact('columns', columns);
  fact('saves', saves);
});
