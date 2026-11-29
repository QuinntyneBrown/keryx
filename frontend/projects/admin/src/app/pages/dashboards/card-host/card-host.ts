import {
  type AfterViewInit,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import {
  ApiProblem,
  type CardData,
  type CardSize,
  type CardType,
  DASHBOARDS_API,
  type DashboardCard,
} from '@kx/api';
import { Router } from '@angular/router';
import { DashCard, type DashCardBody, type MenuItem } from '@kx/components';
import { CARD_SIZES, cardTitle, skeletonDelay } from '@kx/domain';
import { CardDataPool } from '../../../dashboards/card-data-pool';
import { CARD_ACTIONS, chosenSize, sizeAction } from '../cards/card-actions';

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
  events_list: () => import('../cards/events-list'),
  latest_articles: () => import('../cards/latest-articles'),
  source_health: () => import('../cards/source-health'),
  run_status: () => import('../cards/run-status'),
  source_feed: () => import('../cards/source-feed'),
};

/**
 * One card of the dashboard shown: its made or given title, its size and its body (L2-106). The
 * first time the card comes into view it imports its type's view and asks the page's pool for
 * its data by the dashboard's and its own id (ADR 0018); a skeleton stands in only after 300 ms,
 * and a failure stays in the card with "Try again". A card whose type is not built yet keeps its
 * place, reads "Not available yet" and requests nothing (ADR 0021). Its observer, timer and
 * request end with it.
 */
@Component({
  selector: 'kx-card-host',
  imports: [DashCard],
  templateUrl: './card-host.html',
  styleUrl: './card-host.scss',
})
export class CardHost implements AfterViewInit {
  private readonly api = inject(DASHBOARDS_API);
  private readonly pool = inject(CardDataPool);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly router = inject(Router);
  private readonly controller = new AbortController();
  private readonly skeleton = skeletonDelay();
  private observer: IntersectionObserver | null = null;

  readonly dashboardId = input.required<string>();
  readonly card = input.required<DashboardCard>();
  /** Edit layout: the card's menu adds "Move earlier" and "Move later" (L2-104 AC3). */
  readonly editing = input(false);
  /**
   * The drag code is attached: the card draws its grip and resize corner, which work from the
   * moment they show (ADR 0024).
   */
  readonly handles = input(false);
  /** Whether the card is first or last in the order: its move that way is disabled (L2-104 AC5). */
  readonly first = input(false);
  readonly last = input(false);

  /**
   * "Configure…" was chosen in the card's menu, or "Configure card" on its removed source (`true`):
   * the page opens the Configure card dialog.
   */
  readonly configure = output<boolean>();

  /** "Remove" was chosen in the card's menu: the page takes the card off (L2-103 AC5). */
  readonly remove = output<void>();

  /** A size was chosen in the card's menu: the page resizes the card (L2-104 AC2). */
  readonly sizeChosen = output<CardSize>();

  /** "Move earlier" (-1) or "Move later" (+1) was chosen in edit mode (L2-104 AC3). */
  readonly moved = output<-1 | 1>();

  /** The card's menu: "Configure…", the five sizes with its own checked, and "Remove" (L2-104 AC2). */
  protected readonly menu = computed<readonly MenuItem[]>(() => {
    const size = this.card().size;
    return [
      { id: CARD_ACTIONS.configure, label: 'Configure…', icon: 'settings' },
      ...CARD_SIZES.map((each, index) => ({
        id: sizeAction(each.size),
        label: each.name,
        radio: true,
        checked: each.size === size,
        divider: index === 0,
      })),
      ...(this.editing()
        ? [
            {
              id: CARD_ACTIONS.moveEarlier,
              label: 'Move earlier',
              icon: 'arrow-up' as const,
              disabled: this.first(),
              divider: true,
            },
            {
              id: CARD_ACTIONS.moveLater,
              label: 'Move later',
              icon: 'arrow-down' as const,
              disabled: this.last(),
            },
          ]
        : []),
      { id: CARD_ACTIONS.remove, label: 'Remove', icon: 'trash', danger: true },
    ];
  });

  protected readonly title = computed(() => cardTitle(this.card()));
  private readonly shown = signal<DashCardBody | null>(null);

  protected readonly body = computed<DashCardBody>(
    () => this.shown() ?? (VIEWS[this.card().type] ? { kind: 'waiting' } : { kind: 'unavailable' }),
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.observer?.disconnect();
      this.skeleton.cancel();
      this.controller.abort();
    });
  }

  ngAfterViewInit(): void {
    if (!VIEWS[this.card().type]) return;
    // The host and the card draw no box of their own: the card's section is what comes into view.
    const section = this.host.nativeElement.querySelector('section');
    if (!section) return;
    this.observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        this.observer?.disconnect();
        this.observer = null;
        void this.load();
      }
    });
    this.observer.observe(section);
  }

  /** Opens a failing source's run in the app (L2-045 AC3). */
  protected navigate(href: string): void {
    void this.router.navigateByUrl(href);
  }

  protected choose(id: string): void {
    const size = chosenSize(id);
    if (size) {
      if (size !== this.card().size) this.sizeChosen.emit(size);
    } else if (id === CARD_ACTIONS.configure || id === CARD_ACTIONS.configureSource) {
      this.configure.emit(id === CARD_ACTIONS.configureSource);
    } else if (id === CARD_ACTIONS.remove) {
      this.remove.emit();
    } else if (id === CARD_ACTIONS.moveEarlier || id === CARD_ACTIONS.moveLater) {
      this.moved.emit(id === CARD_ACTIONS.moveEarlier ? -1 : 1);
    }
  }

  /** Reads the card again after its error (L2-106 AC3). */
  protected retry(): void {
    this.shown.set(null);
    void this.load();
  }

  /** Imports the type's view and reads the data through the pool, and shows the body. */
  private async load(): Promise<void> {
    const module = VIEWS[this.card().type];
    if (!module) return;
    const signal = this.controller.signal;
    const card = this.card();
    this.skeleton.run(() => this.shown.set({ kind: 'loading', lines: linesFor(card) }));
    try {
      const [view, data] = await Promise.all([
        module(),
        this.pool.run(() => this.api.cardData(this.dashboardId(), card.id, signal), signal),
      ]);
      if (!signal.aborted) this.shown.set(view.view(data, new Date(), card));
    } catch (error) {
      if (signal.aborted) return;
      this.shown.set({
        kind: 'error',
        reference: (error instanceof ApiProblem ? error.reference : undefined) ?? null,
      });
    } finally {
      this.skeleton.cancel();
    }
  }
}

/** The skeleton's text lines: two on a short card, five on a tall one. */
function linesFor(card: DashboardCard): number {
  return card.size === 'small' || card.size === 'wide' ? 2 : 5;
}
