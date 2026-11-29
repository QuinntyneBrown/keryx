import type { Locator, Page } from '@playwright/test';

/** The "Delete dashboard" confirmation (docs/mocks/dialogs/delete-dashboard/). */
export class DeleteDashboardDialog {
  readonly root: Locator;
  readonly container: Locator;
  readonly title: Locator;
  readonly description: Locator;
  readonly text: Locator;
  readonly failure: Locator;
  readonly failureTitle: Locator;
  readonly cancel: Locator;
  readonly confirm: Locator;

  constructor(page: Page) {
    this.container = page.getByRole('dialog');
    this.root = page.locator('.dialog');
    this.title = this.root.locator('.dialog__title');
    this.description = this.root.locator('.dialog__description');
    this.text = this.root.locator('.dialog__body > p');
    this.failure = this.root.locator('.dialog__body .alert--danger');
    this.failureTitle = this.failure.locator('.alert__title');
    this.cancel = this.root.locator('.dialog__foot .btn', { hasText: 'Cancel' });
    this.confirm = this.root.locator('.dialog__foot .btn--danger-solid');
  }
}
