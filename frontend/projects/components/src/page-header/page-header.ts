import { Component, input } from '@angular/core';

/**
 * The top of every screen (docs/design-system/components/page-header.html): its name as the one
 * `h1`, a sentence of context, and the screen's main action in `[slot=actions]`. A screen of
 * named things (Dashboards) names itself in `caption` above the heading, and puts what belongs
 * beside the heading (a "Default" badge) in `[slot=heading]`.
 */
@Component({
  selector: 'kx-page-header',
  templateUrl: './page-header.html',
  styleUrl: './page-header.scss',
})
export class PageHeader {
  readonly title = input.required<string>();
  readonly description = input<string>();
  /** The screen's name, above a heading that names the thing shown. */
  readonly caption = input<string>();
}
