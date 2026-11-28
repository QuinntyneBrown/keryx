import type { CardSize } from '@kx/api';

/**
 * The sizes of the default dashboard's nine cards, in order (L2-100 AC2): the skeleton a
 * dashboard opened by its address shows when the list, which gives its own sizes, is slower.
 */
export const DEFAULT_LAYOUT_SIZES: readonly CardSize[] = [
  'large',
  'small',
  'small',
  'wide',
  'tall',
  'tall',
  'wide',
  'small',
  'small',
];
