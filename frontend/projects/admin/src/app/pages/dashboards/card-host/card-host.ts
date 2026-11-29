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
  type RunDetail,
} from '@kx/api';
import { Router } from '@angular/router';
import { DashCard, type DashCardBody, type MenuItem } from '@kx/components';
import { CARD_SIZES, cadenceOf, cardTitle, skeletonDelay } from '@kx/domain';
import { CardDataPool } from '../../../dashboards/card-data-pool';
import { LiveCardScheduler } from '../../../dashboards/live-card-scheduler';
import { CollectionWatcher } from '../../../schedule/collection-watcher';
import { ScheduleStore } from '../../../schedule/schedule-store';
import { CARD_ACTIONS, chosenSize, sizeAction } from '../cards/card-actions';

/**
 * A type's view module: it turns the card's data into the body the card draws, and a live type
 * merges a later answer into the one shown.
 */
interface CardView {
  view(data: CardData, now: Date, card: DashboardCard): DashCardBody;
  merge?(previous: CardData, next: CardData): { data: CardData; added: number };
  /** The run in progress the data names, which the shell's watcher follows (decision 26). */
  running?(data: CardData): { id: string; started_at: string } | null;
  /** A read of the run in progress taken into the data (L2-107 AC3), or the data as it was. */
  advance?(data: CardData, run: RunDetail): CardData;
}

/** The view module of each card type, each its own lazy chunk (L2-111 AC1). */
const VIEWS: Record<CardType, () => Promise<CardView>> = {
  metric: () => import('../cards/metric'),
  latest_event: () => import('../cards/latest-event'),
  events_list: () => import('../cards/events-list'),
  latest_articles: () => import('../cards/latest-articles'),
  source_health: () => import('../cards/source-health'),
  run_status: () => import('../cards/run-status'),
  source_feed: () => import('../cards/source-feed'),
  live_feed: () => import('../cards/live-feed'),
};

/**
 * One card of the dashboard shown: its made or given title, its size and its body (L2-106). The
 * first time the card comes into view it imports its type's view and asks the page's pool for
 * its data by the dashboard's and its own id (ADR 0018); a skeleton stands in only after 300 ms,
 * and a failure stays in the card with "Try again". A live type is then read again on the page's
 * schedule, each answer merged into what it shows; a failed later read keeps what it shows. Its
 * observer stays on to tell the schedule when it leaves and comes back into view. Its observer,
 * timers and request end with it.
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
  private readonly scheduler = inject(LiveCardScheduler);
  private readonly watcher = inject(CollectionWatcher);
  private readonly clock = inject(ScheduleStore).now;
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

  /** A later read brought this many items the card did not show: the page sums them (L2-107 AC7). */
  readonly arrived = output<number>();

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
  /** A live, collection or metric card shows its data with "Pause live updates" (L2-107 AC5). */
  protected readonly live = computed(
    () => this.loaded() !== null && cadenceOf(this.card().type) !== 'run_end',
  );
  protected readonly paused = signal(false);
  /** Whether the card's section is in view, which the observer keeps telling (L2-107 AC6). */
  private inView = false;
  /** A state before or instead of data: waiting, loading or the error. */
  private readonly shown = signal<DashCardBody | null>(null);
  /** The data shown and its type's view, which a later answer merges into. */
  private readonly loaded = signal<{ readonly view: CardView; readonly data: CardData } | null>(
    null,
  );
  /** When the data was last answered: the time a body reads is never older. */
  private readonly answeredAt = signal(0);
  /** The shell's clock (every 30 s), so a countdown moves between reads (L2-107 AC3). */
  private readonly now = computed(
    () => new Date(Math.max(this.clock().getTime(), this.answeredAt())),
  );

  protected readonly body = computed<DashCardBody>(() => {
    const loaded = this.loaded();
    if (loaded) return loaded.view.view(loaded.data, this.now(), this.card());
    return this.shown() ?? { kind: 'waiting' };
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    this.watcher.onRead((run) => {
      const loaded = this.loaded();
      if (loaded?.view.advance)
        this.loaded.set({ ...loaded, data: loaded.view.advance(loaded.data, run) });
    }, destroyRef);
    destroyRef.onDestroy(() => {
      this.observer?.disconnect();
      this.scheduler.remove(this.card().id);
      this.skeleton.cancel();
      this.controller.abort();
    });
  }

  ngAfterViewInit(): void {
    // The host and the card draw no box of their own: the card's section is what comes into view.
    const section = this.host.nativeElement.querySelector('section');
    if (!section) return;
    // The first sight loads the card; later sights and departures start and stop its reads.
    let seen = false;
    this.observer = new IntersectionObserver((entries) => {
      const entry = entries.at(-1);
      if (!entry) return;
      this.inView = entry.isIntersecting;
      this.scheduler.setInView(this.card().id, this.inView);
      if (this.inView && !seen) {
        seen = true;
        void this.load();
      }
    });
    this.observer.observe(section);
  }

  /** Pauses or resumes the card's reads; resuming reads it once at once (L2-107 AC5). */
  protected togglePause(): void {
    this.paused.update((paused) => !paused);
    this.scheduler.setPaused(this.card().id, this.paused());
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
    this.loaded.set(null);
    void this.load();
  }

  /**
   * Reads a live card again and merges the answer into what it shows (L2-107 AC1, AC2). While
   * the watcher follows the run this card shows, the watcher's reads advance it instead, so the
   * run is read by one poll (L2-058 AC2).
   */
  private async refresh(view: CardView): Promise<void> {
    const signal = this.controller.signal;
    const card = this.card();
    const shown = this.loaded()?.data;
    const following = shown && view.running?.(shown);
    if (following && view.advance && this.watcher.active()?.id === following.id) return;
    const next = await this.pool.run(
      () => this.api.cardData(this.dashboardId(), card.id, signal),
      signal,
    );
    if (signal.aborted) return;
    const merged = shown && view.merge ? view.merge(shown, next) : { data: next, added: 0 };
    this.show(view, merged.data);
    if (merged.added > 0) this.arrived.emit(merged.added);
  }

  /** Shows the data, and hands the run in progress it names to the watcher if not followed yet. */
  private show(view: CardView, data: CardData): void {
    this.answeredAt.set(Date.now());
    this.loaded.set({ view, data });
    const run = view.running?.(data);
    if (run && this.watcher.active()?.id !== run.id) this.watcher.track(run);
  }

  /** Imports the type's view and reads the data through the pool, and shows the body. */
  private async load(): Promise<void> {
    const module = VIEWS[this.card().type];
    const signal = this.controller.signal;
    const card = this.card();
    this.skeleton.run(() => this.shown.set({ kind: 'loading', lines: linesFor(card) }));
    try {
      const [view, data] = await Promise.all([
        module(),
        this.pool.run(() => this.api.cardData(this.dashboardId(), card.id, signal), signal),
      ]);
      if (signal.aborted) return;
      this.show(view, data);
      this.scheduler.add(card.id, cadenceOf(card.type), () => this.refresh(view), this.inView);
      this.scheduler.setPaused(card.id, this.paused());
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
