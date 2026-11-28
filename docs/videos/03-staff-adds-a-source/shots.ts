import { expect, test } from '@playwright/test';
import { AddSourceDialog } from '../../../frontend/e2e/page-objects/admin/add-source.dialog';
import { SourcesPage } from '../../../frontend/e2e/page-objects/admin/sources.page';
import { detail, fact, frame, shot, signIn, stage, type Size } from '../../../tools/video-record/shots';

// Journey 3 · Staff adds a source. Everything here is the real admin app on a recording stage:
// the dialog's test fetch is the API fetching a stand-in site (tools/video-record/stage/world.mjs)
// through the product's own fetcher, and the source it saves is a row in the stage's database.
const FEED = 'https://redeemedrun.example/feed';

test('journey 3: staff adds a source', async ({ page }) => {
  const sources = new SourcesPage(page);
  const dialog = new AddSourceDialog(page);
  // The hint under the fields is idle until the test fetch of this address has answered.
  const tested = () => expect(dialog.hint).not.toContainText(/Paste a URL|runs once/);
  const test = async (address: string) => {
    await dialog.url.fill(address);
    await dialog.organisation.focus();
    await tested();
    return (await dialog.hint.innerText()).replace(/\s+/g, ' ').trim();
  };

  await frame(page, 'XL');
  await signIn(page, 'staff', '/sources');
  await sources.heading.waitFor();
  await expect(sources.rows).toHaveCount(1);
  await shot(page, 'sources-before');

  // The dialog, as it opens.
  await sources.addSource.click();
  await expect(dialog.title).toBeVisible();
  await shot(page, 'dialog-open');
  fact('dialog', { title: await dialog.title.innerText(), description: await dialog.description.innerText(), types: await dialog.typeLabels(), hint: (await dialog.hint.innerText()).trim() });

  // A feed that answers: the test fetch runs when the address field loses focus.
  const before = (await stage.hits()).length;
  const found = await test(FEED);
  await shot(page, 'dialog-tested');
  await detail(dialog.hint, 'hint-found', 12);
  fact('found', found);
  fact('asked', (await stage.hits()).slice(before).map(({ scheme, host, path, status, userAgent }) => ({ request: `GET ${scheme}://${host}${path}`, status, userAgent })));

  await dialog.organisation.fill('Redeemed Run Club');
  await dialog.region.selectOption({ label: 'Toronto' });
  await shot(page, 'dialog-filled');
  for (const size of ['XS', 'M', 'L'] as Size[]) {
    await frame(page, size);
    await shot(page, `dialog-filled-${size.toLowerCase()}`);
  }
  await frame(page, 'XL');
  await dialog.submit.click();
  await expect(sources.toast).toBeVisible();
  await expect(sources.rows).toHaveCount(2);
  await shot(page, 'added');
  await detail(sources.toast, 'toast-added', 12);
  fact('toast', { title: await sources.toastTitle.innerText(), text: await sources.toastText.innerText() });
  const [[kind, address, organization, region, publicId]] = await stage.sql(`select "Kind", "NormalizedAddress", "OrganizationName", "RegionSlug", "PublicId" from "Sources" order by "CreatedAt" desc limit 1`);
  fact('saved', { id: publicId, kind, address, organization, region });

  // Addresses that do not answer as hoped: each reason, read from the dialog.
  await sources.toastDismiss.click();
  await expect(sources.toast).toHaveCount(0);
  await sources.addSource.click();
  await expect(dialog.title).toBeVisible();
  const reasons: Record<string, string> = {};
  for (const [name, address] of [['404', 'https://stbrendans.example/athletics/feed'], ['robots', 'https://lakeshorewellness.example/feed'], ['unsafe', 'https://intranet.example/feed']] as const) {
    reasons[name] = await test(address);
    await shot(page, `dialog-${name}`);
    await detail(dialog.hint, `hint-${name}`, 12);
  }
  fact('reasons', reasons);
  const hits = await stage.hits();
  fact('requestsToThePrivateAddress', hits.filter((hit) => hit.host === 'intranet.example').length);
  fact('requestsToTheBlockedFeed', hits.filter((hit) => hit.host === 'lakeshorewellness.example').map((hit) => `${hit.path} ${hit.status}`));

  // The same feed again, written differently: one source, not two.
  await dialog.url.fill('HTTPS://RedeemedRun.example/feed/');
  await dialog.organisation.fill('Redeemed Run Club');
  await dialog.region.selectOption({ label: 'Toronto' });
  await dialog.submit.click();
  await expect(dialog.urlError).toBeVisible();
  await shot(page, 'dialog-duplicate');
  await detail(dialog.urlError, 'error-duplicate', 14);
  fact('duplicate', (await dialog.urlError.innerText()).trim());
  await expect(sources.rows).toHaveCount(2);

  // An entry that is not an address: nothing is sent.
  await dialog.url.fill('lifepointfit');
  await dialog.organisation.fill('');
  await dialog.submit.click();
  await expect(dialog.organisationError).toBeVisible();
  await shot(page, 'dialog-invalid');
  fact('invalid', { url: (await dialog.urlError.innerText()).trim(), organisation: (await dialog.organisationError.innerText()).trim() });
  await dialog.cancel.click();

  // The list, with the new source, on a phone.
  await frame(page, 'XS');
  await sources.open();
  await expect(sources.rows).toHaveCount(2);
  await shot(page, 'sources-xs');
});
