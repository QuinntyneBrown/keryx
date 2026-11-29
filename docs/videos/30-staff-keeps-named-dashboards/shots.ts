import { expect, test, type Page } from '@playwright/test';
import { DashboardNameDialog } from '../../../frontend/e2e/page-objects/admin/dashboard-name.dialog';
import { DashboardsPage } from '../../../frontend/e2e/page-objects/admin/dashboards.page';
import { DeleteDashboardDialog } from '../../../frontend/e2e/page-objects/admin/delete-dashboard.dialog';
import { adminCall, addSource, collect, detail, detailAll, fact, frame, shot, signIn, stage, type Size } from '../../../tools/video-record/shots';

// Journey 30 · Staff keeps named dashboards. Everything here is the real admin app on a recording
// stage: each dashboard is a row in the stage's database, made, renamed, made the default and
// deleted through the Dashboards screen's switcher, More menu and dialogs, as Miriam would.
// The sources and the one collection run are setup the film is not about: they give the cards data.

test('journey 30: staff keeps named dashboards', async ({ page }) => {
  const screen = new DashboardsPage(page);
  const named = new DashboardNameDialog(page);
  const remove = new DeleteDashboardDialog(page);
  const text = async (locator: ReturnType<Page['locator']>) => (await locator.innerText()).replace(/\s+/g, ' ').trim();
  const toast = async () => ({ title: await text(screen.toastTitle), text: await text(screen.toastText) });
  // A notification stays until it is dismissed: each is closed by its own Dismiss once it has been read.
  const dismiss = async () => {
    const open = page.locator('.toast-region .toast');
    for (let left = await open.count(); left > 0; left -= 1) {
      await open.first().getByRole('button', { name: 'Dismiss' }).click();
      await expect(open).toHaveCount(left - 1);
    }
  };
  const choices = async () => (await screen.switcherChoices.allInnerTexts()).map((c) => c.replace(/\s+/g, ' ').trim());
  const rows = async () => (await stage.sql(`select d."Name", (exists (select 1 from "StaffDashboards" s where s."DefaultDashboardId" = d."Id"))::text, (select count(*) from "DashboardCards" c where c."DashboardId" = d."Id")::text from "Dashboards" d order by d."CreatedAt"`))
    .map(([name, isDefault, cards]) => ({ name, default: isDefault === 'true', cards: Number(cards) }));
  // A dashboard is drawn once its heading names it and its cards have read their data.
  const ready = async (name: string) => {
    await expect(screen.heading).toHaveText(name);
    await expect(screen.saveStatus).toHaveText('Saved');
  };
  const cardsRead = async () => {
    await expect(screen.eventCard('Next event').title).toBeVisible();
    await expect(screen.runCard('Collection').headline).toBeVisible();
  };

  await frame(page, 'XL');
  await signIn(page, 'staff', '/');
  for (const host of Object.keys(await stage.sites())) await addSource(page, host);
  await collect(page);

  // The first visit: "My dashboard", the default, made for her.
  await screen.open();
  await ready('My dashboard');
  await cardsRead();
  await shot(page, 'my-dashboard');
  fact('first', { path: screen.path(), heading: await text(screen.heading), badge: await text(screen.defaultBadge), switcher: await text(screen.switcher), cards: await screen.cards.count() });

  // New dashboard, from the default layout.
  await screen.switcher.click();
  await expect(screen.switcherMenu).toBeVisible();
  await shot(page, 'switcher-one');
  await screen.switcherAction('New dashboard').click();
  await expect(named.title).toHaveText('New dashboard');
  await shot(page, 'new-open');
  fact('newDialog', { title: await text(named.title), description: await text(named.description), help: await text(named.nameHelp), starts: await named.starts.allInnerTexts(), actions: await named.actions.allInnerTexts() });
  await named.name.fill('Events desk');
  await named.start('From the default layout').check();
  await shot(page, 'new-filled');
  await detail(named.root.locator('.dialog__panel'), 'new-dialog', 0);
  await named.submit.click();
  await expect(named.root).toHaveCount(0);
  await ready('Events desk');
  await expect(screen.toastTitle).toHaveText('Dashboard created');
  await cardsRead();
  await shot(page, 'created-events');
  await detail(screen.toast, 'toast-created', 12);
  fact('createdEvents', { path: screen.path(), toast: await toast(), cards: await screen.cards.count(), switcher: await text(screen.switcher) });
  await dismiss();

  // New dashboard, empty.
  await screen.switcher.click();
  await screen.switcherAction('New dashboard').click();
  await expect(named.title).toHaveText('New dashboard');
  await named.name.fill('Sunday checks');
  await expect(named.start('Empty')).toBeChecked();
  await shot(page, 'new-empty');
  await named.submit.click();
  await expect(named.root).toHaveCount(0);
  await ready('Sunday checks');
  await expect(screen.pageStateTitle).toBeVisible();
  await expect(screen.toastTitle).toHaveText('Dashboard created');
  await shot(page, 'created-empty');
  await detail(screen.pageState, 'empty-state', 12);
  fact('createdEmpty', { path: screen.path(), toast: await toast(), empty: await text(screen.pageStateTitle), switcher: await text(screen.switcher) });
  await dismiss();

  // Rename, from More.
  await screen.more.click();
  await expect(screen.moreMenu).toBeVisible();
  fact('moreOnNew', await screen.moreItems.allInnerTexts());
  await screen.moreItem('Rename').click();
  await expect(named.title).toHaveText('Rename dashboard');
  fact('renameDialog', { title: await text(named.title), description: await text(named.description), value: await named.name.inputValue(), actions: await named.actions.allInnerTexts() });
  await named.name.fill('Sunday morning checks');
  await shot(page, 'rename-filled');
  await detail(named.root.locator('.dialog__panel'), 'rename-dialog', 0);
  await named.submit.click();
  await expect(named.root).toHaveCount(0);
  await ready('Sunday morning checks');
  await expect(screen.toastTitle).toHaveText('Dashboard renamed');
  await shot(page, 'renamed');
  await detail(screen.toast, 'toast-renamed', 12);
  fact('renamed', { heading: await text(screen.heading), switcher: await text(screen.switcher), toast: await toast() });
  await dismiss();

  // The switcher: her three dashboards, oldest first, the default marked in words.
  await screen.switcher.click();
  await expect(screen.switcherChoices).toHaveCount(3);
  await shot(page, 'switcher');
  await detailAll([screen.switcher, screen.switcherMenu], 'switcher-menu', 12);
  fact('switcher', { choices: await choices(), checked: await text(screen.checkedDashboard) });
  for (const size of ['XS', 'M', 'L'] as Size[]) {
    await screen.press('Escape');
    await frame(page, size);
    await screen.switcher.click();
    await expect(screen.switcherChoices).toHaveCount(3);
    await shot(page, `switcher-${size.toLowerCase()}`);
  }
  await screen.press('Escape');
  await frame(page, 'XL');

  // Another dashboard from the switcher, by keyboard, then Back to the one before.
  const sunday = screen.path();
  await screen.switcher.focus();
  await screen.press('ArrowDown');
  await screen.press('ArrowDown');
  await expect.poll(() => screen.focusedText()).toBe('Events desk');
  await shot(page, 'switcher-keyboard');
  await screen.press('Enter');
  await ready('Events desk');
  await cardsRead();
  const events = screen.path();
  await shot(page, 'chosen');
  await screen.goBack();
  await ready('Sunday morning checks');
  await shot(page, 'back');
  fact('back', { from: sunday, chosen: events, afterBack: screen.path() });

  // Set as default, on Events desk.
  await screen.switcher.click();
  await screen.dashboardChoice('Events desk').click();
  await ready('Events desk');
  await cardsRead();
  await screen.more.click();
  await expect(screen.moreMenu).toBeVisible();
  await shot(page, 'more-set-default');
  await detailAll([screen.more, screen.moreMenu], 'more-menu', 12);
  fact('moreOnEvents', await screen.moreItems.allInnerTexts());
  await screen.moreItem('Set as default').click();
  await expect(screen.defaultBadge).toHaveText('Default');
  await expect(screen.announcement).not.toHaveText('');
  await shot(page, 'default-set');
  await detailAll([screen.heading, screen.defaultBadge], 'heading-default', 12);
  fact('setDefault', { badge: await text(screen.defaultBadge), announcement: await text(screen.announcement) });
  await screen.switcher.click();
  await expect(screen.switcherChoices).toHaveCount(3);
  await detailAll([screen.switcher, screen.switcherMenu], 'switcher-default', 12);
  fact('switcherAfterDefault', await choices());
  await screen.press('Escape');
  await screen.more.click();
  fact('moreOnDefault', await screen.moreItems.allInnerTexts());
  await screen.press('Escape');
  // The bare address opens the default from then on.
  await screen.open('/dashboards');
  await ready('Events desk');
  fact('bareAddress', { opened: screen.path(), events });

  // Delete My dashboard, from More, confirmed.
  await screen.switcher.click();
  await screen.dashboardChoice('My dashboard').click();
  await ready('My dashboard');
  await cardsRead();
  await screen.more.click();
  await screen.moreItem('Delete dashboard').click();
  await expect(remove.title).toBeVisible();
  await expect(remove.cancel).toBeFocused();
  await shot(page, 'delete-dialog');
  await detail(remove.root.locator('.dialog__panel'), 'delete-panel', 0);
  fact('deleteDialog', { title: await text(remove.title), description: await text(remove.description), text: await text(remove.text), focused: await screen.focusedName(), confirm: await text(remove.confirm) });
  await remove.confirm.click();
  await expect(remove.root).toHaveCount(0);
  await ready('Events desk');
  await expect(screen.toastTitle).toHaveText('Dashboard deleted');
  await cardsRead();
  await shot(page, 'deleted');
  await detail(screen.toast, 'toast-deleted', 12);
  fact('deleted', { path: screen.path(), toast: await toast(), switcher: await text(screen.switcher) });
  await dismiss();

  // Down to one: Sunday morning checks goes too, through the same dialog.
  await screen.switcher.click();
  await screen.dashboardChoice('Sunday morning checks').click();
  await ready('Sunday morning checks');
  await screen.more.click();
  await screen.moreItem('Delete dashboard').click();
  await expect(remove.title).toBeVisible();
  fact('deleteEmpty', { title: await text(remove.title), text: await text(remove.text) });
  await remove.confirm.click();
  await expect(remove.root).toHaveCount(0);
  await ready('Events desk');
  await expect(screen.toastTitle).toHaveText('Dashboard deleted');
  await dismiss();

  // The only dashboard: Delete is offered, disabled, with its reason.
  await screen.more.click();
  const only = screen.moreItem('Delete dashboard');
  await expect(only).toHaveAttribute('aria-disabled', 'true');
  await only.focus();
  await screen.press('Enter');
  await expect(remove.root).toHaveCount(0);
  await shot(page, 'only');
  await detailAll([screen.more, screen.moreMenu], 'only-menu', 12);
  fact('only', { switcher: await text(screen.switcher), item: await text(only), disabled: await only.getAttribute('aria-disabled'), dialogOpened: await remove.root.count() });
  await screen.press('Escape');
  // Asked anyway, the API refuses.
  const id = screen.path().split('/').at(-1)!;
  const refused = await adminCall<{ status: number; code: string }>(page, 'DELETE', `/admin/v1/dashboards/${id}`);
  fact('askedAnyway', { request: `DELETE /admin/v1/dashboards/${id}`, status: refused.status, code: refused.body?.code });
  fact('rows', await rows());
});
