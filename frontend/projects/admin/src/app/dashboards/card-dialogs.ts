import { Injector } from '@angular/core';
import type { DashboardCard } from '@kx/api';
import type { AddCardData } from '../pages/dashboards/add-card-dialog/add-card-dialog';
import type { ConfigureCardData } from '../pages/dashboards/configure-card-dialog/configure-card-dialog';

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

/**
 * Opens "Configure card" on one card (L2-103 AC4), from its menu or from a removed source's
 * "Configure card". Resolves to true once the card is saved; closed without saving, focus returns
 * to what opened the dialog.
 */
export async function openConfigureCard(
  injector: Injector,
  card: DashboardCard,
  sourceRemoved: boolean,
): Promise<boolean> {
  const opener = document.activeElement;
  const [{ Dialog }, dialog] = await Promise.all([
    import('@angular/cdk/dialog'),
    import('../pages/dashboards/configure-card-dialog/configure-card-dialog'),
  ]);
  const ref = injector.get(Dialog).open<boolean>(dialog.ConfigureCardDialog, {
    injector,
    data: { card, sourceRemoved } satisfies ConfigureCardData,
    ariaModal: true,
    ariaLabelledBy: dialog.CONFIGURE_CARD_TITLE_ID,
    ariaDescribedBy: dialog.CONFIGURE_CARD_DESCRIPTION_ID,
    autoFocus: '#card-title',
    restoreFocus: false,
    backdropClass: 'kx-backdrop',
  });
  return new Promise((resolve) =>
    ref.closed.subscribe((saved) => {
      if (!saved && opener instanceof HTMLElement) opener.focus();
      resolve(saved === true);
    }),
  );
}
