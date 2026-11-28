import { Component, computed, input } from '@angular/core';

/**
 * Children side by side, wrapping, with an even gap and centred on one line
 * (docs/design-system/components/stack.html, "cluster"): `xs` 4 px, `sm` 6 px, the default 8 px,
 * `md` 12 px.
 */
@Component({ selector: 'kx-cluster', templateUrl: './cluster.html', styleUrl: './cluster.scss' })
export class Cluster {
  readonly gap = input<'xs' | 'sm' | 'default' | 'md'>('default');

  protected readonly classes = computed(() =>
    this.gap() === 'default' ? 'cluster' : `cluster cluster--${this.gap()}`,
  );
}
