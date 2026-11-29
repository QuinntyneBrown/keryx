import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiProblem, type CardSize, DASHBOARDS_API, type DashboardCard, NOTIFIER } from '@kx/api';
import {
  Alert,
  Badge,
  Bento,
  Btn,
  DashCard,
  Empty,
  Icon,
  Menu,
  type MenuItem,
  PageBody,
  PageHeader,
} from '@kx/components';
import {
  cardTitle,
  dashboardCountLabel,
  DEFAULT_LAYOUT_SIZES,
  FeedAnnouncer,
  MAX_DASHBOARD_CARDS,
  moveAnnouncement,
  sizeAnnouncement,
} from '@kx/domain';
import { CardDataPool } from '../../dashboards/card-data-pool';
import { LiveCardScheduler } from '../../dashboards/live-card-scheduler';
import type { EditLayout } from '../../dashboards/edit-layout';
import { DashboardsStore } from '../../dashboards/dashboards-store';
import { HttpDashboardsApi } from '../../dashboards/http-dashboards-api';
import { DashboardSaveQueue } from '../../dashboards/save-queue';
import { CardHost } from './card-host/card-host';

/** The switcher's and More's action that opens "New dashboard" (no dashboard id has this shape). */
const NEW_DASHBOARD = 'new-dashboard';

/**
 * Dashboards (docs/mocks/pages/dashboards/): the person's own dashboard of cards (L2-100). The
 * bare address opens the default and replaces itself with the default's (L2-100 AC4); another
 * person's dashboard, or none, is "not found" (AC5). "Add card" opens the Add card dialog
 * (L2-103); the header's other actions arrive with their journeys (ADR 0021).
 */
@Component({
  selector: 'kx-dashboards',
  imports: [Alert, Badge, Bento, Btn, CardHost, DashCard, Empty, Icon, Menu, PageBody, PageHeader],
  templateUrl: './dashboards.html',
  styleUrl: './dashboards.scss',
  providers: [
    { provide: DASHBOARDS_API, useClass: HttpDashboardsApi },
    DashboardsStore,
    DashboardSaveQueue,
    CardDataPool,
    LiveCardScheduler,
  ],
})
export default class Dashboards {
  protected readonly store = inject(DashboardsStore);
  protected readonly queue = inject(DashboardSaveQueue);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly notifier = inject(NOTIFIER);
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
   * and the other cards, and a change of title or size alone, read nothing (L2-103 AC4). A card
   * being removed is already gone (L2-103 AC5), and a move or resize shows at once (L2-104).
   */
  protected readonly cells = computed(() =>
    this.queue.cards().map((card) => ({
      id: `${card.id} ${JSON.stringify(card.settings)}`,
      size: card.size,
      card,
    })),
  );

  /**
   * The switcher's button: the dashboard shown, or "Your dashboards" when none is, and how many
   * the person keeps (L2-100 AC6).
   */
  protected readonly switcherText = computed(() =>
    this.store.state() === 'not_found'
      ? 'Your dashboards'
      : (this.store.dashboard()?.name ?? this.store.summary()?.name ?? 'Your dashboards'),
  );
  protected readonly switcherDetail = computed(() =>
    dashboardCountLabel(this.store.list()?.total ?? 0),
  );

  /** The person's dashboards, oldest first, the one shown checked and the default marked. */
  protected readonly switcherItems = computed<MenuItem[]>(() => {
    const shown = this.store.state() === 'not_found' ? null : this.store.summary()?.id;
    return [
      ...(this.store.list()?.items ?? []).map((item) => ({
        id: item.id,
        label: item.name,
        radio: true,
        checked: item.id === shown,
        ...(item.is_default ? { badge: 'Default' } : {}),
      })),
      { id: NEW_DASHBOARD, label: 'New dashboard', icon: 'plus', divider: true },
    ];
  });

  /** The More menu's name: "More actions for <name>" (L2-100 AC6). */
  protected readonly moreLabel = computed(() => `More actions for ${this.heading()}`);

  /**
   * The More menu: New dashboard, Rename, and Set as default but not on the default (Keep named
   * dashboards design, L2-101 AC6).
   */
  protected readonly moreItems = computed<MenuItem[]>(() => [
    { id: NEW_DASHBOARD, label: 'New dashboard', icon: 'plus' },
    { id: 'rename', label: 'Rename', icon: 'pencil' },
    ...(this.isDefault()
      ? []
      : [{ id: 'default', label: 'Set as default', icon: 'star' as const }]),
    {
      id: 'delete',
      label: 'Delete dashboard',
      icon: 'trash',
      danger: true,
      divider: true,
      ...(this.onlyDashboard()
        ? { disabled: true, reason: 'Your only dashboard can’t be deleted' }
        : {}),
    },
  ]);

  /** The owner keeps one dashboard: it cannot be deleted (L2-101 AC8). */
  private readonly onlyDashboard = computed(() => (this.store.list()?.total ?? 1) <= 1);

  /** A dashboard is shown: its header offers "Add card". */
  protected readonly shown = computed(
    () => this.store.state() === 'ready' && this.store.dashboard() !== null,
  );

  /** The dashboard holds as many cards as it may: "Add card" is unavailable (L2-103 AC3). */
  protected readonly full = computed(
    () => this.shown() && (this.store.dashboard()?.cards.length ?? 0) >= MAX_DASHBOARD_CARDS,
  );

  /** Edit layout is on: "Done", the notice, and each card's grip and corner (L2-104 AC3). */
  protected readonly editing = signal(false);
  /** Edit mode's drag and drop, attached while edit mode is on (ADR 0024). */
  private layout: EditLayout | null = null;
  /** The drag code is attached: the cards draw their grips and corners (ADR 0024). */
  protected readonly dragging = signal(false);
  /** Ends edit mode on Escape; added on entry and removed on exit (Arrange cards design). */
  private readonly escape = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && !event.defaultPrevented) this.setEditing(false);
  };

  /** The polite announcement of the last layout change ("Next event is now wide", L2-104 AC2). */
  protected readonly announcement = signal('');
  /** A live feed's new items, one polite summary at most every 30 s, in the same region (L2-107 AC7). */
  private readonly feeds = new FeedAnnouncer((summary) => this.announcement.set(summary));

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
      // Edit mode belongs to the dashboard it was started on (ADR 0025).
      this.setEditing(false);
      void this.read();
    });
    inject(DestroyRef).onDestroy(() => {
      params.unsubscribe();
      document.removeEventListener('keydown', this.escape);
      this.detachLayout();
      this.feeds.destroy();
    });
  }

  /** A card's later read brought new items: they join the next summary. */
  protected arrived(card: DashboardCard, count: number): void {
    this.feeds.arrived(cardTitle(card), count);
  }

  /**
   * Whether the screen may be left or another dashboard opened: once the saves on their way are
   * in, with no warning (ADR 0025).
   */
  async leave(): Promise<boolean> {
    await this.queue.settled();
    return true;
  }

  /**
   * A dashboard chosen in the switcher opens with a history entry (L2-100 AC7); "New dashboard"
   * opens its dialog.
   */
  protected choose(id: string): void {
    if (id === NEW_DASHBOARD) {
      void this.newDashboard();
      return;
    }
    if (id === this.store.dashboard()?.id && this.store.state() === 'ready') return;
    void this.router.navigate(['/dashboards', id]);
  }

  /**
   * "New dashboard": once it is created, it opens at its own address with a history entry and
   * "Dashboard created" says so (L2-101 AC1).
   */
  private async newDashboard(): Promise<void> {
    const { openNewDashboard } = await import('../../dashboards/dashboard-dialogs');
    const created = await openNewDashboard(this.injector);
    if (!created) return;
    await this.router.navigate(['/dashboards', created.id]);
    this.notifier.notify({
      tone: 'success',
      title: 'Dashboard created',
      text: `${created.name} is open. Add cards for what you watch.`,
    });
  }

  /** An action of the More menu. */
  protected act(id: string): void {
    if (id === NEW_DASHBOARD) void this.newDashboard();
    else if (id === 'rename') void this.rename();
    else if (id === 'default') void this.setDefault();
    else if (id === 'delete') void this.deleteDashboard();
  }

  /**
   * "Delete dashboard": once it is deleted, the default opens in place of its address, so Back
   * does not lead to it, and "Dashboard deleted" says so (L2-101 AC7, AC8, L2-100 AC7).
   */
  private async deleteDashboard(): Promise<void> {
    const dashboard = this.store.dashboard();
    const list = this.store.list();
    if (!dashboard || !list) return;
    const next = dashboard.is_default
      ? (list.items.find((item) => item.id !== dashboard.id)?.name ?? null)
      : null;
    const { openDeleteDashboard } = await import('../../dashboards/dashboard-dialogs');
    const defaultId = await openDeleteDashboard(this.injector, {
      id: dashboard.id,
      name: dashboard.name,
      cards: dashboard.cards.length,
      nextDefault: next,
    });
    if (!defaultId) return;
    const opened = this.store.list()?.items.find((item) => item.id === defaultId)?.name;
    await this.router.navigate(['/dashboards', defaultId], { replaceUrl: true });
    this.notifier.notify({
      tone: 'success',
      title: 'Dashboard deleted',
      text: opened
        ? `${dashboard.name} was deleted. ${opened} is open.`
        : `${dashboard.name} was deleted.`,
    });
  }

  /**
   * "Set as default": once saved, the dashboard is marked "Default" and the change is announced
   * politely, with no notification; a failure notifies with "Try again" (L2-101 AC6, L2-105 AC3).
   */
  private async setDefault(): Promise<void> {
    const dashboard = this.store.dashboard();
    if (!dashboard) return;
    try {
      await this.store.setDefault(dashboard.id);
      this.announcement.set(`${dashboard.name} is now your default dashboard`);
    } catch (error) {
      this.failed(error, `Keryx couldn’t make ${dashboard.name} your default.`, () =>
        this.setDefault(),
      );
    }
  }

  /**
   * "Rename": once the name is saved, the heading and the switcher show it and "Dashboard
   * renamed" says so (L2-101 AC5).
   */
  private async rename(): Promise<void> {
    const dashboard = this.store.dashboard();
    if (!dashboard) return;
    const { openRenameDashboard } = await import('../../dashboards/dashboard-dialogs');
    if (!(await openRenameDashboard(this.injector, dashboard.name))) return;
    this.notifier.notify({
      tone: 'success',
      title: 'Dashboard renamed',
      text: `It is now called ${this.store.dashboard()?.name ?? dashboard.name}.`,
    });
  }

  /** "Edit layout" and "Done": edit mode on or off (L2-104 AC3). */
  protected toggleEditing(): void {
    this.setEditing(!this.editing());
  }

  private setEditing(on: boolean): void {
    if (on === this.editing()) return;
    this.editing.set(on);
    if (on) {
      document.addEventListener('keydown', this.escape);
      void this.attachLayout();
    } else {
      document.removeEventListener('keydown', this.escape);
      this.detachLayout();
    }
  }

  /**
   * Imports edit mode's drag and drop on the first "Edit layout" and attaches it to the grid
   * shown (ADR 0024); a mode ended before the import arrives attaches nothing.
   */
  private async attachLayout(): Promise<void> {
    let startEditLayout: typeof import('../../dashboards/edit-layout').startEditLayout;
    try {
      ({ startEditLayout } = await import('../../dashboards/edit-layout'));
    } catch {
      return; // Without the drag code, each card's menu still sizes and moves it (WCAG 2.5.7).
    }
    if (!this.editing() || this.layout) return;
    this.layout = startEditLayout(this.host.nativeElement, {
      moved: (from, to) => {
        const card = this.cells()[from]?.card;
        if (card) void this.place(card, to, false);
      },
      resized: (index, size) => {
        const card = this.cells()[index]?.card;
        if (card) void this.resize(card, size);
      },
    });
    this.dragging.set(true);
  }

  private detachLayout(): void {
    this.layout?.dispose();
    this.layout = null;
    this.dragging.set(false);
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

  /**
   * "Remove": the card is off at once, focus moves to the card that takes its place (the one before
   * when it was last, "Add card" when none is left) and "Card removed" offers Undo. A removal
   * whose save fails is put back and says so with "Try again" (L2-103 AC5, L2-105 AC3).
   */
  protected async remove(card: DashboardCard): Promise<void> {
    const dashboard = this.store.dashboard();
    if (!dashboard) return;
    const shown = this.cells().map((cell) => cell.card);
    const position = shown.findIndex((each) => each.id === card.id);
    const next = shown[position + 1] ?? shown[position - 1];
    const title = cardTitle(card);
    const removal = this.queue.remove(card.id);
    if (next) this.focusHeading(next.id);
    else this.focusAddCard();
    this.notifier.notify({
      tone: 'info',
      title: 'Card removed',
      text: `${title} was removed from ${dashboard.name}.`,
      action: { label: 'Undo', run: () => void this.undo(card, position) },
    });
    try {
      await removal;
    } catch (error) {
      this.failed(error, `Keryx couldn’t remove ${title}. It is back as it was.`, () =>
        this.remove(card),
      );
    }
  }

  /**
   * A size from the card's menu: the card takes it at once, the change is announced, and the
   * layout is saved; a failed save puts the size back and offers "Try again" (L2-104 AC2, L2-105).
   */
  protected async resize(card: DashboardCard, size: CardSize): Promise<void> {
    const title = cardTitle(card);
    this.announcement.set(sizeAnnouncement(title, size));
    try {
      await this.queue.arrange({ kind: 'resize', cardId: card.id, size });
    } catch (error) {
      this.failed(
        error,
        `Keryx couldn’t save the new size of ${title}. It is back as it was.`,
        () => this.resize(card, size),
      );
    }
  }

  /**
   * "Move earlier" or "Move later": the card takes the place before or after at once, focus
   * stays on its options button, its new place is announced and the layout is saved; a failed
   * save puts it back and offers "Try again" (L2-104 AC5, L2-105 AC3).
   */
  protected move(card: DashboardCard, delta: -1 | 1): Promise<void> {
    const to = this.cells().findIndex((cell) => cell.card.id === card.id) + delta;
    return this.place(card, to, true);
  }

  /**
   * A card at a place in the order, from its menu or dropped by its grip (L2-104 AC4, AC5): it
   * shows there at once, the move is announced and the layout saved; `focus` keeps focus on its
   * options button after the grid has moved it.
   */
  private async place(card: DashboardCard, to: number, focus: boolean): Promise<void> {
    const count = this.cells().length;
    if (to < 0 || to >= count) return;
    const title = cardTitle(card);
    this.announcement.set(moveAnnouncement(title, to + 1, count));
    const moving = this.queue.arrange({ kind: 'move', cardId: card.id, to });
    if (focus) this.focusOptions(card.id);
    try {
      await moving;
    } catch (error) {
      this.failed(
        error,
        `Keryx couldn’t save the new place of ${title}. It is back as it was.`,
        () => this.place(card, to, focus),
      );
    }
  }

  /** Undo: the removed card is added back at its place with its settings, title and size. */
  private async undo(card: DashboardCard, position: number): Promise<void> {
    try {
      const id = await this.queue.add({
        type: card.type,
        settings: card.settings,
        ...(card.title ? { title: card.title } : {}),
        size: card.size,
        position,
      });
      if (id) this.focusHeading(id);
    } catch (error) {
      this.failed(error, `Keryx couldn’t put ${cardTitle(card)} back.`, () =>
        this.undo(card, position),
      );
    }
  }

  /**
   * A change was refused: a conflict is said by the page; any other failure notifies danger with
   * "Try again" (L2-105 AC3). A change dropped because the screen was left says nothing.
   */
  private failed(error: unknown, text: string, again: () => Promise<void>): void {
    if (!(error instanceof ApiProblem) || error.code === 'dashboard_conflict') return;
    this.notifier.notify({
      tone: 'danger',
      title: 'Your change wasn’t saved',
      text,
      action: { label: 'Try again', run: () => void again() },
    });
  }

  /** Moves focus to "Add card" once the screen shows it, as when the last card was removed. */
  private focusAddCard(): void {
    afterNextRender(
      () =>
        [...this.host.nativeElement.querySelectorAll<HTMLElement>('.page-header__actions .btn')]
          .find((button) => button.textContent?.trim() === 'Add card')
          ?.focus(),
      { injector: this.injector },
    );
  }

  /** Moves focus to a card's options button once the grid has moved it. */
  private focusOptions(cardId: string): void {
    afterNextRender(
      () =>
        document
          .getElementById(`${cardId}-title`)
          ?.closest('section')
          ?.querySelector<HTMLElement>('.dash-card__head .icon-btn')
          ?.focus(),
      { injector: this.injector },
    );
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
