import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import {
  ApiProblem,
  DASHBOARDS_API,
  type Dashboard,
  type DashboardPage,
  type NewDashboard,
} from '@kx/api';
import { skeletonDelay } from '@kx/domain';

/** What the screen shows in place of a dashboard, or `ready` when it shows one (L2-109). */
export type DashboardsState = 'loading' | 'ready' | 'not_found' | 'error';

/**
 * The Dashboards screen's state, held only while the screen is shown: the person's dashboards,
 * the one shown and the page state. Provided on the routed screen, so its requests and timer end
 * with the visit (L2-089, L2-111 AC3).
 */
@Injectable()
export class DashboardsStore {
  private readonly api = inject(DASHBOARDS_API);
  private readonly controller = new AbortController();
  private readonly skeleton = skeletonDelay();

  /** The person's dashboards; reading them creates the default on a first visit (ADR 0020). */
  readonly list = signal<DashboardPage | null>(null);
  readonly dashboard = signal<Dashboard | null>(null);
  readonly state = signal<DashboardsState>('loading');
  /** The reference of the failure the page error shows. */
  readonly reference = signal<string | null>(null);
  /** The first answer has taken over 300 ms: the page is marked busy (L2-109 AC1). */
  readonly slow = signal(false);
  /** Try again is repeating the requests. */
  readonly retrying = signal(false);
  /**
   * A change was refused because the dashboard changed in another tab: the screen says so until
   * the dashboard is read again (L2-105 AC2).
   */
  readonly conflict = signal(false);
  /** The id of the dashboard asked for, before it has arrived. */
  private readonly wanted = signal<string | null>(null);

  /** The list's entry for the dashboard asked for: its name and sizes while it loads. */
  readonly summary = computed(() => {
    const id = this.wanted();
    return this.list()?.items.find((item) => item.id === id) ?? null;
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.controller.abort();
      this.skeleton.cancel();
    });
  }

  /**
   * Reads the list and resolves to the default's id, or null when the read failed. The page stays
   * loading: the screen moves to the default's address, where it is read (L2-100 AC4).
   */
  async openDefault(): Promise<string | null> {
    const signal = this.begin();
    try {
      const list = await this.api.list(signal);
      if (signal.aborted) return null;
      this.list.set(list);
      this.wanted.set(list.default_id);
      return list.default_id;
    } catch (error) {
      this.fail(error, signal);
      return null;
    } finally {
      this.settle();
    }
  }

  /**
   * Reads the list and the dashboard `id` in parallel; the page state follows the dashboard's
   * answer, and a retry's error stays until both are in.
   */
  async open(id: string): Promise<void> {
    this.wanted.set(id);
    if (this.dashboard()?.id !== id) this.dashboard.set(null);
    const signal = this.begin();
    try {
      // The list names the dashboard and gives its sizes as soon as it answers, so a slow
      // dashboard's header and skeletons have them (L2-109 AC1); its failure alone costs nothing.
      const listed = this.api.list(signal).then(
        (list) => {
          if (!signal.aborted) this.list.set(list);
        },
        () => undefined,
      );
      const [, shown] = await Promise.all([listed, this.api.get(id, signal)]);
      if (signal.aborted) return;
      this.dashboard.set(shown);
      this.conflict.set(false);
      this.state.set('ready');
    } catch (error) {
      this.fail(error, signal);
    } finally {
      this.settle();
    }
  }

  /**
   * Creates a dashboard and resolves to it once saved; a refusal rejects with its `ApiProblem`
   * (L2-101 AC1 to AC4). The list gains it at once, so the switcher names it as it opens.
   */
  async create(request: NewDashboard): Promise<Dashboard> {
    const created = await this.api.create(request, this.controller.signal);
    this.list.update(
      (list) =>
        list && {
          ...list,
          items: [
            ...list.items,
            {
              id: created.id,
              name: created.name,
              is_default: false,
              card_count: created.cards.length,
              sizes: created.cards.map((card) => card.size),
              created_at: new Date().toISOString(),
            },
          ],
          total: list.total + 1,
        },
    );
    return created;
  }

  /**
   * Makes the dashboard the default and, once saved, marks it so in the header and the switcher,
   * the previous default no longer marked (L2-101 AC6); a refusal rejects with its `ApiProblem`.
   */
  async setDefault(id: string): Promise<void> {
    const answered = await this.api.setDefault(id, this.controller.signal);
    const shown = this.dashboard();
    if (shown?.id === id) this.dashboard.set({ ...shown, is_default: answered.is_default });
    this.list.update(
      (list) =>
        list && {
          ...list,
          default_id: id,
          items: list.items.map((item) => ({ ...item, is_default: item.id === id })),
        },
    );
  }

  /**
   * Deletes the dashboard and resolves to the default's id once it is gone: the list loses it and
   * marks the default (L2-101 AC7, AC8); a refusal rejects with its `ApiProblem`.
   */
  async remove(id: string): Promise<string> {
    const defaultId = await this.api.remove(id, this.controller.signal);
    this.list.update(
      (list) =>
        list && {
          ...list,
          default_id: defaultId,
          items: list.items
            .filter((item) => item.id !== id)
            .map((item) => ({ ...item, is_default: item.id === defaultId })),
          total: list.total - 1,
        },
    );
    return defaultId;
  }

  /** A change was saved: the screen shows the dashboard as the API answered it (L2-105). */
  saved(dashboard: Dashboard): void {
    if (this.dashboard()?.id === dashboard.id) this.dashboard.set(dashboard);
    // The switcher names it as saved (L2-101 AC5).
    const list = this.list();
    if (!list?.items.some((item) => item.id === dashboard.id && item.name !== dashboard.name)) {
      return;
    }
    this.list.set({
      ...list,
      items: list.items.map((item) =>
        item.id === dashboard.id ? { ...item, name: dashboard.name } : item,
      ),
    });
  }

  /** Starts a read: loading, unless the page error stays until the answers are in; busy after 300 ms. */
  private begin(): AbortSignal {
    if (this.state() !== 'error') this.state.set('loading');
    this.skeleton.run(() => this.slow.set(true));
    return this.controller.signal;
  }

  /** A refusal is the not-found state or the page error, with its reference (L2-109 AC3, AC4). */
  private fail(error: unknown, signal: AbortSignal): void {
    if (signal.aborted) return;
    const problem = error instanceof ApiProblem ? error : null;
    this.reference.set(problem?.reference ?? null);
    this.state.set(problem?.code === 'dashboard_not_found' ? 'not_found' : 'error');
  }

  private settle(): void {
    this.skeleton.cancel();
    this.slow.set(false);
  }

  /** Repeats the read after the page error, busy meanwhile (L2-073 AC3). */
  async retry(read: () => Promise<unknown>): Promise<void> {
    this.retrying.set(true);
    try {
      await read();
    } finally {
      this.retrying.set(false);
    }
  }
}
