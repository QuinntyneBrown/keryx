import { afterNextRender, Component, computed, DestroyRef, inject, Injector } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DASHBOARDS_API, type DashboardCard } from '@kx/api';
import {
  Alert,
  Badge,
  Bento,
  Btn,
  DashCard,
  Empty,
  Icon,
  PageBody,
  PageHeader,
} from '@kx/components';
import { DEFAULT_LAYOUT_SIZES, MAX_DASHBOARD_CARDS } from '@kx/domain';
import { CardDataPool } from '../../dashboards/card-data-pool';
import { DashboardsStore } from '../../dashboards/dashboards-store';
import { HttpDashboardsApi } from '../../dashboards/http-dashboards-api';
import { DashboardSaveQueue } from '../../dashboards/save-queue';
import { CardHost } from './card-host/card-host';

/**
 * Dashboards (docs/mocks/pages/dashboards/): the person's own dashboard of cards (L2-100). The
 * bare address opens the default and replaces itself with the default's (L2-100 AC4); another
 * person's dashboard, or none, is "not found" (AC5). "Add card" opens the Add card dialog
 * (L2-103); the header's other actions arrive with their journeys (ADR 0021).
 */
@Component({
  selector: 'kx-dashboards',
  imports: [Alert, Badge, Bento, Btn, CardHost, DashCard, Empty, Icon, PageBody, PageHeader],
  templateUrl: './dashboards.html',
  styleUrl: './dashboards.scss',
  providers: [
    { provide: DASHBOARDS_API, useClass: HttpDashboardsApi },
    DashboardsStore,
    DashboardSaveQueue,
    CardDataPool,
  ],
})
export default class Dashboards {
  protected readonly store = inject(DashboardsStore);
  protected readonly queue = inject(DashboardSaveQueue);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  /** The id the address names, or null on the bare address. */
  private id: string | null = null;

  /** The heading: the dashboard's name once known, "Dashboard not found", or the screen's name. */
  protected readonly heading = computed(() => {
    if (this.store.state() === 'not_found') return 'Dashboard not found';
    return this.store.dashboard()?.name ?? this.store.summary()?.name ?? 'Dashboards';
  });

  /** Whether the dashboard shown is the person's default, marked "Default" in words. */
  protected readonly isDefault = computed(
    () =>
      this.store.state() !== 'not_found' &&
      (this.store.dashboard()?.is_default ?? this.store.summary()?.is_default ?? false),
  );

  /**
   * The grid's cells, one per card in its saved order. A cell is keyed by its card's id and
   * settings, so a card configured with other settings is drawn afresh and reads its data again,
   * and the other cards, and a change of title or size alone, read nothing (L2-103 AC4).
   */
  protected readonly cells = computed(() =>
    (this.store.dashboard()?.cards ?? []).map((card) => ({
      id: `${card.id} ${JSON.stringify(card.settings)}`,
      size: card.size,
      card,
    })),
  );

  /** A dashboard is shown: its header offers "Add card". */
  protected readonly shown = computed(
    () => this.store.state() === 'ready' && this.store.dashboard() !== null,
  );

  /** The dashboard holds as many cards as it may: "Add card" is unavailable (L2-103 AC3). */
  protected readonly full = computed(
    () => this.shown() && (this.store.dashboard()?.cards.length ?? 0) >= MAX_DASHBOARD_CARDS,
  );

  /** The grid's name: "<dashboard name> cards". */
  protected readonly label = computed(() => `${this.heading()} cards`);

  /**
   * While the dashboard loads, one skeleton per card in its saved sizes from the list, or the
   * default layout's when the list is slower (L2-109 AC1).
   */
  protected readonly skeletons = computed(() =>
    (this.store.summary()?.sizes ?? DEFAULT_LAYOUT_SIZES).map((size, index) => ({
      id: `skeleton-${index}`,
      size,
    })),
  );

  constructor() {
    const params = inject(ActivatedRoute).paramMap.subscribe((map) => {
      this.id = map.get('id');
      void this.read();
    });
    inject(DestroyRef).onDestroy(() => params.unsubscribe());
  }

  /** Opens the dashboard the address names, or moves to the default's address. */
  private async read(): Promise<void> {
    if (this.id) {
      await this.store.open(this.id);
      return;
    }
    const id = await this.store.openDefault();
    if (id) {
      await this.router.navigate(['/dashboards', id], { replaceUrl: true });
    }
  }

  /**
   * Opens "Add a card"; once the card is saved, focus moves to its heading and it loads its data
   * as it comes into view (L2-103 AC2).
   */
  protected async addCard(): Promise<void> {
    const dashboard = this.store.dashboard();
    if (!dashboard || this.full()) return;
    const { openAddCard } = await import('../../dashboards/card-dialogs');
    const id = await openAddCard(this.injector, dashboard.name);
    if (id) this.focusHeading(id);
  }

  /**
   * Opens "Configure card" on a card; once it is saved, focus moves to the card's heading and the
   * card shows data for its new settings (L2-103 AC4).
   */
  protected async configure(card: DashboardCard, sourceRemoved: boolean): Promise<void> {
    const { openConfigureCard } = await import('../../dashboards/card-dialogs');
    if (!(await openConfigureCard(this.injector, card, sourceRemoved))) return;
    this.focusHeading(card.id);
  }

  /** Moves focus to a card's heading once the grid shows it. */
  private focusHeading(cardId: string): void {
    afterNextRender(() => document.getElementById(`${cardId}-title`)?.focus(), {
      injector: this.injector,
    });
  }

  /** "Reload dashboard" after a conflict: the dashboard as it is now (L2-105 AC2). */
  protected reload(): void {
    void this.store.retry(() => this.read());
  }

  protected retry(): void {
    void this.store.retry(() => this.read());
  }

  protected navigate(href: string): void {
    void this.router.navigateByUrl(href);
  }
}
