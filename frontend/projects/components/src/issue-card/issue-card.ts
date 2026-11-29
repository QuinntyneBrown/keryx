import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, computed, input, output } from '@angular/core';
import { Icon } from '../icon/icon';
import { Skeleton } from '../skeleton/skeleton';

/**
 * A second link an issue card carries in its foot (ADR 0027): its words ("Open redeemedrun.ca",
 * "Find in Sources"), what a screen reader hears after them (": Toronto church fitness"), and
 * where it leads: outside Keryx in a new tab (`external`), or in the app through `navigate`.
 */
export interface IssueCardSite {
  readonly text: string;
  readonly detail: string | null;
  readonly href: string;
  readonly external: boolean;
}

/**
 * One open issue (docs/design-system/components/issue-card.html): its severity as an icon and a
 * word a screen reader hears ("Error:"), its title, what it is about and when it occurred. Every
 * text is bound as text. With a `site`, the card holds its run link and, after it, the site's
 * link in its foot: two sibling links, never one inside the other (ADR 0027).
 */
@Component({
  selector: 'kx-issue-card',
  imports: [Icon, NgTemplateOutlet, Skeleton],
  templateUrl: './issue-card.html',
  styleUrl: './issue-card.scss',
})
export class IssueCard {
  readonly severity = input<'error' | 'warning'>('error');
  /** The severity in words, read before the title ("Error:"). */
  readonly severityWord = input('');
  readonly title = input('');
  /** What the issue is about ("Redeemed Run Club Toronto"); none for a run-wide issue. */
  readonly source = input<string | null>(null);
  readonly meta = input('');
  /** The issue is still being read: skeletons in the card's shape stand in (L2-046 AC1). */
  readonly loading = input(false, { transform: booleanAttribute });

  /** Where the card leads: the run the issue belongs to (L2-045 AC3); none for a plain card. */
  readonly href = input<string | null>(null);
  /** The source's own link, in the card's foot beside the run link; none on Overview. */
  readonly site = input<IssueCardSite | null>(null);
  /** A plain click on the card's link, for the app's router; other clicks are the browser's. */
  readonly navigate = output<string>();

  protected readonly icon = computed(() => (this.severity() === 'error' ? 'danger' : 'warning'));

  protected follow(event: MouseEvent, href: string): void {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    this.navigate.emit(href);
  }
}
