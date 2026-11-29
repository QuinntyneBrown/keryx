import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import {
  ApiProblem,
  type CardChanges,
  DASHBOARDS_API,
  type Dashboard,
  type DashboardCard,
  type NewCard,
} from '@kx/api';
import { arrangeCards, type LayoutChange } from '@kx/domain';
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

/** One card taken off; the screen shows it gone at once. */
interface RemoveChange {
  kind: 'remove';
  cardId: string;
}

/**
 * One card moved or resized; the screen shows it at once. It is sent as the whole layout, laid
 * onto the dashboard as last saved when its turn comes.
 */
interface ArrangeChange {
  kind: 'layout';
  change: LayoutChange;
}

/** The dashboard's new name (L2-101 AC5). */
interface RenameChange {
  kind: 'rename';
  name: string;
}

/** A change to the dashboard shown, as one request saves it (Arrange cards design). */
export type DashboardChange =
  AddChange | ConfigureChange | RemoveChange | ArrangeChange | RenameChange;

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
  /**
   * The cards taken off and not yet saved: the screen shows the dashboard without them, and a
   * failed removal puts its card back (ADR 0023).
   */
  readonly removing = signal<ReadonlySet<string>>(new Set());
  /** The moves and resizes not yet saved, in the order made (L2-104). */
  private readonly arranging = signal<readonly LayoutChange[]>([]);
  /**
   * The cards the screen shows: the dashboard as saved, with each move and resize not yet saved
   * laid on in order, and without the cards being removed.
   */
  readonly cards = computed<readonly DashboardCard[]>(() => {
    const removing = this.removing();
    return this.arranging()
      .reduce((cards, change) => arrangeCards(cards, change), this.store.dashboard()?.cards ?? [])
      .filter((card) => !removing.has(card.id));
  });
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

  /**
   * Takes a card off at once and resolves once its removal is saved; a refusal puts the card back
   * and rejects with its `ApiProblem` (L2-103 AC5, L2-105 AC3).
   */
  async remove(cardId: string): Promise<void> {
    this.removing.update((ids) => new Set([...ids, cardId]));
    try {
      await this.enqueue({ kind: 'remove', cardId });
    } finally {
      this.removing.update((ids) => new Set([...ids].filter((id) => id !== cardId)));
    }
  }

  /**
   * Renames the dashboard and resolves once it is saved; a refusal rejects with its `ApiProblem`
   * (L2-101 AC5). Nothing is shown before the answer, as for the card dialogs (ADR 0023).
   */
  async rename(name: string): Promise<void> {
    await this.enqueue({ kind: 'rename', name });
  }

  /**
   * Moves or resizes a card at once and resolves once the layout is saved; a refusal takes the
   * change off the screen and rejects with its `ApiProblem` (L2-104, L2-105 AC3, AC4).
   */
  async arrange(change: LayoutChange): Promise<void> {
    this.arranging.update((changes) => [...changes, change]);
    try {
      await this.enqueue({ kind: 'layout', change });
    } finally {
      this.arranging.update((changes) => changes.filter((each) => each !== change));
    }
  }

  /**
   * Resolves once no change is sent or waiting, however each ended: the screen waits for it
   * before another dashboard opens or the screen is left (ADR 0025).
   */
  async settled(): Promise<void> {
    while (this.pending() > 0) await this.tail;
  }

  private enqueue(change: DashboardChange): Promise<Dashboard> {
    this.pending.update((count) => count + 1);
    const made = this.conflicts;
    const sent = this.tail
      .then(() => this.send(change, made))
      .finally(() => this.pending.update((count) => count - 1));
    this.tail = sent.catch(() => undefined);
    return sent;
  }

  private async send(change: DashboardChange, made: number): Promise<Dashboard> {
    const shown = this.store.dashboard();
    if (made !== this.conflicts) throw new ApiProblem(412, CONFLICT);
    if (!shown) throw new Error('No dashboard is shown.');
    const signal = this.controller.signal;
    try {
      const saved = await this.request(shown, change, signal);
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

  /** The one request that saves a change. */
  private request(
    shown: Dashboard,
    change: DashboardChange,
    signal: AbortSignal,
  ): Promise<Dashboard> {
    const { id, version } = shown;
    switch (change.kind) {
      case 'add':
        return this.api.addCard(id, change.card, version, signal);
      case 'configure':
        return this.api.updateCard(id, change.cardId, change.changes, version, signal);
      case 'remove':
        return this.api.removeCard(id, change.cardId, version, signal);
      case 'rename':
        return this.api.rename(id, change.name, version, signal);
      case 'layout': {
        const layout = arrangeCards(shown.cards, change.change).map((card) => ({
          id: card.id,
          size: card.size,
        }));
        return this.api.saveLayout(shown.id, layout, version, signal);
      }
    }
  }
}
