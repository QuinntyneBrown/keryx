import { Component, input } from '@angular/core';

/** The icons drawn so far; each is added from the design system's set when a screen needs it. */
export type IconName =
  | 'more'
  | 'pencil'
  | 'refresh'
  | 'trash'
  | 'sign-in'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'lock'
  | 'settings'
  | 'plus'
  | 'rss'
  | 'globe'
  | 'instagram'
  | 'calendar'
  | 'calendar-days'
  | 'search'
  | 'close'
  | 'key'
  | 'copy'
  | 'articles'
  | 'overview'
  | 'dashboards'
  | 'star'
  | 'trend-up'
  | 'trend-down'
  | 'trend-flat'
  | 'map-pin'
  | 'runs'
  | 'circle'
  | 'loader'
  | 'arrow-right'
  | 'inbox'
  | 'chevron-left'
  | 'chevron-right'
  | 'chevron-down'
  | 'play'
  | 'pause'
  | 'external'
  | 'download'
  | 'eye'
  | 'eye-off'
  | 'sliders'
  | 'check'
  | 'grip'
  | 'resize'
  | 'arrow-up'
  | 'arrow-down';

@Component({ selector: 'kx-icon', templateUrl: './icon.html', styleUrl: './icon.scss' })
export class Icon {
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly name = input.required<IconName>();
}
