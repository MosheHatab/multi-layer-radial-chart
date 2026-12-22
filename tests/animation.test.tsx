import { act, render, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useAnimatedValue } from "../src/hooks/useAnimatedValue";
import { useCountUp } from "../src/hooks/useCountUp";
import { subscribeFrame } from "../src/utils/frameClock";
import { validateData } from "../src/utils/validation";
import { RadialChart } from "../src/components/RadialChart";
import type { RadialDatum } from "../src/types";

/** Manual requestAnimationFrame: tests decide when frames happen and what time it is. */
let pending: Map<number, FrameRequestCallback>;
let nextId: number;
let rafCalls: number;

function flushFrame(now: number): void {
	const callbacks = [...pending.values()];
	pending.clear();
	act(() => {
		for (const cb of callbacks) cb(now);
	});
}

beforeEach(() => {
	pending = new Map();
	nextId = 1;
	rafCalls = 0;
	vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
		rafCalls += 1;
		const id = nextId++;
		pending.set(id, cb);
		return id;
	});
	vi.stubGlobal("cancelAnimationFrame", (id: number) => {
		pending.delete(id);
	});
});

afterEach(() => {
	vi.unstubAllGlobals();
});

const DURATION = 100;

describe("entrance animation", () => {
	it("starts from `initial` and reaches the target", () => {
		const { result } = renderHook(() => useAnimatedValue(0.8, DURATION, true, 0));
		expect(result.current).toBe(0);
		flushFrame(1000); // first frame sets the start time
		flushFrame(1000 + DURATION);
		expect(result.current).toBeCloseTo(0.8);
	});

	it("snaps to the target when animation is off (reduced motion)", () => {
		const { result } = renderHook(() => useAnimatedValue(0.8, DURATION, false, 0));
		expect(result.current).toBe(0.8);
		expect(rafCalls).toBe(0);
	});

	it("keeps the old behaviour without `initial` (no entrance)", () => {
		const { result } = renderHook(() => useAnimatedValue(0.5, DURATION, true));
		expect(result.current).toBe(0.5);
	});

	it("useCountUp counts from `from`", () => {
		const { result } = renderHook(() => useCountUp(80, { durationMs: DURATION, from: 0 }));
		expect(result.current).toBe(0);
		flushFrame(0);
		flushFrame(DURATION);
		expect(result.current).toBe(80);
	});
});

describe("shared animation clock", () => {
	it("runs one frame loop for many subscribers and stops when they leave", () => {
		const a = vi.fn();
		const b = vi.fn();
		const offA = subscribeFrame(a);
		const offB = subscribeFrame(b);
		expect(pending.size).toBe(1);
		flushFrame(16);
		expect(a).toHaveBeenCalledWith(16);
		expect(b).toHaveBeenCalledWith(16);
		expect(pending.size).toBe(1);
		offA();
		offB();
		expect(pending.size).toBe(0);
	});

	it("animates every ring of a chart from one requestAnimationFrame per frame", () => {
		const data: RadialDatum[] = [
			{ label: "A", value: 50, max: 100, color: "#111111" },
			{ label: "B", value: 30, max: 100, color: "#222222" },
			{ label: "C", value: 70, max: 100, color: "#333333" },
		];
		render(<RadialChart data={data} size={200} animate animationDurationMs={DURATION} />);
		expect(pending.size).toBe(1);
		flushFrame(0);
		expect(pending.size).toBe(1);
		flushFrame(DURATION);
		expect(pending.size).toBe(0);
	});
});

describe("ring keys", () => {
	const datum = (label: string, id?: string): RadialDatum => ({ label, id, value: 1, max: 2, color: "#000000" });

	it("uses id, else label, independent of position", () => {
		expect(validateData([datum("Sales", "s1"), datum("Costs")]).map((d) => d.key)).toEqual(["s1", "Costs"]);
		expect(validateData([datum("Costs"), datum("Sales", "s1")]).map((d) => d.key)).toEqual(["Costs", "s1"]);
	});

	it("keeps repeated labels unique", () => {
		expect(validateData([datum("A"), datum("A"), datum("B")]).map((d) => d.key)).toEqual(["A", "A#2", "B"]);
	});
});
