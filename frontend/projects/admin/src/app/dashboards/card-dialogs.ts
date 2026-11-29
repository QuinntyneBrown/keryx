import { Injector } from '@angular/core';
import type { AddCardData } from '../pages/dashboards/add-card-dialog/add-card-dialog';

/**
 * Opens "Add a card" on the dashboard shown (L2-103 AC1). The dialog and the CDK dialog load when
 * first opened.
 * Resolves to the new card's id once it is saved, or undefined when the dialog closed without one.
 */
export async function openAddCard(
  injector: Injector,
  dashboardName: string,
): Promise<string | undefined> {
  const opener = document.activeElement;
  const [{ Dialog }, dialog] = await Promise.all([
    import('@angular/cdk/dialog'),
    import('../pages/dashboards/add-card-dialog/add-card-dialog'),
  ]);
  const ref = injector.get(Dialog).open<string>(dialog.AddCardDialog, {
    injector,
    data: { dashboardName } satisfies AddCardData,
    ariaModal: true,
    ariaLabelledBy: dialog.ADD_CARD_TITLE_ID,
    ariaDescribedBy: dialog.ADD_CARD_DESCRIPTION_ID,
    autoFocus: 'input[name="card-type"]:checked',
    restoreFocus: false,
    backdropClass: 'kx-backdrop',
  });
  return new Promise((resolve) =>
    ref.closed.subscribe((id) => {
      // Saved, focus moves to the new card's heading; otherwise back to what opened the dialog.
      if (!id && opener instanceof HTMLElement) opener.focus();
      resolve(id);
    }),
  );
}
