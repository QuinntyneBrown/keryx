import { Injector } from '@angular/core';
import type { Dashboard } from '@kx/api';

/**
 * Opens "New dashboard" (L2-101 AC1). The dialog and the CDK dialog load when first opened.
 * Resolves to the dashboard once it is created, or undefined when the dialog closed without one;
 * then focus returns to what opened it.
 */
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
