import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, input, TemplateRef } from '@angular/core';
import type { CardSize } from '@kx/api';

/** One cell of the grid: what it holds is drawn by the `cell` template. */
export interface BentoCell {
  readonly id: string;
  readonly size: CardSize;
}

/** What the `cell` template is given: the cell, as `let-cell`. */
export interface BentoCellContext<T extends BentoCell = BentoCell> {
  $implicit: T;
}

/**
 * The bento grid of a dashboard (docs/design-system/components/bento.html): 4 columns from
 * 1280 px, 2 from 768 px and 1 below, packed densely without changing the reading order. It draws
 * each cell's `bento__item` itself, so its own stylesheet spans each one by its size; what a cell
 * holds is the `cell` template's (ADR 0008). The grid is a group named by `label`.
 */
@Component({
  selector: 'kx-bento',
  imports: [NgTemplateOutlet],
  templateUrl: './bento.html',
  styleUrl: './bento.scss',
})
export class Bento<T extends BentoCell = BentoCell> {
  readonly cells = input.required<readonly T[]>();
  readonly cell = input.required<TemplateRef<BentoCellContext<T>>>();
  /** The group's name: "<dashboard name> cards". */
  readonly label = input.required<string>();
  /** Edit layout: the grid is marked `bento--editing` (L2-104 AC3). */
  readonly editing = input(false, { transform: booleanAttribute });
}
