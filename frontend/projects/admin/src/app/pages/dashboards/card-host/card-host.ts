import { Component, computed, input } from '@angular/core';
import type { CardType, DashboardCard } from '@kx/api';
import { DashCard, type DashCardBody } from '@kx/components';
import { cardTitle } from '@kx/domain';

/** The card types the admin app can draw so far; the others arrive in later journeys (ADR 0021). */
const BUILT: ReadonlySet<CardType> = new Set<CardType>(['metric', 'latest_event']);

/**
 * One card of the dashboard shown: its made or given title, its size and its body. A card whose
 * type is not built yet keeps its place and reads "Not available yet", and requests nothing.
 */
@Component({
  selector: 'kx-card-host',
  imports: [DashCard],
  templateUrl: './card-host.html',
  styleUrl: './card-host.scss',
})
export class CardHost {
  readonly card = input.required<DashboardCard>();

  protected readonly title = computed(() => cardTitle(this.card()));

  protected readonly body = computed<DashCardBody>(() =>
    BUILT.has(this.card().type) ? { kind: 'waiting' } : { kind: 'unavailable' },
  );
}
