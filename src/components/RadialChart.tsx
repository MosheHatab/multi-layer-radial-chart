import "./radialChart.css";

import { type JSX, useCallback, useMemo, useState } from "react";

import {
	DEFAULT_ANIMATION_MS,
	DEFAULT_GAP,
	DEFAULT_MAX_SWEEP,
	DEFAULT_START_ANGLE,
	MIN_SIZE,
} from "../core/constants";
import { computeRingLayout } from "../core/layout";
import { useElementSize } from "../hooks/useElementSize";
import { useReducedMotion } from "../hooks/useReducedMotion";
import type { NormalizedDatum, RadialChartProps } from "../types";
import { validateData } from "../utils/validation";
import { RadialChartLabels } from "./RadialChartLabels";
import { RadialRing } from "./RadialRing";
import { RadialTooltip } from "./RadialTooltip";

const HALF = 2;

interface TooltipState {
	datum: NormalizedDatum;
	x: number;
	y: number;
}

function buildChartLabel(data: readonly NormalizedDatum[]): string {
	if (data.length === 0) {
		return "Radial chart with no data";
	}
	const parts = data.map((datum) => `${datum.label} ${datum.percent}%`);
	return `Radial progress chart: ${parts.join(", ")}`;
}

/**
 * Multi-layer radial (activity-ring) chart. Renders one concentric ring per
 * datum with animated transitions, responsive sizing and accessible labels.
 */
export function RadialChart(props: RadialChartProps): JSX.Element {
	const {
		data,
		size,
		startAngle = DEFAULT_START_ANGLE,
		gap = DEFAULT_GAP,
		ringWidth,
		rounded = true,
		allowOverflow = false,
		animate = true,
		animationDurationMs = DEFAULT_ANIMATION_MS,
		clockwise = true,
		maxSweepDegrees = DEFAULT_MAX_SWEEP,
		showLegend = false,
		percentDecimals,
		showTooltip = false,
		onSegmentClick,
		onSegmentHover,
		onSegmentLeave,
		className,
		children,
	} = props;

	const normalized = useMemo(() => validateData(data), [data]);
	const [containerRef, measured] = useElementSize<HTMLDivElement>();
	const prefersReducedMotion = useReducedMotion();
	const [tooltip, setTooltip] = useState<TooltipState | null>(null);

	const resolvedSize = size ?? Math.max(measured.width, MIN_SIZE);
	const center = resolvedSize / HALF;

	const rings = useMemo(
		() => computeRingLayout(normalized.length, resolvedSize, gap, ringWidth),
		[normalized.length, resolvedSize, gap, ringWidth],
	);

	const handleHover = useCallback(
		(datum: NormalizedDatum, index: number, clientX: number, clientY: number): void => {
			onSegmentHover?.(datum, index);
			if (!showTooltip) {
				return;
			}
			const container = containerRef.current;
			if (!container) {
				return;
			}
			const rect = container.getBoundingClientRect();
			setTooltip({ datum, x: clientX - rect.left, y: clientY - rect.top });
		},
		[containerRef, onSegmentHover, showTooltip],
	);

	const handleLeave = useCallback(
		(datum: NormalizedDatum, index: number): void => {
			onSegmentLeave?.(datum, index);
			setTooltip(null);
		},
		[onSegmentLeave],
	);

	const hoverEnabled = showTooltip || Boolean(onSegmentHover) || Boolean(onSegmentLeave);

	// One stable callback per ring, so memoized rings do not re-render (and
	// recompute their arc paths) on every pointer move that updates the tooltip.
	const ringHandlers = useMemo(
		() =>
			normalized.map((datum, index) => ({
				onHover: hoverEnabled
					? (hovered: NormalizedDatum, clientX: number, clientY: number): void =>
							handleHover(hovered, index, clientX, clientY)
					: undefined,
				onLeave: hoverEnabled ? (): void => handleLeave(datum, index) : undefined,
				onActivate: onSegmentClick
					? (clicked: NormalizedDatum): void => onSegmentClick(clicked, index)
					: undefined,
			})),
		[normalized, hoverEnabled, handleHover, handleLeave, onSegmentClick],
	);

	const shouldAnimate = animate && !prefersReducedMotion;
	const containerClassName = ["rc-container", className].filter(Boolean).join(" ");

	return (
		<div className={containerClassName} ref={containerRef} style={{ width: size ?? "100%" }}>
			{/*
			 * Without a fixed size the chart is a square that fills its container
			 * (CSS aspect-ratio) and the SVG scales via its viewBox, so there is
			 * no jump from MIN_SIZE to the measured size on first paint or in SSR.
			 */}
			<div
				className="rc-chart"
				style={
					size === undefined
						? { width: "100%", aspectRatio: "1 / 1" }
						: { width: resolvedSize, height: resolvedSize }
				}
			>
				{/*
				 * role="group" (not "img"): an img role makes its children
				 * presentational, which would hide the rings' progressbar roles,
				 * tab stops and click actions from screen readers.
				 */}
				<svg
					className="rc-svg"
					viewBox={`0 0 ${resolvedSize} ${resolvedSize}`}
					width={size === undefined ? "100%" : resolvedSize}
					height={size === undefined ? "100%" : resolvedSize}
					role="group"
					aria-label={buildChartLabel(normalized)}
				>
					{rings.map((ring, index) => {
						const datum = normalized[index];
						return (
							<RadialRing
								key={`${datum.label}-${index}`}
								center={center}
								radius={ring.radius}
								strokeWidth={ring.strokeWidth}
								datum={datum}
								startAngle={startAngle}
								clockwise={clockwise}
								rounded={rounded}
								allowOverflow={allowOverflow}
								animate={shouldAnimate}
								durationMs={animationDurationMs}
								maxSweepDegrees={maxSweepDegrees}
								onHover={ringHandlers[index]?.onHover}
								onLeave={ringHandlers[index]?.onLeave}
								onActivate={ringHandlers[index]?.onActivate}
							/>
						);
					})}
				</svg>
				{children ? <div className="rc-center">{children}</div> : null}
				{showTooltip && tooltip ? (
					<RadialTooltip datum={tooltip.datum} x={tooltip.x} y={tooltip.y} />
				) : null}
			</div>
			{showLegend ? (
				<RadialChartLabels data={normalized} percentDecimals={percentDecimals} />
			) : null}
		</div>
	);
}
