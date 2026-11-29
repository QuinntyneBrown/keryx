import { DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectorRef, Component, ElementRef, inject, signal } from '@angular/core';
import { ApiProblem, type Dashboard, type NewDashboard } from '@kx/api';
import { Alert, Btn, ChoiceCard, ChoiceGrid, Dialog, Field, Input } from '@kx/components';
import { dashboardNameValidation } from '@kx/domain';
import { DashboardsStore } from '../../../dashboards/dashboards-store';

/** The ids the CDK container is labelled and described by. */
export const NEW_DASHBOARD_TITLE_ID = 'new-dashboard-title';
export const NEW_DASHBOARD_DESCRIPTION_ID = 'new-dashboard-description';

export const NAME_TAKEN_MESSAGE = 'You already have a dashboard with this name.';

/**
 * "New dashboard" (docs/mocks/dialogs/new-dashboard/, L2-101 AC1 to AC4): a name and where to
 * start. "Create dashboard" checks the name, sends it through the screen's store and waits, busy,
 * closing with the dashboard once it is created; a refusal stays in the dialog with every entry
 * kept: a name in use in the field, the limit or any other failure in the alert.
 */
@Component({
  selector: 'kx-new-dashboard-dialog',
  imports: [Alert, Btn, ChoiceCard, ChoiceGrid, Dialog, Field, Input],
  templateUrl: './new-dashboard-dialog.html',
  styleUrl: './new-dashboard-dialog.scss',
})
export class NewDashboardDialog {
  private readonly ref = inject<DialogRef<Dashboard>>(DialogRef);
  private readonly store = inject(DashboardsStore);
  private readonly changes = inject(ChangeDetectorRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly titleId = NEW_DASHBOARD_TITLE_ID;
  protected readonly descriptionId = NEW_DASHBOARD_DESCRIPTION_ID;
  protected readonly name = signal('');
  protected readonly start = signal<NewDashboard['start']>('empty');
  /** What is wrong with the name, shown under the field. */
  protected readonly error = signal<string | null>(null);
  protected readonly busy = signal(false);
  /** Why the last create was refused, when the field cannot say it. */
  protected readonly failure = signal<'limit' | 'other' | null>(null);

  protected choose(start: string): void {
    this.start.set(start as NewDashboard['start']);
  }

  protected submit(): void {
    if (this.busy()) return;
    const error = dashboardNameValidation(this.name());
    this.error.set(error);
    this.failure.set(null);
    if (error) {
      this.focusName();
      return;
    }
    void this.save();
  }

  private async save(): Promise<void> {
    this.busy.set(true);
    this.ref.disableClose = true;
    try {
      const created = await this.store.create({ name: this.name().trim(), start: this.start() });
      this.ref.disableClose = false;
      this.ref.close(created);
    } catch (error) {
      this.ref.disableClose = false;
      this.busy.set(false);
      const code = error instanceof ApiProblem ? error.code : undefined;
      if (code === 'dashboard_name_taken') {
        this.error.set(NAME_TAKEN_MESSAGE);
        this.focusName();
        return;
      }
      this.failure.set(code === 'dashboard_limit' ? 'limit' : 'other');
    }
  }

  /** The field is enabled again and drawn before focus moves to it. */
  private focusName(): void {
    this.changes.detectChanges();
    this.host.nativeElement.querySelector<HTMLElement>('#dashboard-name')?.focus();
  }

  protected close(): void {
    if (this.busy()) return;
    this.ref.close();
  }
}
