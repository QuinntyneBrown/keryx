import type { Locator, Page } from '@playwright/test';

/**
 * The "Add a card" dialog (docs/mocks/dialogs/add-card/) and, with the same settings form, the
 * "Configure card" dialog (docs/mocks/dialogs/configure-card/). The locators are the mocks'
 * classes and the form's control ids.
 */
export class CardDialog {
  readonly root: Locator;
  readonly container: Locator;
  readonly title: Locator;
  readonly description: Locator;
  readonly close: Locator;
  readonly typeLegend: Locator;
  readonly types: Locator;
  readonly typeNames: Locator;
  readonly typeLines: Locator;
  /** The form's fields, by label, and each field's own message. */
  readonly cardTitle: Locator;
  readonly cardTitleHelp: Locator;
  readonly cardTitleError: Locator;
  readonly labels: Locator;
  readonly sizes: Locator;
  readonly sizeLabels: Locator;
  /** The alert above the form ("Check one field", "This dashboard is full", "The card wasn’t saved"). */
  readonly alert: Locator;
  readonly alertTitle: Locator;
  readonly alertLinks: Locator;
  readonly actions: Locator;
  readonly back: Locator;
  readonly cancel: Locator;
  readonly submit: Locator;

  constructor(private readonly page: Page) {
    this.container = page.getByRole('dialog');
    this.root = page.locator('.dialog');
    this.title = this.root.locator('.dialog__title');
    this.description = this.root.locator('.dialog__description');
    this.close = this.root.locator('.dialog__head .icon-btn');
    this.typeLegend = this.root.locator('fieldset legend').first();
    this.types = this.root.locator('.choice-card input[name="card-type"]');
    this.typeNames = this.root.locator('.choice-card:has(input[name="card-type"]) strong');
    this.typeLines = this.root.locator('.choice-card:has(input[name="card-type"]) .text-caption');
    this.cardTitle = this.root.locator('#card-title');
    this.cardTitleHelp = this.root.locator('#card-title-help');
    this.cardTitleError = this.root.locator('#card-title-error');
    this.labels = this.root.locator('.field__label');
    this.sizes = this.root.locator('.choice-card input[name="card-size"]');
    this.sizeLabels = this.root.locator('.choice-card:has(input[name="card-size"])');
    this.alert = this.root.locator('.dialog__body .alert');
    this.alertTitle = this.alert.locator('.alert__title');
    this.alertLinks = this.alert.locator('.alert__list a');
    this.actions = this.root.locator('.dialog__foot .btn');
    this.back = this.root.locator('.dialog__foot .btn', { hasText: 'Back' });
    this.cancel = this.root.locator('.dialog__foot .btn', { hasText: 'Cancel' });
    this.submit = this.root.locator('.dialog__foot .btn--primary');
  }

  /** A card type's radio, by its name ("Upcoming events"). */
  type(name: string): Locator {
    return this.root.getByRole('radio', { name: new RegExp(`^${name}\\b`) });
  }

  /** A size's radio, by its name ("Tall"). */
  size(name: string): Locator {
    return this.root.getByRole('radio', { name: new RegExp(`^${name}\\b`) });
  }

  /** A setting's select, by its label ("Range", "Number of events"). */
  setting(label: string): Locator {
    return this.root.getByLabel(label, { exact: true });
  }

  /** A setting's error message, by the setting's wire name (`region`). */
  settingError(name: string): Locator {
    return this.root.locator(`#card-${name}-error`);
  }

  /** The text of each option of a setting's select. */
  options(label: string): Promise<string[]> {
    return this.setting(label)
      .locator('option')
      .allTextContents()
      .then((options) => options.map((option) => option.trim()));
  }

  /** The id of the element that has focus. */
  focusedId(): Promise<string> {
    return this.page.evaluate(() => document.activeElement?.id ?? '');
  }
}
