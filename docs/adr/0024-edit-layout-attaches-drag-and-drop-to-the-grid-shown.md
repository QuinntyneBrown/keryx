# 0024. Edit layout attaches the CDK drag and drop to the grid already shown

## Status

Accepted, 29 November 2026 (journey 29, staff resizes and reorders cards). Amends the last bullet
of ADR 0018's decision.

## Context

L2-104 AC4 asks that in edit mode a card can be dragged by its grip to a new place and by its
corner to a new size. L2-111 AC1 asks that the drag-and-drop code is a lazy chunk and that the
initial total does not grow. The CDK's drag and drop (`@angular/cdk/drag-drop`) is Angular's
established way to reorder by pointer, with touch, auto-scroll and a placeholder.

The Arrange cards design drew it as `DashboardEditGrid`, a second grid component imported on the
first "Edit layout", rendering every card again inside `cdkDropList` and `cdkDrag` directives. It
said card data lives in the store, so nothing would be read again. It does not: since journey 26
each `CardHost` holds its own card's data, read when the card is first seen (ADR 0018). Swapping
grids would destroy nine to 24 hosts and draw them afresh, so every visible card would show a
skeleton and read its data again each time edit mode starts or ends, and each live card would
restart its schedule (journey 31).

The CDK offers the same engine without its directives: the `DragDrop` service creates a
`DropListRef` for a container and a `DragRef` for each item, with its handle, on elements that
already exist. `CdkDropList` and `CdkDrag` are thin wrappers over these.

## Decision

- **One grid.** The bento shown in view mode stays in edit mode. "Edit layout" sets `editing` on
  the page, which marks the grid `bento--editing` and tells each `DashCard` to draw its grip and
  resize corner. No card is created again and none reads its data again.
- **The drag code is imported on the first "Edit layout"** with a dynamic `import()` of
  `dashboards/edit-layout.ts`, which alone imports `@angular/cdk/drag-drop`. It creates one
  `DropListRef` (orientation `mixed`, for the wrapping grid) over the bento and one `DragRef` per
  `bento__item`, with the card's `dash-card__grip` as its handle, through the `DragDrop` service
  from the page's injector. A drop asks the page to move the card to its dropped index.
- **New cards join on the next press.** A `pointerdown` listener on the grid, in its capture
  phase, brings the drag items in step with the cards shown before the CDK reads the press, so a
  card added or removed in edit mode is dragged like the others.
- **The resize corner is in the same module.** A `pointerdown` on a `dash-card__resize` captures
  the pointer, shows the nearest size while it moves, and on release asks the page for that size
  (`nearestCardSize`). Its listeners are removed on release.
- **Leaving edit mode, or the screen, disposes everything**: each `DragRef`, the `DropListRef`
  and every listener the module added.

## Consequences

- L2-104 AC4 and L2-111 AC1 are met with the CDK's engine, and the cards keep their data and their
  observers through edit mode.
- The module touches the bento's elements by their design-system classes (`bento__item`,
  `dash-card__grip`, `dash-card__resize`), which the library keeps and the e2e page objects
  already rely on. A renamed class breaks dragging, and the drag specs catch it.
- The Arrange cards design replaces `DashboardEditGrid` and `ResizeHandle` with `edit-layout.ts`,
  and ADR 0018's last bullet ("the edit-mode grid ... is imported the same way") now reads "the
  edit-layout module".
