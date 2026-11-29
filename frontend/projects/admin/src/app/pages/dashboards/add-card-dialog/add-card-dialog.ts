import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectorRef, Component, computed, ElementRef, inject, signal } from '@angular/core';
import { ApiProblem, type CardType } from '@kx/api';
import { Alert, Btn, ChoiceCard, ChoiceGrid, Dialog } from '@kx/components';
import { CARD_CATALOGUE, cardSettingsToSend, cardType } from '@kx/domain';
import { DashboardSaveQueue } from '../../../dashboards/save-queue';
import { CardChoices } from '../card-settings-form/card-choices';
import { CardFormState } from '../card-settings-form/card-form-state';
import { CardSettingsForm } from '../card-settings-form/card-settings-form';

/** What the dialog is opened with: the dashboard the card is added to. */
export interface AddCardData {
  dashboardName: string;
}

/** The ids the CDK container is labelled and described by. */
export const ADD_CARD_TITLE_ID = 'add-card-title';
export const ADD_CARD_DESCRIPTION_ID = 'add-card-description';

/** Why the last save was refused, when the form cannot say it in a field. */
type Failure = 'card_limit' | 'other';

/**
 * "Add a card" (docs/mocks/dialogs/add-card/, L2-103 AC1, AC2), in two steps: the eight types,
 * then the chosen type's settings and size. "Add card" sends the card through the page's save
 * queue and waits, busy, closing with the new card's id once it is saved (ADR 0023); a refusal it
 * can name stays in the dialog, and a conflict closes it for the page to say.
 */
@Component({
  selector: 'kx-add-card-dialog',
  imports: [Alert, Btn, CardSettingsForm, ChoiceCard, ChoiceGrid, Dialog],
  templateUrl: './add-card-dialog.html',
  styleUrl: './add-card-dialog.scss',
  providers: [CardChoices],
})
export class AddCardDialog {
  private readonly ref = inject<DialogRef<string>>(DialogRef);
  private readonly queue = inject(DashboardSaveQueue);
  private readonly changes = inject(ChangeDetectorRef);
  protected readonly data = inject<AddCardData>(DIALOG_DATA);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly choices = inject(CardChoices);

  protected readonly titleId = ADD_CARD_TITLE_ID;
  protected readonly descriptionId = ADD_CARD_DESCRIPTION_ID;
  protected readonly catalogue = CARD_CATALOGUE;
  protected readonly step = signal<'type' | 'settings'>('type');
  protected readonly form = new CardFormState();
  protected readonly busy = signal(false);
  protected readonly failure = signal<Failure | null>(null);
  protected readonly entry = computed(() => cardType(this.form.type()));
  protected readonly heading = computed(() =>
    this.step() === 'type' ? 'Add a card' : `Add a card · ${this.entry().name}`,
  );
  protected readonly lead = computed(() =>
    this.step() === 'type'
      ? `Choose what the card shows on ${this.data.dashboardName}.`
      : this.entry().line,
  );
  protected readonly submitText = computed(() =>
    this.step() === 'type' ? 'Next' : this.busy() ? 'Adding card…' : 'Add card',
  );
  protected choose(type: string): void {
    this.form.type.set(type as CardType);
  }

  /** "Next": the chosen type's settings at their defaults. */
  protected next(): void {
    this.form.start(this.form.type());
    if (this.form.type() === 'source_feed') this.choices.readSources();
    this.failure.set(null);
    this.step.set('settings');
    // The settings are drawn before focus moves to the title, as the mock's autofocus has it.
    this.changes.detectChanges();
    this.focusField('card-title');
  }

  protected back(): void {
    if (this.busy()) return;
    this.step.set('type');
  }

  protected submit(): void {
    if (this.step() === 'type') {
      this.next();
      return;
    }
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

  /** Sends the card and waits for the answer; the dialog stays open, busy, until it comes. */
  private async save(): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    this.failure.set(null);
    this.ref.disableClose = true;
    const form = this.form;
    const title = form.savedTitle();
    try {
      const id = await this.queue.add({
        type: form.type(),
        settings: cardSettingsToSend(form.type(), form.settings()),
        ...(title ? { title } : {}),
        size: form.size(),
      });
      this.ref.disableClose = false;
      this.ref.close(id ?? undefined);
    } catch (error) {
      this.ref.disableClose = false;
      this.busy.set(false);
      const problem = error instanceof ApiProblem ? error : null;
      if (problem?.code === 'dashboard_conflict') {
        this.ref.close();
        return;
      }
      if (problem?.code === 'card_config_invalid' && problem.setting) {
        const name = problem.setting;
        this.form.refuse(name);
        // The form is enabled again before focus moves to the refused field.
        this.changes.detectChanges();
        this.focusField(`card-${name}`);
        return;
      }
      this.failure.set(problem?.code === 'card_limit' ? 'card_limit' : 'other');
    }
  }

  protected close(): void {
    if (this.busy()) return;
    this.ref.close();
  }
}
