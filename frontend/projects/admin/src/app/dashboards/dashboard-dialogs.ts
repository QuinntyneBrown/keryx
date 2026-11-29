import { Injector } from '@angular/core';
import type { Dashboard } from '@kx/api';
import type { DeleteDashboardData } from '../pages/dashboards/delete-dashboard-dialog/delete-dashboard-dialog';
import type { RenameDashboardData } from '../pages/dashboards/rename-dashboard-dialog/rename-dashboard-dialog';

/**
 * Opens "New dashboard" (L2-101 AC1). The dialog and the CDK dialog load when first opened.
 * Resolves to the dashboard once it is created, or undefined when the dialog closed without one;
 * then focus returns to what opened it.
 */
/**
 * Opens "Rename dashboard" on the dashboard shown (L2-101 AC5). Resolves to true once the name is
 * saved; either way focus returns to what opened it, the More button.
 */
export async function openRenameDashboard(injector: Injector, name: string): Promise<boolean> {
  const opener = document.activeElement;
  const [{ Dialog }, dialog] = await Promise.all([
    import('@angular/cdk/dialog'),
    import('../pages/dashboards/rename-dashboard-dialog/rename-dashboard-dialog'),
  ]);
  const ref = injector.get(Dialog).open<boolean>(dialog.RenameDashboardDialog, {
    injector,
    data: { name } satisfies RenameDashboardData,
    ariaModal: true,
    ariaLabelledBy: dialog.RENAME_DASHBOARD_TITLE_ID,
    ariaDescribedBy: dialog.RENAME_DASHBOARD_DESCRIPTION_ID,
    autoFocus: '#dashboard-name',
    restoreFocus: false,
    backdropClass: 'kx-backdrop',
  });
  return new Promise((resolve) =>
    ref.closed.subscribe((saved) => {
      if (opener instanceof HTMLElement) opener.focus();
      resolve(saved === true);
    }),
  );
}

/**
 * Opens "Delete <name>?" (L2-101 AC7), Cancel focused. Resolves to the default's id once the
 * dashboard is deleted; otherwise to undefined, and focus returns to what opened it.
 */
export async function openDeleteDashboard(
  injector: Injector,
  data: DeleteDashboardData,
): Promise<string | undefined> {
  const opener = document.activeElement;
  const [{ Dialog }, dialog] = await Promise.all([
    import('@angular/cdk/dialog'),
    import('../pages/dashboards/delete-dashboard-dialog/delete-dashboard-dialog'),
  ]);
  const ref = injector.get(Dialog).open<string>(dialog.DeleteDashboardDialog, {
    injector,
    data,
    ariaModal: true,
    ariaLabelledBy: dialog.DELETE_DASHBOARD_TITLE_ID,
    ariaDescribedBy: dialog.DELETE_DASHBOARD_DESCRIPTION_ID,
    autoFocus: dialog.DELETE_DASHBOARD_AUTO_FOCUS,
    restoreFocus: false,
    backdropClass: 'kx-backdrop',
  });
  return new Promise((resolve) =>
    ref.closed.subscribe((defaultId) => {
      if (!defaultId && opener instanceof HTMLElement) opener.focus();
      resolve(defaultId);
    }),
  );
}

export async function openNewDashboard(injector: Injector): Promise<Dashboard | undefined> {
  const opener = document.activeElement;
  const [{ Dialog }, dialog] = await Promise.all([
    import('@angular/cdk/dialog'),
    import('../pages/dashboards/new-dashboard-dialog/new-dashboard-dialog'),
  ]);
  const ref = injector.get(Dialog).open<Dashboard>(dialog.NewDashboardDialog, {
    injector,
    ariaModal: true,
    ariaLabelledBy: dialog.NEW_DASHBOARD_TITLE_ID,
    ariaDescribedBy: dialog.NEW_DASHBOARD_DESCRIPTION_ID,
    autoFocus: '#dashboard-name',
    restoreFocus: false,
    backdropClass: 'kx-backdrop',
  });
  return new Promise((resolve) =>
    ref.closed.subscribe((created) => {
      if (!created && opener instanceof HTMLElement) opener.focus();
      resolve(created);
    }),
  );
}
