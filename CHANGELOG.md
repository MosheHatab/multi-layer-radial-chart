# multi-layer-radial-chart

## 1.2.0

### Minor Changes

- df8d020: - **Entrance animation:** with animation on, rings now grow from empty on first render (previously they appeared at their value). `animate={false}` and `prefers-reduced-motion` still show values immediately.
  - **One animation clock:** all rings and `useCountUp` tween on a single shared `requestAnimationFrame` loop instead of one loop each.
  - **Stable keys:** rings and legend items are keyed by the new optional `RadialDatum.id`, else `label` (repeats become `label#2`…), not by array position, so reordering or inserting series no longer restarts the wrong rings. `NormalizedDatum` gains a `key` field.
  - **React 18 support:** peer range widened to `^18.2.0 || ^19.0.0` (tested on 18.2). Passing `ref` directly to the exported `<RadialRing>` still needs React 19.
  - New options: `useAnimatedValue(target, durationMs, enabled, initial?)` and `useCountUp(target, { from })` to start a tween from a given value.

## 1.1.0

### Minor Changes

- f0b5160: Accessibility and rendering fixes:

  - The chart's `<svg>` now has `role="group"` (was `role="img"`, which hid the rings' progressbar roles, tab stops and click actions from screen readers).
  - With `allowOverflow`, `aria-valuemax` now grows with the value, so `aria-valuenow` never exceeds it; rings also expose `aria-valuetext`.
  - Without a `size`, the chart is a CSS `aspect-ratio` square that scales via its viewBox: no jump from the minimum size on first paint, and correct SSR output.
  - `RadialRing` is memoized and receives stable callbacks, so moving the pointer (tooltip updates) no longer re-renders every ring.

## 1.0.2

### Patch Changes

- 03a8088: minor fixes + readme updates

## 1.0.1

### Patch Changes

- d273d11: Add `percentDecimals` prop for configurable legend percentage precision. Improve floating-point rounding in percent formatting.

## 1.0.0

### Major Changes

- 5c2fe08: First stable release.

  ### Added
  - Interactive rings: `onSegmentClick` / `onSegmentHover` / `onSegmentLeave` + keyboard focus.
  - Framework-agnostic `multi-layer-radial-chart/core` entry (no React).
  - Per-ring gradients, overflow laps, threshold markers.
  - `useCountUp` and headless `useRadialChart` hooks.

  ### Notes
  - Public API is now stable under semver.

## 0.1.0

Initial release.

- Multi-layer radial (activity-ring) chart rendered with pure SVG.
- Animated value transitions via `requestAnimationFrame` (honors `prefers-reduced-motion`).
- Responsive sizing through `ResizeObserver`, or a fixed `size`.
- Strict TypeScript types, no `any`; math/geometry separated from the UI layer.
- Accessibility: `role="progressbar"` per ring, legend, and `pattern` support so color is not the only indicator.
- Gauge / semicircle layouts via `maxSweepDegrees`, optional legend and hover tooltip.
