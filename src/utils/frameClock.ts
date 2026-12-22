/**
 * One shared `requestAnimationFrame` loop for every tween on the page.
 *
 * Each animated ring (and count-up) subscribes instead of running its own loop,
 * so N rings cost one frame callback, and they all read the same timestamp:
 * rings that start together stay in step. The loop stops when nobody listens.
 * No side effects at import time; callers must check `canUseFrameClock()` (SSR).
 */

export type FrameListener = (now: number) => void;

const listeners = new Set<FrameListener>();
let frameId: number | null = null;

export function canUseFrameClock(): boolean {
	return typeof requestAnimationFrame !== "undefined" && typeof cancelAnimationFrame !== "undefined";
}

function tick(now: number): void {
	frameId = null;
	// Copy: a listener may unsubscribe (or subscribe another) while we iterate.
	for (const listener of [...listeners]) {
		listener(now);
	}
	if (listeners.size > 0) {
		frameId = requestAnimationFrame(tick);
	}
}

/** Call `listener` on every animation frame until the returned function is called. */
export function subscribeFrame(listener: FrameListener): () => void {
	listeners.add(listener);
	if (frameId === null) {
		frameId = requestAnimationFrame(tick);
	}
	return () => {
		listeners.delete(listener);
		if (listeners.size === 0 && frameId !== null) {
			cancelAnimationFrame(frameId);
			frameId = null;
		}
	};
}
