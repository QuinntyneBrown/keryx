# 0023. Card dialogs save before they close; only Remove changes the screen first

## Status

Accepted, 28 November 2026 (journey 28, staff adds, configures and removes cards).

## Context

L2-105 asks that every change to a dashboard is saved as it is made, one request at a time, with
the version it was made from, and that a failed save is undone on screen with "Your change
wasn't saved" and "Try again". The Arrange cards design put every change through one client-side
save queue that shows each change at once and sends it afterwards.

The Add card and Configure card mocks show something else for the two dialogs: a busy state
("Adding card…", every field disabled), a refusal kept in the dialog ("This dashboard is full",
"Check one field", "The card wasn't saved") and the dialog staying open with every entry. A card
shown before it is saved would also have no id yet, so it could not read its data (L2-106 AC1),
and a refused setting (L2-103 AC6) would make it flash onto the grid behind the dialog and away
again.

Remove, by contrast, has no dialog: L2-103 AC5 takes the card away at once and offers Undo.

## Decision

- **The dialogs save through the queue and wait.** "Add card" and "Save card" send their change
  through `DashboardSaveQueue`, which keeps the one-at-a-time order and the version, and the
  dialog stays open and busy until the answer. Saved, it closes; the new card appears at the end
  with focus on its heading, or the configured card shows its new title and size and reads its
  data again. Refused (`card_limit`, `card_config_invalid`, a title out of bounds, any other
  failure), the dialog says so and keeps every entry. `412` `dashboard_conflict` closes the dialog
  and shows the page's conflict alert, as for any other change.
- **Remove changes the screen first.** The card leaves the grid at once and its `DELETE` is
  queued. If the save fails for any reason but a conflict, the card returns at its place and a
  danger notification reads "Your change wasn't saved" / "Keryx couldn’t remove <title>. It is
  back as it was." with "Try again", which queues the same removal again.
- **Undo waits for its add.** Undo queues an add of the removed card's type, settings, title and
  size at its former position; the card returns when the answer gives it its new id, and a
  failure says so with "Try again". Journey 29's resizes and moves change the screen first, as
  Remove does.

## Consequences

- The header reads "Saving…" while any change is queued or in flight, dialogs included, and
  "Saved" once the queue is empty (L2-105 AC1).
- L2-105 AC3's "undone on screen" applies to the changes made on screen first: Remove now, and
  the layout changes of journey 29. A dialog's change was never on screen, so nothing is undone.
- The sequence diagrams of the Card catalogue and data and Arrange cards designs show the dialog
  waiting and Undo returning the card on its answer.
