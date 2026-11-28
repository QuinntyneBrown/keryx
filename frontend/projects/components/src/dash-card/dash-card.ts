import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, computed, input } from '@angular/core';
import type { CardSize } from '@kx/api';
import { Badge } from '../badge/badge';
import { Cluster } from '../cluster/cluster';
import { Icon } from '../icon/icon';
import { Skeleton } from '../skeleton/skeleton';
import type { DashCardBody } from './dash-card-body';

/** The widths of a skeleton's text lines, in turn. */
const LINE_WIDTHS = [80, 60, 80, 40, 60] as const;

/**
 * One card of a dashboard (docs/design-system/components/dash-card.html): a region named by its
 * title, with its body drawn from `body`. A `placeholder` card stands in, hidden from assistive
 * technology, while the dashboard itself loads.
 */
@Component({
  selector: 'kx-dash-card',
  imports: [Badge, Cluster, Icon, NgTemplateOutlet, Skeleton],
  templateUrl: './dash-card.html',
  styleUrl: './dash-card.scss',
})
export class DashCard {
  /** The card's id, which names its heading. */
  readonly cardId = input('');
  readonly heading = input('');
  readonly size = input.required<CardSize>();
  readonly body = input<DashCardBody>({ kind: 'waiting' });
  /** A skeleton standing in for a card not yet known: no heading, hidden, busy. */
  readonly placeholder = input(false, { transform: booleanAttribute });

  /** The decorative icon of a metric's change: the words carry the direction. */
  protected readonly trends = { up: 'trend-up', down: 'trend-down', none: 'trend-flat' } as const;

  protected readonly headingId = computed(() => `${this.cardId()}-title`);

  /** The skeleton's text lines: two on a short card, five on a tall one. */
  protected readonly lines = computed(() => {
    const body = this.body();
    const count =
      body.kind === 'loading'
        ? body.lines
        : this.size() === 'small' || this.size() === 'wide'
          ? 2
          : 5;
    return LINE_WIDTHS.slice(0, count);
  });
}
