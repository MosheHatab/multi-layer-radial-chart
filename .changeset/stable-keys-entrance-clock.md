---
"multi-layer-radial-chart": minor
---

- **Entrance animation:** with animation on, rings now grow from empty on first render (previously they appeared at their value). `animate={false}` and `prefers-reduced-motion` still show values immediately.
- **One animation clock:** all rings and `useCountUp` tween on a single shared `requestAnimationFrame` loop instead of one loop each.
- **Stable keys:** rings and legend items are keyed by the new optional `RadialDatum.id`, else `label` (repeats become `label#2`…), not by array position, so reordering or inserting series no longer restarts the wrong rings. `NormalizedDatum` gains a `key` field.
- **React 18 support:** peer range widened to `^18.2.0 || ^19.0.0` (tested on 18.2). Passing `ref` directly to the exported `<RadialRing>` still needs React 19.
- New options: `useAnimatedValue(target, durationMs, enabled, initial?)` and `useCountUp(target, { from })` to start a tween from a given value.
