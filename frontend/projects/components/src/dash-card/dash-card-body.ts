/**
 * What a dashboard card shows in its body, one shape per state and per card type. The admin app
 * turns a card's data into this value; the card draws it.
 *
 * - `waiting`: its data is on its way, under 300 ms so far: nothing is drawn yet.
 * - `loading`: a skeleton of `lines` text lines under a title line.
 * - `unavailable`: its type is not built yet (ADR 0021).
 */
export type DashCardBody =
  | { readonly kind: 'waiting' }
  | { readonly kind: 'loading'; readonly lines: number }
  | { readonly kind: 'unavailable' };
