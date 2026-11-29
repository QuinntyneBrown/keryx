import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import {
  afterNextRender,
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  signal,
} from '@angular/core';
import { ApiProblem } from '@kx/api';
import { Alert, Btn, Dialog, Field, Input } from '@kx/components';
import { DASHBOARD_NAME_TAKEN_MESSAGE, dashboardNameValidation } from '@kx/domain';
import { DashboardSaveQueue } from '../../../dashboards/save-queue';

/** What the dialog is opened with: the dashboard's name as it is. */
export interface RenameDashboardData {
  name: string;
}

export const RENAME_DASHBOARD_TITLE_ID = 'rename-dashboard-title';
export const RENAME_DASHBOARD_DESCRIPTION_ID = 'rename-dashboard-description';

/**
 * "Rename dashboard" (docs/mocks/dialogs/rename-dashboard/, L2-101 AC5): the current name,
 * selected. "Save name" checks the name and sends it through the page's save queue, with the
 * dashboard's version, and waits, busy, closing with `true` once it is saved (ADR 0023); a refusal
 * it can name stays in the dialog with the entry kept, and a conflict closes it for the page to say.
 */
@Component({
  selector: 'kx-rename-dashboard-dialog',
  imports: [Alert, Btn, Dialog, Field, Input],
  templateUrl: './rename-dashboard-dialog.html',
  styleUrl: './rename-dashboard-dialog.scss',
})
export class RenameDashboardDialog {
  private readonly ref = inject<DialogRef<boolean>>(DialogRef);
  private readonly queue = inject(DashboardSaveQueue);
  private readonly changes = inject(ChangeDetectorRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly data = inject<RenameDashboardData>(DIALOG_DATA);

  protected readonly titleId = RENAME_DASHBOARD_TITLE_ID;
  protected readonly descriptionId = RENAME_DASHBOARD_DESCRIPTION_ID;
  protected readonly name = signal(this.data.name);
  protected readonly error = signal<string | null>(null);
  protected readonly busy = signal(false);
  /** The last save failed for a reason the field cannot say. */
  protected readonly failed = signal(false);

  constructor() {
    // The current name is selected, as the mock has it, so typing replaces it.
    afterNextRender(() => this.input()?.select());
  }

  protected submit(): void {
    if (this.busy()) return;
    const error = dashboardNameValidation(this.name());
    this.error.set(error);
    this.failed.set(false);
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
      await this.queue.rename(this.name().trim());
      this.ref.disableClose = false;
      this.ref.close(true);
    } catch (error) {
      this.ref.disableClose = false;
      this.busy.set(false);
      const code = error instanceof ApiProblem ? error.code : undefined;
      if (code === 'dashboard_conflict') {
        this.ref.close();
        return;
      }
      if (code === 'dashboard_name_taken') {
        this.error.set(DASHBOARD_NAME_TAKEN_MESSAGE);
        this.focusName();
        return;
      }
      this.failed.set(true);
    }
  }

  private input(): HTMLInputElement | null {
    return this.host.nativeElement.querySelector<HTMLInputElement>('#dashboard-name');
  }

  /** The field is enabled again and drawn before focus moves to it. */
  private focusName(): void {
    this.changes.detectChanges();
    this.input()?.focus();
  }

  protected close(): void {
    if (this.busy()) return;
    this.ref.close();
  }
}
