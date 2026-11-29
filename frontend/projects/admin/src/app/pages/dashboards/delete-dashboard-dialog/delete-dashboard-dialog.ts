import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, inject, signal } from '@angular/core';
import { Alert, Btn, Dialog } from '@kx/components';
import { deleteDashboardText } from '@kx/domain';
import { DashboardsStore } from '../../../dashboards/dashboards-store';
import { DashboardSaveQueue } from '../../../dashboards/save-queue';

/** What the dialog is opened with: the dashboard, its cards, and who becomes the default. */
export interface DeleteDashboardData {
  id: string;
  name: string;
  cards: number;
  /** The dashboard that becomes the default when this one, the default, is deleted. */
  nextDefault: string | null;
}

export const DELETE_DASHBOARD_TITLE_ID = 'delete-dashboard-title';
export const DELETE_DASHBOARD_DESCRIPTION_ID = 'delete-dashboard-description';
export const DELETE_DASHBOARD_AUTO_FOCUS = '.dialog__foot .btn';

/**
 * "Delete <name>?" (docs/mocks/dialogs/delete-dashboard/, L2-101 AC7, AC8): Cancel is focused
 * first. "Delete dashboard" waits for the saves on their way (ADR 0025), then deletes, busy, and
 * closes with the default's id; a failure keeps the dialog and says nothing changed.
 */
@Component({
  selector: 'kx-delete-dashboard-dialog',
  imports: [Alert, Btn, Dialog],
  templateUrl: './delete-dashboard-dialog.html',
  styleUrl: './delete-dashboard-dialog.scss',
})
export class DeleteDashboardDialog {
  private readonly store = inject(DashboardsStore);
  private readonly queue = inject(DashboardSaveQueue);
  private readonly ref = inject<DialogRef<string>>(DialogRef);
  private readonly data = inject<DeleteDashboardData>(DIALOG_DATA);

  protected readonly titleId = DELETE_DASHBOARD_TITLE_ID;
  protected readonly descriptionId = DELETE_DASHBOARD_DESCRIPTION_ID;
  protected readonly title = `Delete ${this.data.name}?`;
  protected readonly text = deleteDashboardText(this.data.cards, this.data.nextDefault);
  protected readonly busy = signal(false);
  protected readonly failed = signal(false);

  protected async confirm(): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    this.failed.set(false);
    this.ref.disableClose = true;
    try {
      await this.queue.settled();
      const defaultId = await this.store.remove(this.data.id);
      this.ref.disableClose = false;
      this.ref.close(defaultId);
    } catch {
      this.ref.disableClose = false;
      this.busy.set(false);
      this.failed.set(true);
    }
  }

  protected close(): void {
    if (this.busy()) return;
    this.ref.close();
  }
}
