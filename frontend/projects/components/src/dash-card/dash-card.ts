import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, computed, input, output } from '@angular/core';
import type { CardSize } from '@kx/api';
import { Badge } from '../badge/badge';
import { Btn } from '../btn/btn';
import { Cluster } from '../cluster/cluster';
import { Icon } from '../icon/icon';
import { IssueCard } from '../issue-card/issue-card';
import { Menu, type MenuItem } from '../menu/menu';
import { Progress } from '../progress/progress';
import { Skeleton } from '../skeleton/skeleton';
import { Spinner } from '../spinner/spinner';
import { Stack } from '../stack/stack';
import type { DashCardBody } from './dash-card-body';

/** The widths of a skeleton's text lines, in turn. */
const LINE_WIDTHS = [80, 60, 80, 40, 60] as const;

/**
 * One card of a dashboard (docs/design-system/components/dash-card.html): a region named by its
 * title, with its body drawn from `body` and its options from `menu`, each emitted by id as
 * `chosen`. A `placeholder` card stands in, hidden from assistive technology, while the
 * dashboard itself loads.
 */
@Component({
  selector: 'kx-dash-card',
  imports: [
    Badge,
    Btn,
    Cluster,
    Icon,
    IssueCard,
    Menu,
    NgTemplateOutlet,
    Progress,
    Skeleton,
    Spinner,
    Stack,
  ],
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
  /**
   * Edit layout: the card draws its grip and its resize corner, pointer affordances whose
   * keyboard equivalents are its menu's items, and marks its section `data-editing` (L2-104 AC3).
   */
  readonly editing = input(false, { transform: booleanAttribute });

  /**
   * A live card (L2-107 AC5): while it shows its data, its foot has "Pause live updates", which
   * reads "Resume live updates" while `paused`; each press emits `pauseToggled`.
   */
  readonly live = input(false, { transform: booleanAttribute });
  readonly paused = input(false, { transform: booleanAttribute });

  /** "Pause live updates" or "Resume live updates" was pressed. */
  readonly pauseToggled = output<void>();

  /** The decorative icon of a metric's change: the words carry the direction. */
  protected readonly trends = { up: 'trend-up', down: 'trend-down', none: 'trend-flat' } as const;

  /** The card's options, "Options for <title>"; none draws no button. */
  readonly menu = input<readonly MenuItem[]>([]);

  /** An option of the card's menu, or its state's action, was chosen: its id. */
  readonly chosen = output<string>();

  /** "Try again" on a card whose data did not load. */
  readonly retry = output<void>();

  /** A plain click on a failing source's issue, which opens its run, for the app's router. */
  readonly navigate = output<string>();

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
