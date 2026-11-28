// Acceptance Test
// Traces to: L2-071 AC9; L2-042 AC1; L2-005 AC3
// Description: A save that changes the collection interval is read by every screen that shows
// the schedule in the same visit: Runs' header reads the new interval without a reload. A save
// that leaves the interval as it was asks for the schedule no more.

import { expect, test, type ApiHandlers } from '../fixtures/test';
import { OVERVIEW_NOW } from '../fixtures/overview';
import { shellSchedule } from '../fixtures/runs';
import { savedSettings } from '../fixtures/settings';
import { RunsPage } from '../page-objects/admin/runs.page';
import { SettingsPage } from '../page-objects/admin/settings.page';
import { ShellPage } from '../page-objects/admin/shell.page';

test.beforeEach(async ({ page, api }) => {
  // 9:46 AM in Toronto, the mocks' time.
  await page.clock.setFixedTime(OVERVIEW_NOW);
  api.on('GET', '/admin/v1/auth/antiforgery', () => ({ json: { request_token: 'tok_1' } }));
});

/** One world: the schedule serves the interval last saved, and counts how often it is read. */
function savedSchedule(api: ApiHandlers): () => number {
  let interval = 6;
  let reads = 0;
  api.on('GET', '/admin/v1/settings', () => ({
    json: savedSettings({ interval_hours: interval }),
  }));
  api.on('PUT', '/admin/v1/settings', (request) => {
    const body = request.postDataJSON();
    interval = body.interval_hours;
    return { json: { ...body, version: '8' } };
  });
  api.on('GET', '/admin/v1/overview/schedule', () => {
    reads += 1;
    return { json: shellSchedule({ interval_hours: interval }) };
  });
  return () => reads;
}

test('shows the interval just saved on Runs, without a reload', async ({ page, api }) => {
  savedSchedule(api);
  const shell = new ShellPage(page);
  const settings = new SettingsPage(page);
  await settings.open();
  await settings.option('3 hours').click();
  await settings.save.click();
  await expect(settings.saveBarText).toHaveText(/Saved at 9:46 AM/);
  await shell.markDocument();

  await settings.viewRuns.click();

  const runs = new RunsPage(page);
  await expect(runs.description).toHaveText(/^Scheduled every 3 hours · next at 12:00 PM/);
  expect(await shell.documentWasKept()).toBe(true);
});

test('asks for the schedule no more after a save that keeps the interval', async ({
  page,
  api,
}) => {
  const reads = savedSchedule(api);
  const settings = new SettingsPage(page);
  await settings.open();
  await settings.timeout.fill('45');
  await settings.save.click();
  await expect(settings.saveBarText).toHaveText(/Saved at 9:46 AM/);

  await settings.viewRuns.click();

  const runs = new RunsPage(page);
  await expect(runs.description).toHaveText(/^Scheduled every 6 hours/);
  // Runs' list has answered, so any schedule read sent before it has been counted.
  await expect(runs.runTitles.first()).toBeVisible();
  expect(reads()).toBe(1);
});
