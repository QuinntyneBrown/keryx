import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  ElementRef,
  inject,
  input,
  type TemplateRef,
} from '@angular/core';

/** A column of a `kx-table`. */
export interface TableColumn {
  /** Names the template in the table's `cells` that fills its cells. */
  key: string;
  label: string;
  /** The record's own column: its name, and on narrow screens what the hidden columns held. */
  primary?: boolean;
  /** Right-aligned, with tabular figures. */
  numeric?: boolean;
  /** Secondary text. */
  muted?: boolean;
  /** Shown only from the large breakpoint; the primary cell shows its value below that. */
  wide?: boolean;
  /** Kept on one line, such as a time. */
  nowrap?: boolean;
  /**
   * Hidden while a detail panel sits beside the table between 1024 and 1535 px (`split`); the
   * primary cell then shows its value in a context line.
   */
  optional?: boolean;
  /** The fixed-width last column of row actions. */
  actions?: boolean;
  /** The actions column fits a word, such as "Revoke", rather than an icon. */
  actionsWide?: boolean;
  /** The heading is read by assistive technology only. */
  hiddenLabel?: boolean;
}

/**
 * A data table (docs/design-system/components/table.html): a hairline-edged wrapper that scrolls
 * sideways when it must, a visually hidden caption, an overline head and a row per item. It draws
 * the rows and cells itself, so its stylesheet reaches them; each cell's content comes from the
 * consumer's template for that column, given in `cells`. The server pages every table.
 */
@Component({
  selector: 'kx-table',
  imports: [NgTemplateOutlet],
  templateUrl: './table.html',
  styleUrl: './table.scss',
})
export class Table {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Says what the rows are and their order: "Sources, failing first". */
  readonly caption = input.required<string>();
  readonly columns = input.required<readonly TableColumn[]>();
  readonly rows = input.required<readonly unknown[]>();
  /** A row's stable identity, so a changed page reuses the rows it can. */
  readonly rowKey = input.required<(row: unknown) => string>();
  /** A row's state shown as a modifier (`table__row--revoked`); its words say it too. */
  readonly rowModifier = input<(row: unknown) => string | null>(() => null);
  /**
   * A detail panel sits beside the table (the frame's `app__main--split`): between 1024 and
   * 1535 px its `optional` columns hide so the rest fit.
   */
  readonly split = input(false, { transform: booleanAttribute });

  /**
   * The template that fills each column's cells, by column key; each gets its row as `let-row`.
   * An input rather than a content query: a signal content query adds about 6.6 kB to the
   * initial bundle (ADR 0008).
   */
  readonly cells = input.required<Readonly<Record<string, TemplateRef<{ $implicit: unknown }>>>>();

  /** Moves focus to the caption, as after a new page loads, so reading starts at the table. */
  focusCaption(): void {
    this.host.nativeElement.querySelector<HTMLElement>('caption')?.focus();
  }

  protected rowClass(row: unknown): string | null {
    const modifier = this.rowModifier()(row);
    return modifier ? `table__row--${modifier}` : null;
  }

  protected template(key: string): TemplateRef<{ $implicit: unknown }> | null {
    return this.cells()[key] ?? null;
  }

  protected headClass(column: TableColumn): string | null {
    return this.classes(column, false);
  }

  protected cellClass(column: TableColumn): string | null {
    return this.classes(column, true);
  }

  private classes(column: TableColumn, cell: boolean): string | null {
    const classes = [
      cell && column.primary ? 'table__primary' : '',
      cell && column.muted ? 'table__muted' : '',
      cell && column.nowrap ? 'table__nowrap' : '',
      column.numeric ? 'num' : '',
      column.wide ? 'from-lg' : '',
      column.optional ? 'table__optional' : '',
      !cell && column.actions ? 'table__col-actions' : '',
      !cell && column.actionsWide ? 'table__col-actions table__col-actions--wide' : '',
    ].filter(Boolean);
    return classes.length ? classes.join(' ') : null;
  }
}
