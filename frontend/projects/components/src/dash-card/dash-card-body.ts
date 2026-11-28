/**
 * What a dashboard card shows in its body, one shape per state and per card type. The admin app
 * turns a card's data into this value; the card draws it.
 *
 * - `waiting`: its data is on its way, under 300 ms so far: nothing is drawn yet.
 * - `loading`: a skeleton of `lines` text lines under a title line.
 * - `unavailable`: its type is not built yet (ADR 0021).
 * - `metric`: a number, its window, and its change on the window before in words, if it has one.
 * - `event`: one event: its labels, its title (a link only when `href` is http(s)), when and
 *   where, who published it, when it was first seen, and the link to where it was found.
 * - `empty`: nothing to show, and why.
 * - `error`: its data did not load: the reference to quote, and "Try again" (`retry`).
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
    }
  | {
      readonly kind: 'event';
      readonly category: string | null;
      readonly region: string;
      readonly title: string;
      readonly href: string | null;
      readonly start: string;
      readonly until: string | null;
      readonly place: string;
      readonly publisher: string;
      readonly firstSeen: string;
      readonly host: string | null;
    }
  | { readonly kind: 'empty'; readonly title: string; readonly text: string }
  | { readonly kind: 'error'; readonly reference: string | null };
