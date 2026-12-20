---
"multi-layer-radial-chart": minor
---

Accessibility and rendering fixes:

- The chart's `<svg>` now has `role="group"` (was `role="img"`, which hid the rings' progressbar roles, tab stops and click actions from screen readers).
- With `allowOverflow`, `aria-valuemax` now grows with the value, so `aria-valuenow` never exceeds it; rings also expose `aria-valuetext`.
- Without a `size`, the chart is a CSS `aspect-ratio` square that scales via its viewBox: no jump from the minimum size on first paint, and correct SSR output.
- `RadialRing` is memoized and receives stable callbacks, so moving the pointer (tooltip updates) no longer re-renders every ring.
