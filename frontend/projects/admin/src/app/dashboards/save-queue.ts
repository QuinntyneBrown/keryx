import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { DASHBOARDS_API, type Dashboard, type NewCard } from '@kx/api';
import { DashboardsStore } from './dashboards-store';

/** A card to add, at the end or at its position. */
interface AddChange {
  kind: 'add';
  card: NewCard;
}

/** A change to the dashboard shown, as one request saves it (Arrange cards design). */
export type DashboardChange = AddChange;

/**
 * The Dashboards screen's save queue (Arrange cards design, L2-105): each change is sent with the
 * version of the dashboard as last saved, one at a time in the order made, so no two saves of one
 * dashboard are in flight and no older answer lands after a newer one (AC4). Each answer is the
 * dashboard as saved, which the store then shows. Provided on the routed screen; leaving aborts
 * the change in flight and sends no more.
 */
@Injectable()
export class DashboardSaveQueue {
  private readonly api = inject(DASHBOARDS_API);
  private readonly store = inject(DashboardsStore);
  private readonly controller = new AbortController();
  /** The last change sent or waiting; the next waits for it. */
  private tail: Promise<unknown> = Promise.resolve();
  /** How many changes are sent or waiting. */
  readonly pending = signal(0);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.controller.abort());
  }

  /**
   * Adds a card at the end, or at its position, and resolves to its id once saved; a refusal
   * rejects with its `ApiProblem` (L2-103 AC2). Nothing is shown before the answer (ADR 0023).
   */
  async add(card: NewCard): Promise<string | null> {
    const before = new Set(this.store.dashboard()?.cards.map((shown) => shown.id));
    const saved = await this.enqueue({ kind: 'add', card });
    return saved.cards.find((shown) => !before.has(shown.id))?.id ?? null;
  }

  private enqueue(change: DashboardChange): Promise<Dashboard> {
    this.pending.update((count) => count + 1);
    const sent = this.tail.then(() => this.send(change));
    this.tail = sent.catch(() => undefined);
    return sent.finally(() => this.pending.update((count) => count - 1));
  }

  private async send(change: DashboardChange): Promise<Dashboard> {
    const shown = this.store.dashboard();
    if (!shown) throw new Error('No dashboard is shown.');
    const signal = this.controller.signal;
    const saved = await this.api.addCard(shown.id, change.card, shown.version, signal);
    if (!signal.aborted) this.store.saved(saved);
    return saved;
  }
}
