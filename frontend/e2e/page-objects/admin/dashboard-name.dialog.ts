import type { Locator, Page } from '@playwright/test';

/**
 * The "New dashboard" dialog (docs/mocks/dialogs/new-dashboard/) and, with the same name field,
 * the "Rename dashboard" dialog (docs/mocks/dialogs/rename-dashboard/). The locators are the
 * mocks' classes and the field's control id.
 */
export class DashboardNameDialog {
  readonly root: Locator;
  readonly container: Locator;
  readonly title: Locator;
  readonly description: Locator;
  readonly close: Locator;
  /** The name field, its label, its hint and its own message. */
  readonly name: Locator;
  readonly nameLabel: Locator;
  readonly nameHelp: Locator;
  readonly nameError: Locator;
  /** "Start with": its legend and its two choices' labels. */
  readonly startLegend: Locator;
  readonly starts: Locator;
  /** The danger alert above the field ("You have 20 dashboards", "The name wasn’t saved"). */
  readonly alert: Locator;
  readonly alertTitle: Locator;
  /** The alert's title and its sentence. */
  readonly alertText: Locator;
  readonly actions: Locator;
  readonly cancel: Locator;
  readonly submit: Locator;

  constructor(page: Page) {
    this.container = page.getByRole('dialog');
    this.root = page.locator('.dialog');
    this.title = this.root.locator('.dialog__title');
    this.description = this.root.locator('.dialog__description');
    this.close = this.root.locator('.dialog__head .icon-btn');
    this.name = this.root.locator('#dashboard-name');
    this.nameLabel = this.root.locator('.field__label');
    this.nameHelp = this.root.locator('#dashboard-name-help');
    this.nameError = this.root.locator('#dashboard-name-error');
    this.startLegend = this.root.locator('fieldset legend');
    this.starts = this.root.locator('.choice-card');
    this.alert = this.root.locator('.dialog__body .alert--danger');
    this.alertTitle = this.alert.locator('.alert__title');
    this.alertText = this.alert.locator('.alert__body');
    this.actions = this.root.locator('.dialog__foot .btn');
    this.cancel = this.root.locator('.dialog__foot .btn', { hasText: 'Cancel' });
    this.submit = this.root.locator('.dialog__foot .btn--primary');
  }

  /** A "Start with" choice's radio, by its name ("Empty", "From the default layout"). */
  start(name: string): Locator {
    return this.root.getByRole('radio', { name, exact: true });
  }
}
