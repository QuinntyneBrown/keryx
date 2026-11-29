# 0024. Edit layout attaches its drag and drop to the grid already shown

## Status

Accepted, 29 November 2026 (journey 29, staff resizes and reorders cards). Amends the last bullet
of ADR 0018's decision.

## Context

L2-104 AC4 asks that in edit mode a card can be dragged by its grip to a new place and by its
corner to a new size. L2-111 AC1 asks that the drag-and-drop code is a lazy chunk and that the
initial total does not grow. The CDK's drag and drop (`@angular/cdk/drag-drop`) is Angular's
established way to reorder by pointer.

The Arrange cards design drew it as `DashboardEditGrid`, a second grid component imported on the
first "Edit layout", rendering every card again inside `cdkDropList` and `cdkDrag` directives. It
said card data lives in the store, so nothing would be read again. It does not: since journey 26
each `CardHost` holds its own card's data, read when the card is first seen (ADR 0018). Swapping
grids would destroy nine to 24 hosts and draw them afresh, so every visible card would show a
skeleton and read its data again each time edit mode starts or ends, and each live card would
restart its schedule (journey 31).

The CDK offers its engine without the directives: `createDropListRef` and `createDragRef` (the
`DragDrop` service is deprecated for them) attach to elements that already exist. Journey 29
built that first and measured it. Imported only by the lazy edit-layout module, the drag-drop
chunk was 44.53 kB, and `main` still grew from 232,355 to 234,399 bytes (+2.04 kB raw,
+0.52 kB transferred), so the initial total went from 253.65 kB to 255.70 kB. The diff of the
`--stats-json` inputs named the cause: RxJS's `interval`, `merge` and `animationFrame` scheduler,
which the CDK's drag code uses. `main` already holds the `rxjs` entry that exports them, so the
bundler puts them in `main` as soon as any chunk uses them, as the CDK Dialog's RxJS did
(journey 4's lessons). AGENTS.md ranks lazy loading above every other frontend rule, and L2-111
AC1 forbids the growth.

## Decision

- **One grid.** The bento shown in view mode stays in edit mode. "Edit layout" sets `editing` on
  the page, which marks the grid `bento--editing` and adds "Move earlier" and "Move later" to each
  card's menu at once. No card is created again and none reads its data again.
- **The drag is Pointer Events, not the CDK**, in `dashboards/edit-layout.ts`, imported on the
  first "Edit layout" with a dynamic `import()` (2.4 kB, its own chunk; `main` unchanged). One
  `pointerdown` listener on the page's element handles both gestures, each capturing its pointer
  and removing its listeners when it ends:
  - a grip pressed and moved 4 px lifts its card (`data-dragging`), which follows the pointer by
    `--drag-x` and `--drag-y`; the card under the pointer is outlined (`data-drop-target`), and
    released there the page moves the card to that place. Near the viewport's top or bottom the
    page scrolls;
  - a resize corner shows the nearest size on its card as it moves and, released, puts the card
    back as Angular drew it and asks the page for the size (`nearestCardSize`).
- **The handles show when they work.** Each card draws its grip and corner once the module is
  attached. Should the import fail, the menu still sizes and moves every card (WCAG 2.5.7).
- **Leaving edit mode, or the screen, disposes everything**: the listener, and a gesture in
  progress, which puts its card back.

## Consequences

- L2-104 AC4 and L2-111 AC1 are met, and the cards keep their data and their observers through
  edit mode.
- Keryx owns about 150 lines of drag code that the CDK would have given it: there is no animated
  placeholder (the cards move when the page moves the card, and so need no reduced-motion case),
  and auto-scroll is the page's only. The drag specs cover the drop, the resize snap and
  attaching again after "Done".
- The module touches the bento's elements by their design-system classes (`bento__item`,
  `dash-card__grip`, `dash-card__resize`), which the library keeps and the e2e page objects
  already rely on. A renamed class breaks dragging, and the drag specs catch it.
- Should the CDK's drag stop growing `main` (an RxJS or bundler change), this decision can be
  revisited by the same measurement.
- The Arrange cards design replaces `DashboardEditGrid` and `ResizeHandle` with `edit-layout.ts`,
  and ADR 0018's last bullet ("the edit-mode grid ... is imported the same way") now reads "the
  edit-layout module".
