import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import {
  ApiProblem,
  type CardChanges,
  DASHBOARDS_API,
  type Dashboard,
  type NewCard,
} from '@kx/api';
import { DashboardsStore } from './dashboards-store';

const CONFLICT = 'dashboard_conflict';

/** A card to add, at the end or at its position. */
interface AddChange {
  kind: 'add';
  card: NewCard;
}

/** One card's new title, settings or size. */
interface ConfigureChange {
  kind: 'configure';
  cardId: string;
  changes: CardChanges;
}

/** A change to the dashboard shown, as one request saves it (Arrange cards design). */
export type DashboardChange = AddChange | ConfigureChange;

/**
 * The Dashboards screen's save queue (Arrange cards design, L2-105): each change is sent with the
 * version of the dashboard as last saved, one at a time in the order made, so no two saves of one
 * dashboard are in flight and no older answer lands after a newer one (AC4). Each answer is the
 * dashboard as saved, which the store then shows. A `412` drops every change still waiting and
 * the store shows the conflict (AC2). Provided on the routed screen; leaving aborts the change in
 * flight and sends no more.
 */
@Injectable()
export class DashboardSaveQueue {
  private readonly api = inject(DASHBOARDS_API);
  private readonly store = inject(DashboardsStore);
  private readonly controller = new AbortController();
  /** The last change sent or waiting; the next waits for it. */
  private tail: Promise<unknown> = Promise.resolve();
  /** How many changes are sent or waiting. */
  private readonly pending = signal(0);
  /** Counts the conflicts: a change waiting since before the last one is dropped. */
  private conflicts = 0;
  /** "Saving…" while a change is on its way, "Saved" once every one is in (L2-105 AC1). */
  readonly status = computed(() => (this.pending() > 0 ? 'saving' : 'saved'));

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

  /**
   * Configures one card and resolves once it is saved; a refusal rejects with its `ApiProblem`
   * (L2-103 AC4). Nothing is shown before the answer (ADR 0023).
   */
  async configure(cardId: string, changes: CardChanges): Promise<void> {
    await this.enqueue({ kind: 'configure', cardId, changes });
  }

  private enqueue(change: DashboardChange): Promise<Dashboard> {
    this.pending.update((count) => count + 1);
    const made = this.conflicts;
    const sent = this.tail.then(() => this.send(change, made));
    this.tail = sent.catch(() => undefined);
    return sent.finally(() => this.pending.update((count) => count - 1));
  }

  private async send(change: DashboardChange, made: number): Promise<Dashboard> {
    const shown = this.store.dashboard();
    if (made !== this.conflicts) throw new ApiProblem(412, CONFLICT);
    if (!shown) throw new Error('No dashboard is shown.');
    const signal = this.controller.signal;
    try {
      const saved =
        change.kind === 'add'
          ? await this.api.addCard(shown.id, change.card, shown.version, signal)
          : await this.api.updateCard(
              shown.id,
              change.cardId,
              change.changes,
              shown.version,
              signal,
            );
      if (!signal.aborted) this.store.saved(saved);
      return saved;
    } catch (error) {
      if (error instanceof ApiProblem && error.code === CONFLICT && !signal.aborted) {
        this.conflicts += 1;
        this.store.conflict.set(true);
      }
      throw error;
    }
  }
}
