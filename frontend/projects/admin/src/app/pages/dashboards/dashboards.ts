import { Component, computed, DestroyRef, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DASHBOARDS_API } from '@kx/api';
import { Badge, Btn, Empty, Icon, PageBody, PageHeader } from '@kx/components';
import { DashboardsStore } from '../../dashboards/dashboards-store';
import { HttpDashboardsApi } from '../../dashboards/http-dashboards-api';

/**
 * Dashboards (docs/mocks/pages/dashboards/): the person's own dashboard of cards (L2-100). The
 * bare address opens the default and replaces itself with the default's (L2-100 AC4); another
 * person's dashboard, or none, is "not found" (AC5). The header's actions arrive with their
 * journeys (ADR 0021).
 */
@Component({
  selector: 'kx-dashboards',
  imports: [Badge, Btn, Empty, Icon, PageBody, PageHeader],
  templateUrl: './dashboards.html',
  styleUrl: './dashboards.scss',
  providers: [{ provide: DASHBOARDS_API, useClass: HttpDashboardsApi }, DashboardsStore],
})
export default class Dashboards {
  protected readonly store = inject(DashboardsStore);
  private readonly router = inject(Router);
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

  protected retry(): void {
    void this.store.retry(() => this.read());
  }

  protected navigate(href: string): void {
    void this.router.navigateByUrl(href);
  }
}
