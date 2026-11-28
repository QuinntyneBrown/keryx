import { expect, test, type Locator, type Page } from '@playwright/test';
import { ArticlesPage } from '../../../frontend/e2e/page-objects/admin/articles.page';
import { addSource, adminCall, adminGet, collect, detail, detailAll, fact, frame, issueKey, product, shot, signIn, SIZES, stage, type Size } from '../../../tools/video-record/shots';

// Journey 12 · Staff publishes or hides an article. Everything here is the real admin app on a
// recording stage: Publish, Hide from API and Undo are pressed on the Articles screen, and after
// each the film asks the API, as a consuming product does with its key, what it now serves.
const SITES = ['redeemedrun.example', 'templefit.example', 'faithfitnessweekly.example'];
// Two of Faith & Fitness Weekly's stories score 0.48, under the 0.60 threshold: held for review.
const HELD = 'Why strength training belongs in your faith routine';
const STILL_HELD = 'How one church built a wellness habit that lasts';
// One of Temple Fit Studio's, published by its score.
const SERVED = 'Nutrition night: meal prep for busy families';

interface AdminArticle { id: string; title: string; status: string; status_reason: string | null; decided_by: string; relevance: number; threshold: number; summary: string }
interface Problem { status: number; code: string; title?: string; detail?: string }

/** Notes, on the page's own clock, when a notification enters the page and when it leaves. It reads; it changes nothing. */
async function watchNotifications(page: Page): Promise<void> {
  await page.evaluate(() => {
    const log: { what: 'shown' | 'left'; at: number }[] = [];
    (window as unknown as { filmNotices: typeof log }).filmNotices = log;
    const toast = (node: Node) => node instanceof Element && (node.matches('.toast') || !!node.querySelector('.toast'));
    new MutationObserver((changes) => {
      for (const change of changes) {
        change.addedNodes.forEach((node) => { if (toast(node)) log.push({ what: 'shown', at: performance.now() }); });
        change.removedNodes.forEach((node) => { if (toast(node)) log.push({ what: 'left', at: performance.now() }); });
      }
    }).observe(document.body, { childList: true, subtree: true });
  });
}
const notifications = (page: Page) => page.evaluate(() => (window as unknown as { filmNotices: { what: 'shown' | 'left'; at: number }[] }).filmNotices);

test('journey 12: staff publishes or hides an article', async ({ page, browser }) => {
  const articles = new ArticlesPage(page);
  const words = (text: string) => text.replace(/\s+/g, ' ').trim();
  const tabs = async () => (await articles.tabs.allInnerTexts()).map(words);
  const tabStrip = (name: string) => detailAll([articles.tabs.first(), articles.tabs.last()], name, 14);
  const title = (name: string) => articles.rows.filter({ hasText: name }).getByRole('link');
  const read = async (from: Page, id: string) => {
    const { status, decided_by, status_reason, relevance, threshold, summary } = await adminGet<AdminArticle>(from, `/admin/v1/articles/${id}`);
    return { status, decided_by, status_reason, relevance, threshold, summary };
  };
  const panel = async () => ({
    id: words(await articles.panelId.innerText()),
    status: words(await articles.panelStatus.innerText()),
    actions: (await articles.panelActions.allInnerTexts()).map(words),
    alert: (await articles.panelAlert.count()) ? words(await articles.panelAlert.innerText()) : null,
  });
  const notice = async () => ({ title: words(await articles.toastTitle.innerText()), text: words(await articles.toastText.innerText()), action: words(await articles.toastAction.innerText()) });
  /** Presses a button of the screen and returns the request it sent and what the API answered. */
  const press = async (button: Locator, route: string) => {
    const [response] = await Promise.all([
      page.waitForResponse((answer) => answer.request().method() === 'POST' && new URL(answer.url()).pathname.endsWith(route)),
      button.click(),
    ]);
    return { request: `POST ${new URL(response.url()).pathname}`, sent: response.request().postDataJSON() ?? null, http: response.status(), body: await response.json() };
  };

  // Off camera: three sources, one collection, and a product's key.
  await frame(page, 'XL');
  await signIn(page, 'staff', '/articles');
  for (const site of SITES) await addSource(page, site);
  const first = await collect(page);
  const { key } = await issueKey(page, 'Christian Fitness');
  /** What a product is served on its next request: the whole list, and one article by its id. */
  const served = async (id: string, name: string) => {
    const list = await product('/v1/articles?limit=100', key);
    const one = await product(`/v1/articles/${id}`, key);
    return { list: list.status, count: list.json.data.length, listed: list.json.data.some((item: { title: string }) => item.title === name), byId: one.status, code: one.json?.code ?? null };
  };
  fact('firstRun', { outcome: first.outcome, added: first['added'], held: first['held'], off_topic: first['off_topic'] });

  await articles.open();
  await expect(articles.rows.first()).toBeVisible();
  await shot(page, 'articles');

  // Needs review: what the score held back.
  await articles.tab('Needs review').click();
  await expect(articles.tab('Needs review')).toHaveAttribute('aria-selected', 'true');
  await expect(articles.rows).toHaveCount(2);
  await shot(page, 'review');

  // A held article, open: why it is held, and the two decisions staff can make.
  await title(HELD).click();
  await expect(articles.panelStatus).toHaveText('Needs review');
  const heldId = articles.query().get('article')!;
  await shot(page, 'held');
  await detail(articles.detail, 'panel-held', 0);
  await tabStrip('tabs-before');
  fact('held', { title: HELD, ...(await panel()), ...(await read(page, heldId)) });
  fact('tabsBefore', await tabs());
  fact('servedBefore', await served(heldId, HELD));

  // Publish. The picture is taken while the notification is up: it leaves on a real timer.
  await watchNotifications(page);
  const published = await press(articles.publish, '/publish');
  await expect(articles.panelStatus).toHaveText('Published');
  await expect(articles.toast).toBeVisible();
  await shot(page, 'published');
  await detail(articles.toast, 'toast-published', 12);
  await detail(articles.detail, 'panel-published', 0);
  await tabStrip('tabs-published');
  fact('published', { ...published, panel: await panel(), notice: await notice(), ...(await read(page, heldId)) });
  fact('tabsPublished', await tabs());
  fact('servedPublished', await served(heldId, HELD));

  // Nobody presses Undo: the notification leaves by itself, and the decision stands.
  await expect(articles.toasts).toHaveCount(0, { timeout: 15_000 });
  const times = await notifications(page);
  fact('noticeStayedSeconds', Math.round((times.find((entry) => entry.what === 'left')!.at - times.find((entry) => entry.what === 'shown')!.at) / 100) / 10);
  await shot(page, 'published-settled');
  await articles.panelClose.click();
  await expect(articles.detail).toHaveCount(0);

  // Published: one the score published, which staff now hide.
  await articles.tab('Published').click();
  await expect(articles.tab('Published')).toHaveAttribute('aria-selected', 'true');
  await expect(articles.rows).toHaveCount(8);
  await title(SERVED).click();
  await expect(articles.panelStatus).toHaveText('Published');
  const servedId = articles.query().get('article')!;
  await shot(page, 'served');
  await detail(articles.detail, 'panel-served', 0);
  fact('served', { title: SERVED, ...(await panel()), ...(await read(page, servedId)) });
  fact('servedBeforeHide', await served(servedId, SERVED));

  const hidden = await press(articles.hide, '/hide');
  await expect(articles.panelStatus).toHaveText('Hidden');
  await expect(articles.toast).toBeVisible();
  await shot(page, 'hidden');
  await detail(articles.toast, 'toast-hidden', 12);
  await tabStrip('tabs-hidden');
  fact('hidden', { ...hidden, panel: await panel(), notice: await notice(), ...(await read(page, servedId)) });
  fact('tabsHidden', await tabs());
  fact('servedHidden', await served(servedId, SERVED));

  // Undo, in the notification, within its eight seconds: the article is as it was.
  const undone = await press(articles.toastAction, '/revert');
  await expect(articles.panelStatus).toHaveText('Published');
  await expect(articles.toasts).toHaveCount(0);
  await shot(page, 'undone');
  await detail(articles.detail, 'panel-undone', 0);
  await tabStrip('tabs-undone');
  fact('undone', { ...undone, panel: await panel(), ...(await read(page, servedId)) });
  fact('tabsUndone', await tabs());
  fact('servedUndone', await served(servedId, SERVED));

  // Once: the screen offers no second Undo, so the same request is sent again as the page sent it
  // (its session and antiforgery token), to record what the API answers.
  const again = await adminCall<Problem>(page, 'POST', `/admin/v1/articles/${servedId}/revert`, { previous_status: 'published' });
  fact('undoneAgain', { request: `POST /admin/v1/articles/${servedId}/revert`, sent: { previous_status: 'published' }, http: again.status, code: again.body.code, after: (await read(page, servedId)).status });

  // The same session only: Miriam signs in a second time, in another browser. That session is
  // offered no Undo for the article she published in the first, and the API refuses one.
  const elsewhere = await browser.newContext({ baseURL: stage.web, viewport: SIZES.XS, deviceScaleFactor: 2, locale: 'en-CA', timezoneId: 'America/Toronto', colorScheme: 'light', reducedMotion: 'reduce' });
  const second = await elsewhere.newPage();
  await signIn(second, 'staff', '/articles');
  const other = new ArticlesPage(second);
  await other.open(`?article=${heldId}`);
  await expect(other.panelStatus).toHaveText('Published');
  await shot(second, 'other-session-xs');
  const refused = await adminCall<Problem>(second, 'POST', `/admin/v1/articles/${heldId}/revert`, { previous_status: 'needs_review' });
  fact('otherSession', {
    request: `POST /admin/v1/articles/${heldId}/revert`, sent: { previous_status: 'needs_review' }, http: refused.status, code: refused.body.code,
    actions: (await other.panelActions.allInnerTexts()).map(words), notices: await other.toasts.count(), after: await read(second, heldId),
    sessions: Number((await stage.sql('select count(*) from "StaffSessions"'))[0][0]),
  });
  await elsewhere.close();

  // The override outlasts the score: the source corrects the story staff published, and the next
  // run collects it again. Its facts update; its score still says "hold"; its status stays.
  const corrected = 'A coach and a pastor on discipline, rest and patience. Corrected: the series runs for six weeks.';
  await stage.site('faithfitnessweekly.example', { editItem: { slug: 'strength-and-faith', summary: corrected } });
  const next = await collect(page);
  fact('nextRun', { outcome: next.outcome, added: next['added'], updated: next['updated'], unchanged: next['unchanged'], held: next['held'] });
  fact('afterRun', { title: HELD, ...(await read(page, heldId)), served: await served(heldId, HELD) });
  await articles.open(`?status=published&article=${heldId}`);
  await expect(articles.panelStatus).toHaveText('Published');
  await expect(articles.panelSummary).toHaveText(corrected);
  await shot(page, 'after-run');
  await detail(articles.detail, 'panel-after-run', 0);
  fact('tabsAfterRun', await tabs());

  // The panel and its actions at each width: the article still held, with both decisions offered.
  await articles.open('?status=needs_review');
  await expect(articles.rows).toHaveCount(1);
  await title(STILL_HELD).click();
  await expect(articles.panelStatus).toHaveText('Needs review');
  const stillHeldId = articles.query().get('article')!;
  /** The list beside the panel, as measured: the columns shown, the line under the title, the words split, and how far the table scrolls. */
  const layout = async () => {
    const row = articles.row(0);
    return {
      columns: await articles.visibleColumns(),
      context: (await row.context.isVisible()) ? words(await row.context.innerText()) : null,
      brokenWords: await articles.brokenWords(row.title),
      tableOverflow: await articles.tableOverflow(),
      pageOverflow: await articles.pageOverflow(),
    };
  };
  await expect.poll(() => articles.visibleColumns()).toEqual(['Article', 'Relevance', 'Status']);
  await shot(page, 'panel');
  await detail(articles.rows.first(), 'row-xl', 0);
  fact('layoutXL', await layout());
  for (const size of ['XS', 'M', 'L'] as Size[]) {
    await frame(page, size);
    await articles.open(`?status=needs_review&article=${stillHeldId}`);
    await expect(articles.panelStatus).toHaveText('Needs review');
    await expect(articles.publish).toBeVisible();
    await shot(page, `panel-${size.toLowerCase()}`);
    if (size === 'L') {
      await expect.poll(() => articles.visibleColumns()).toEqual(['Article', 'Relevance', 'Status']);
      await detail(articles.rows.first(), 'row-l', 0);
      fact('layoutL', await layout());
    }
  }
});
