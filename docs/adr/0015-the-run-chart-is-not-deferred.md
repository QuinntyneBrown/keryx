# 0015. The run chart is not deferred

## Status

Accepted, 28 November 2026 (Overview fixes after the journey films).

## Context

L2-088 AC4 named the run chart among the "below-the-fold or heavy content" to load with
`@defer`, and AGENTS.md says to load "heavy or below-fold UI by `@defer`". The journey films
found the chart is not deferred. The Overview design had decided so in journey 9, but the
departure was recorded only in the design, not in an ADR as AGENTS.md requires.

Measured again on `main` (production build, `--stats-json`), the chart in a plain `@defer` block:

| | Initial total (raw) | Overview chunk |
|---|---|---|
| Without `@defer` | 253.65 kB | 14.06 kB |
| With `@defer` | 261.94 kB | 14.13 kB plus the chart's own chunk |

No screen uses `@defer` yet, so the first one brings Angular's defer runtime into `main`: esbuild
does not split a module of `@angular/core` between chunks, so the part any lazy code uses lands
in the chunk `main` imports (as ADR 0009 found for the CDK). That is 8.3 kB more in the initial
bundle, past its 260 kB error budget, to move about 1 kB out of Overview's own lazy chunk.

The chart is not heavy and sits near the top of the page: it is an ordered list of 14 bars, drawn
by CSS from a `data-value`, inside the status card that opens Overview. Deferring it would also
draw it after the card around it, a layout shift L2-088 AC6 bounds.

## Decision

- The run chart renders with the status card, in Overview's lazy chunk, without `@defer`.
- L2-088 AC4 no longer names the run chart; it keeps the rule for heavy or below-the-fold
  content.
- `@defer` is first used where what it defers outweighs its runtime in `main`, and that use
  states the measured cost.

## Consequences

- The initial bundle stays at 253.65 kB, inside the 255 kB warning budget.
- The chart costs about 1 kB in Overview's chunk, loaded with the screen.
- Whoever first uses `@defer` pays its runtime once; later uses are then cheap, and the chart can
  be reconsidered then if it has grown.
