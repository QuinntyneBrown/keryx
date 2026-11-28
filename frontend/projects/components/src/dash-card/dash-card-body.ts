/**
 * What a dashboard card shows in its body, one shape per state and per card type. The admin app
 * turns a card's data into this value; the card draws it.
 *
 * - `waiting`: its data is on its way, under 300 ms so far: nothing is drawn yet.
 * - `loading`: a skeleton of `lines` text lines under a title line.
 * - `unavailable`: its type is not built yet (ADR 0021).
 * - `metric`: a number, its window, and its change on the window before in words, if it has one.
 */
export type DashCardBody =
  | { readonly kind: 'waiting' }
  | { readonly kind: 'loading'; readonly lines: number }
  | { readonly kind: 'unavailable' }
  | {
      readonly kind: 'metric';
      readonly value: string;
      readonly window: string;
      readonly change: { readonly direction: 'up' | 'down' | 'none'; readonly text: string } | null;
    };
