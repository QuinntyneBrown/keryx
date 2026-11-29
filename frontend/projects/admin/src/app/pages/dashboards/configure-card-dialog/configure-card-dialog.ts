import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectorRef, Component, ElementRef, inject, signal } from '@angular/core';
import { ApiProblem, type DashboardCard } from '@kx/api';
import { Alert, Btn, Dialog } from '@kx/components';
import { cardSettingsToSend, cardTitle } from '@kx/domain';
import { DashboardSaveQueue } from '../../../dashboards/save-queue';
import { CardChoices } from '../card-settings-form/card-choices';
import { CardFormState } from '../card-settings-form/card-form-state';
import { CardSettingsForm } from '../card-settings-form/card-settings-form';

/** What the dialog is opened with: the card, and whether its source was removed. */
export interface ConfigureCardData {
  card: DashboardCard;
  /** A source feed whose source was removed: staff pick another, so none is chosen. */
  sourceRemoved: boolean;
}

/** The ids the CDK container is labelled and described by. */
export const CONFIGURE_CARD_TITLE_ID = 'configure-card-title';
export const CONFIGURE_CARD_DESCRIPTION_ID = 'configure-card-description';

/**
 * "Configure “<title>”" (docs/mocks/dialogs/configure-card/, L2-103 AC4, AC6): the settings form
 * holding the card's saved values. "Save card" sends this card's title, settings and size through
 * the page's save queue and waits, busy, closing with `true` once it is saved (ADR 0023). A
 * refused setting is marked and the dialog stays open; a conflict closes it for the page to say.
 */
@Component({
  selector: 'kx-configure-card-dialog',
  imports: [Alert, Btn, CardSettingsForm, Dialog],
  templateUrl: './configure-card-dialog.html',
  styleUrl: './configure-card-dialog.scss',
  providers: [CardChoices],
})
export class ConfigureCardDialog {
  private readonly ref = inject<DialogRef<boolean>>(DialogRef);
  private readonly queue = inject(DashboardSaveQueue);
  private readonly changes = inject(ChangeDetectorRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly choices = inject(CardChoices);
  protected readonly data = inject<ConfigureCardData>(DIALOG_DATA);

  protected readonly titleId = CONFIGURE_CARD_TITLE_ID;
  protected readonly descriptionId = CONFIGURE_CARD_DESCRIPTION_ID;
  protected readonly heading = `Configure “${cardTitle(this.data.card)}”`;
  protected readonly form = new CardFormState();
  protected readonly busy = signal(false);
  protected readonly failed = signal(false);

  constructor() {
    const card = this.data.card;
    const settings = this.data.sourceRemoved ? { ...card.settings, source: '' } : card.settings;
    this.form.start(card.type, settings);
    this.form.title.set(card.title ?? '');
    this.form.size.set(card.size);
    if (card.type === 'source_feed') this.choices.readSources();
  }

  protected submit(): void {
    const first = this.form.attempt();
    if (first) {
      this.focusField(first.id);
      return;
    }
    void this.save();
  }

  /** Moves focus to a field by its control's id, as an error summary's link does. */
  protected focusField(id: string): void {
    this.host.nativeElement.querySelector<HTMLElement>(`#${id}`)?.focus();
  }

  /** Sends the card's values and waits for the answer; the dialog stays open, busy, until it comes. */
  private async save(): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    this.failed.set(false);
    this.ref.disableClose = true;
    const form = this.form;
    try {
      await this.queue.configure(this.data.card.id, {
        title: form.savedTitle(),
        settings: cardSettingsToSend(form.type(), form.settings()),
        size: form.size(),
      });
      this.ref.disableClose = false;
      this.ref.close(true);
    } catch (error) {
      this.ref.disableClose = false;
      this.busy.set(false);
      const problem = error instanceof ApiProblem ? error : null;
      if (problem?.code === 'dashboard_conflict') {
        this.ref.close();
        return;
      }
      if (problem?.code === 'card_config_invalid' && problem.setting) {
        this.form.refuse(problem.setting);
        // The form is enabled again before focus moves to the refused field.
        this.changes.detectChanges();
        this.focusField(`card-${problem.setting}`);
        return;
      }
      this.failed.set(true);
    }
  }

  protected close(): void {
    if (this.busy()) return;
    this.ref.close();
  }
}
