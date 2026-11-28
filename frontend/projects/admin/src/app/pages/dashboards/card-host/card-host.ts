import { Component, computed, DestroyRef, inject, input, type OnInit, signal } from '@angular/core';
import { type CardData, type CardType, DASHBOARDS_API, type DashboardCard } from '@kx/api';
import { DashCard, type DashCardBody } from '@kx/components';
import { cardTitle } from '@kx/domain';

/** A type's view module: it turns the card's data into the body the card draws. */
interface CardView {
  view(data: CardData, now: Date, card: DashboardCard): DashCardBody;
}

/**
 * The view module of each card type built so far, each its own lazy chunk (L2-111 AC1). The other
 * types arrive in later journeys (ADR 0021).
 */
const VIEWS: Partial<Record<CardType, () => Promise<CardView>>> = {
  metric: () => import('../cards/metric'),
  latest_event: () => import('../cards/latest-event'),
};

/**
 * One card of the dashboard shown: its made or given title, its size and its body. It imports its
 * type's view and reads its own data by the dashboard's and its own id (L2-106 AC1). A card whose
 * type is not built yet keeps its place, reads "Not available yet" and requests nothing.
 */
@Component({
  selector: 'kx-card-host',
  imports: [DashCard],
  templateUrl: './card-host.html',
  styleUrl: './card-host.scss',
})
export class CardHost implements OnInit {
  private readonly api = inject(DASHBOARDS_API);
  private readonly controller = new AbortController();

  readonly dashboardId = input.required<string>();
  readonly card = input.required<DashboardCard>();

  protected readonly title = computed(() => cardTitle(this.card()));
  private readonly shown = signal<DashCardBody | null>(null);

  protected readonly body = computed<DashCardBody>(
    () => this.shown() ?? (VIEWS[this.card().type] ? { kind: 'waiting' } : { kind: 'unavailable' }),
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => this.controller.abort());
  }

  ngOnInit(): void {
    void this.load();
  }

  /** Imports the type's view and reads the data together, and shows the body. */
  private async load(): Promise<void> {
    const module = VIEWS[this.card().type];
    if (!module) return;
    const signal = this.controller.signal;
    try {
      const [view, data] = await Promise.all([
        module(),
        this.api.cardData(this.dashboardId(), this.card().id, signal),
      ]);
      if (!signal.aborted) this.shown.set(view.view(data, new Date(), this.card()));
    } catch {
      // A card's failure is its own state, which arrives with the card states.
    }
  }
}
