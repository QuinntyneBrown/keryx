import type { CardSize } from '@kx/api';
import { nearestCardSize } from '@kx/domain';

/** What edit mode's pointer gestures ask of the page, by the cards' places in the grid. */
export interface EditLayoutHandlers {
  /** A card dragged by its grip from one place was dropped on the card at another. */
  moved(from: number, to: number): void;
  /** A card's resize corner was released at another size. */
  resized(index: number, size: CardSize): void;
}

/** Ends edit mode's pointer gestures, releasing every listener they hold. */
export interface EditLayout {
  dispose(): void;
}

const GRID = '.bento';
const ITEM = ':scope > .bento__item';
const GRIP = '.dash-card__grip';
const CORNER = '.dash-card__resize';
/** How far the pointer moves before a press on a grip becomes a drag, in CSS pixels. */
const THRESHOLD = 4;
/** How near the viewport's top or bottom a drag scrolls the page, and by how much a move. */
const EDGE = 48;
const STEP = 16;

/**
 * Edit mode's drag and drop (ADR 0024): Pointer Events on the grid already shown inside `root`,
 * so no card is drawn again and the cards keep Angular's order until the page moves one. It is
 * imported only when edit mode starts, so it is its own chunk (L2-111 AC1).
 *
 * A grip pressed and moved lifts its card (`data-dragging`), which the bento's stylesheet moves
 * by `--drag-x` and `--drag-y` to follow the pointer, and marks
 * the card under the pointer (`data-drop-target`); released there, the page is asked to move the
 * card to that place. A resize corner pressed shows the nearest size on its card as it moves and,
 * released, puts the card back as Angular drew it and asks the page for the size. Each gesture
 * captures its pointer and removes its listeners when it ends; dispose ends one in progress.
 */
export function startEditLayout(root: HTMLElement, handlers: EditLayoutHandlers): EditLayout {
  let cancel: (() => void) | null = null;

  /** Follows one pointer on `target` until it is released or cancelled. */
  const follow = (
    event: PointerEvent,
    target: HTMLElement,
    moved: (at: PointerEvent) => void,
    ended: (released: boolean) => void,
  ): void => {
    const move = (at: PointerEvent): void => moved(at);
    const end = (released: boolean): void => {
      target.removeEventListener('pointermove', move);
      target.removeEventListener('pointerup', up);
      target.removeEventListener('pointercancel', lost);
      if (target.hasPointerCapture(event.pointerId)) target.releasePointerCapture(event.pointerId);
      cancel = null;
      ended(released);
    };
    const up = (): void => end(true);
    const lost = (): void => end(false);
    target.setPointerCapture(event.pointerId);
    target.addEventListener('pointermove', move);
    target.addEventListener('pointerup', up);
    target.addEventListener('pointercancel', lost);
    cancel = lost;
  };

  const drag = (event: PointerEvent, grip: HTMLElement, grid: HTMLElement): void => {
    const item = grip.closest<HTMLElement>('.bento__item');
    if (!item) return;
    const items = Array.from(grid.querySelectorAll<HTMLElement>(ITEM));
    const from = items.indexOf(item);
    const start = { x: event.pageX, y: event.pageY };
    let lifted = false;
    let over: HTMLElement | null = null;

    const target = (at: PointerEvent): HTMLElement | null =>
      items.find((each) => {
        if (each === item) return false;
        const box = each.getBoundingClientRect();
        return (
          at.clientX >= box.left &&
          at.clientX <= box.right &&
          at.clientY >= box.top &&
          at.clientY <= box.bottom
        );
      }) ?? null;

    follow(
      event,
      grip,
      (at) => {
        if (!lifted) {
          if (Math.hypot(at.pageX - start.x, at.pageY - start.y) < THRESHOLD) return;
          lifted = true;
          item.setAttribute('data-dragging', '');
        }
        if (at.clientY < EDGE) window.scrollBy(0, -STEP);
        else if (at.clientY > window.innerHeight - EDGE) window.scrollBy(0, STEP);
        item.style.setProperty('--drag-x', `${at.pageX - start.x}px`);
        item.style.setProperty('--drag-y', `${at.pageY - start.y}px`);
        const next = target(at);
        if (next !== over) {
          over?.removeAttribute('data-drop-target');
          next?.setAttribute('data-drop-target', '');
          over = next;
        }
      },
      (released) => {
        item.removeAttribute('data-dragging');
        item.style.removeProperty('--drag-x');
        item.style.removeProperty('--drag-y');
        over?.removeAttribute('data-drop-target');
        if (released && lifted && over) handlers.moved(from, items.indexOf(over));
      },
    );
  };

  const resize = (event: PointerEvent, corner: HTMLElement, grid: HTMLElement): void => {
    const item = corner.closest<HTMLElement>('.bento__item');
    if (!item) return;
    const index = Array.from(grid.querySelectorAll(ITEM)).indexOf(item);
    const drawn = item.getAttribute('data-size') as CardSize;
    const style = getComputedStyle(grid);
    const gridColumns = style.gridTemplateColumns.split(' ').filter(Boolean).length;
    const columnGap = parseFloat(style.columnGap) || 0;
    const rowGap = parseFloat(style.rowGap) || 0;
    const column = (grid.clientWidth - columnGap * (gridColumns - 1)) / gridColumns;
    const row = parseFloat(style.gridAutoRows);
    const box = item.getBoundingClientRect();
    let size = drawn;

    follow(
      event,
      corner,
      (at) => {
        const columns = Math.round((at.clientX - box.left + columnGap) / (column + columnGap));
        const rows = Math.round((at.clientY - box.top + rowGap) / (row + rowGap));
        size = nearestCardSize(
          Math.min(Math.max(columns, 1), gridColumns),
          Math.min(Math.max(rows, 1), 2),
          gridColumns,
        );
        item.setAttribute('data-size', size);
      },
      (released) => {
        item.setAttribute('data-size', drawn);
        if (released && size !== drawn) handlers.resized(index, size);
      },
    );
  };

  const press = (event: PointerEvent): void => {
    if (cancel || !event.isPrimary || event.button !== 0) return;
    const pressed = event.target as HTMLElement;
    const grid = pressed.closest<HTMLElement>(GRID);
    if (!grid || !root.contains(grid)) return;
    const corner = pressed.closest<HTMLElement>(CORNER);
    const grip = pressed.closest<HTMLElement>(GRIP);
    if (!corner && !grip) return;
    event.preventDefault();
    if (corner) resize(event, corner, grid);
    else if (grip) drag(event, grip, grid);
  };
  root.addEventListener('pointerdown', press);

  return {
    dispose(): void {
      root.removeEventListener('pointerdown', press);
      cancel?.();
    },
  };
}
