import { useEffect, useRef, useState } from "react";

import { canUseFrameClock, subscribeFrame } from "../utils/frameClock";
import { easeOutCubic, lerp } from "../utils/math";

/**
 * Tween a numeric value toward `target` on the shared animation clock
 * (one `requestAnimationFrame` loop for all tweens; see `utils/frameClock`).
 *
 * `initial` is where the first animation starts (e.g. `0` for an entrance that
 * grows from empty). It defaults to `target`, i.e. no entrance animation.
 *
 * When `enabled` is false, `durationMs <= 0`, or `requestAnimationFrame` is
 * unavailable, the value snaps to `target`. Changing `target` mid-flight
 * restarts the tween from the currently displayed value for a smooth handoff.
 */
export function useAnimatedValue(
	target: number,
	durationMs: number,
	enabled: boolean,
	initial: number = target,
): number {
	const animates = enabled && durationMs > 0;
	// Server and first client render agree (no rAF check here), so hydration matches.
	const [value, setValue] = useState(() => (animates ? initial : target));
	const displayedRef = useRef(value);

	useEffect(() => {
		if (!animates || !canUseFrameClock()) {
			displayedRef.current = target;
			// Intentional one-shot snap when animation is disabled or unsupported.
			// eslint-disable-next-line react-hooks/set-state-in-effect
			setValue(target);
			return;
		}

		const from = displayedRef.current;
		let start: number | null = null;

		const unsubscribe = subscribeFrame((now) => {
			if (start === null) {
				start = now;
			}
			const progress = Math.min(1, (now - start) / durationMs);
			const next = lerp(from, target, easeOutCubic(progress));
			displayedRef.current = next;
			setValue(next);
			if (progress >= 1) {
				unsubscribe();
			}
		});
		return unsubscribe;
	}, [target, durationMs, animates]);

	return value;
}
