import { memo, useEffect, useRef, useState } from 'react';
import type { Activity } from '../../../domain-logic/types';
import { SPIN_TIMING } from '../../../hooks/wheel/useWheel';
import './Wheel.css';

interface WheelProps {
	readonly activities: readonly Activity[];
	/** Estimated stable selection probabilities in the same order as activities. Used to size slices proportionally. */
	readonly sliceProbabilities: readonly number[];
	/** Where the wheel currently sits (resting rotation, in degrees). */
	readonly currentRotationDeg: number;
	/** Where it should end up. Only used while `animating` is true. */
	readonly targetRotationDeg: number;
	/** True between spin click and animation end. */
	readonly animating: boolean;
	readonly onComplete: () => void;
	/** Slice that shrinks away smoothly, then stays removed. */
	readonly removedActivityID?: string | null;
	readonly size?: number;
}

const MIDDLE_WEIGHT_LINEAR_POSITION = 0.5;

function getLinearPositionInRange(value: number, minValue: number, maxValue: number): number {
	if (maxValue <= minValue) return MIDDLE_WEIGHT_LINEAR_POSITION;
	return (value - minValue) / (maxValue - minValue);
}

function getColorAtLinearPosition(linearPosition: number): string {
	const curved = Math.pow(linearPosition, 0.55);
	const hue = curved * 145;
	const saturation = 68 + curved * 19;
	const lightness = 42 - curved * 6;
	return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}

const SLICE_REMOVAL_DURATION_MS = 280;

const easeInOutCubic = (progress: number): number =>
	progress < 0.5 ? 4 * progress * progress * progress : 1 - Math.pow(-2 * progress + 2, 3) / 2;

const interpolate = ({ from, to, progress }: { from: number; to: number; progress: number }): number =>
	from + (to - from) * progress;

function drawWheel({
	canvas,
	activities,
	sliceProbabilities,
	pixelSize,
	sliceRemoval,
}: {
	canvas: HTMLCanvasElement;
	activities: readonly Activity[];
	sliceProbabilities: readonly number[];
	pixelSize: number;
	sliceRemoval?: { activityID: string; progress: number };
}): void {
	const canvasContext = canvas.getContext('2d');
	if (!canvasContext) return;
	const devicePixelRatio = window.devicePixelRatio || 1;
	canvas.width = Math.round(pixelSize * devicePixelRatio);
	canvas.height = Math.round(pixelSize * devicePixelRatio);
	canvas.style.width = `${pixelSize}px`;
	canvas.style.height = `${pixelSize}px`;
	canvasContext.setTransform(1, 0, 0, 1, 0, 0);
	canvasContext.scale(devicePixelRatio, devicePixelRatio);
	canvasContext.clearRect(0, 0, pixelSize, pixelSize);

	const centerX = pixelSize / 2;
	const centerY = pixelSize / 2;
	const radius = pixelSize / 2 - 6;

	if (activities.length === 0) {
		canvasContext.beginPath();
		canvasContext.arc(centerX, centerY, radius, 0, Math.PI * 2);
		canvasContext.fillStyle = '#2d3436';
		canvasContext.fill();
		canvasContext.fillStyle = '#a0a8ab';
		canvasContext.font = '16px system-ui, -apple-system, sans-serif';
		canvasContext.textAlign = 'center';
		canvasContext.textBaseline = 'middle';
		canvasContext.fillText('Add an activity to get started', centerX, centerY);
		return;
	}

	if (activities.length === 1) {
		const remainingFraction = 1 - (sliceRemoval?.progress ?? 0);
		const fullCircle = Math.PI * 2;
		if (remainingFraction < 1) {
			canvasContext.beginPath();
			canvasContext.arc(centerX, centerY, radius, 0, fullCircle);
			canvasContext.fillStyle = '#2d3436';
			canvasContext.fill();
		}
		if (remainingFraction > 0) {
			canvasContext.beginPath();
			canvasContext.moveTo(centerX, centerY);
			canvasContext.arc(centerX, centerY, radius, -Math.PI / 2, -Math.PI / 2 + fullCircle * remainingFraction);
			canvasContext.closePath();
			canvasContext.fillStyle = getColorAtLinearPosition(MIDDLE_WEIGHT_LINEAR_POSITION);
			canvasContext.fill();
		}

		const labelRightEdgeX = centerX + radius - 12;
		const labelLeftEdgeX = centerX + HUB_RADIUS + 10;
		const maximumLabelWidth = labelRightEdgeX - labelLeftEdgeX;
		canvasContext.globalAlpha = remainingFraction;
		canvasContext.fillStyle = '#ffffff';
		canvasContext.textAlign = 'right';
		canvasContext.textBaseline = 'middle';
		canvasContext.font = '20px system-ui, -apple-system, sans-serif';
		canvasContext.fillText(
			truncateToFitWidth({ canvasContext, text: activities[0].name, maximumWidth: maximumLabelWidth }),
			labelRightEdgeX,
			centerY,
		);
		canvasContext.globalAlpha = 1;
		drawHub(canvasContext, centerX, centerY);
		return;
	}

	const removalProgress = sliceRemoval?.progress ?? 0;
	const displayedProbabilities = sliceProbabilities.map((probability, index) => {
		if (activities[index].id === sliceRemoval?.activityID) return probability * (1 - removalProgress);
		return probability;
	});
	const totalProbability =
		sliceProbabilities.length === activities.length ? displayedProbabilities.reduce((sum, probability) => sum + probability, 0) : 0;
	const arcs: number[] = activities.map((_, index) =>
		totalProbability > 0 ? (displayedProbabilities[index] / totalProbability) * Math.PI * 2 : (Math.PI * 2) / activities.length,
	);

	const probabilitiesBeforeRemoval = sliceProbabilities;
	const probabilitiesAfterRemoval = sliceProbabilities.filter((_, index) => activities[index].id !== sliceRemoval?.activityID);
	const minProbabilityBeforeRemoval = probabilitiesBeforeRemoval.length > 0 ? Math.min(...probabilitiesBeforeRemoval) : 0;
	const maxProbabilityBeforeRemoval = probabilitiesBeforeRemoval.length > 0 ? Math.max(...probabilitiesBeforeRemoval) : 0;
	const minProbabilityAfterRemoval = probabilitiesAfterRemoval.length > 0 ? Math.min(...probabilitiesAfterRemoval) : minProbabilityBeforeRemoval;
	const maxProbabilityAfterRemoval = probabilitiesAfterRemoval.length > 0 ? Math.max(...probabilitiesAfterRemoval) : maxProbabilityBeforeRemoval;
	const getSliceColor = (probability: number): string => {
		const linearPositionBeforeRemoval = getLinearPositionInRange(probability, minProbabilityBeforeRemoval, maxProbabilityBeforeRemoval);
		const linearPositionAfterRemoval = getLinearPositionInRange(probability, minProbabilityAfterRemoval, maxProbabilityAfterRemoval);
		const linearPosition = interpolate({ from: linearPositionBeforeRemoval, to: linearPositionAfterRemoval, progress: removalProgress });
		return getColorAtLinearPosition(linearPosition);
	};

	let angle = -Math.PI / 2;
	for (let i = 0; i < activities.length; i++) {
		const start = angle;
		const end = angle + arcs[i];
		canvasContext.beginPath();
		canvasContext.moveTo(centerX, centerY);
		canvasContext.arc(centerX, centerY, radius, start, end);
		canvasContext.closePath();
		canvasContext.fillStyle = getSliceColor(sliceProbabilities[i] ?? 1);
		canvasContext.fill();
		canvasContext.strokeStyle = 'rgba(45,52,54,0.15)';
		canvasContext.lineWidth = 1;
		canvasContext.stroke();
		angle = end;
	}

	// Second pass. Labels on top of fills.
	const baseFontSize = Math.max(10, Math.min(15, Math.floor(280 / activities.length) + 6));
	const baseMaxChars = Math.max(6, Math.floor(20 - activities.length / 12));
	const equalArcDeg = 360 / activities.length;
	canvasContext.textBaseline = 'middle';

	angle = -Math.PI / 2;
	for (let i = 0; i < activities.length; i++) {
		const arcAngle = arcs[i];
		const arcDeg = (arcAngle / (Math.PI * 2)) * 360;
		const center = angle + arcAngle / 2;

		if (arcDeg >= 5) {
			// Scale chars and font proportionally to how large this slice is relative to an equal slice.
			const relativeSize = arcDeg / equalArcDeg;
			const maxChars = Math.max(3, Math.round(baseMaxChars * Math.min(relativeSize, 2)));
			const fontSize = Math.max(9, Math.min(baseFontSize, Math.round(arcDeg / 6)));

			canvasContext.font = `${fontSize}px system-ui, -apple-system, sans-serif`;
			canvasContext.save();
			canvasContext.translate(centerX, centerY);
			canvasContext.rotate(center);
			canvasContext.textAlign = 'right';
			canvasContext.fillStyle = '#ffffff';
			canvasContext.fillText(truncate(activities[i].name, maxChars), radius - 12, 0);
			canvasContext.restore();
		}

		angle += arcAngle;
	}

	drawHub(canvasContext, centerX, centerY);
}

const HUB_RADIUS = 28;

function truncateToFitWidth({
	canvasContext,
	text,
	maximumWidth,
}: {
	canvasContext: CanvasRenderingContext2D;
	text: string;
	maximumWidth: number;
}): string {
	if (canvasContext.measureText(text).width <= maximumWidth) return text;
	let keptCharacterCount = text.length - 1;
	while (keptCharacterCount > 1 && canvasContext.measureText(`${text.slice(0, keptCharacterCount)}…`).width > maximumWidth) {
		keptCharacterCount--;
	}
	return `${text.slice(0, keptCharacterCount)}…`;
}

function drawHub(canvasContext: CanvasRenderingContext2D, centerX: number, centerY: number): void {
	canvasContext.beginPath();
	canvasContext.arc(centerX, centerY, HUB_RADIUS, 0, Math.PI * 2);
	canvasContext.fillStyle = '#ffffff';
	canvasContext.fill();
	canvasContext.strokeStyle = 'rgba(45,52,54,0.2)';
	canvasContext.lineWidth = 2;
	canvasContext.stroke();
}

function truncate(text: string, maxChars: number): string {
	if (text.length <= maxChars) return text;
	return text.slice(0, Math.max(1, maxChars - 1)) + '…';
}

const easeOutCubic = (progress: number): number => 1 - Math.pow(1 - progress, 3);

function WheelComponent(props: WheelProps) {
	const { activities, sliceProbabilities, currentRotationDeg, targetRotationDeg, animating, onComplete, removedActivityID } = props;
	const animatedRemovalActivityIDRef = useRef<string | null>(null);
	const wheelSizeWrapRef = useRef<HTMLDivElement>(null);
	const [measuredSize, setMeasuredSize] = useState(420);
	const size = props.size ?? measuredSize;
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const rotorRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const wheelSizeWrap = wheelSizeWrapRef.current;
		if (!wheelSizeWrap) return;

		const measure = (): void => {
			const width = wheelSizeWrap.getBoundingClientRect().width;
			if (width > 0) setMeasuredSize(Math.round(width));
		};
		measure();

		let debounceTimeoutID = 0;
		const handleResize = (): void => {
			window.clearTimeout(debounceTimeoutID);
			debounceTimeoutID = window.setTimeout(measure, 150);
		};
		window.addEventListener('resize', handleResize);
		return () => {
			window.clearTimeout(debounceTimeoutID);
			window.removeEventListener('resize', handleResize);
		};
	}, []);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;

		if (!removedActivityID) {
			animatedRemovalActivityIDRef.current = null;
			drawWheel({ canvas, activities, sliceProbabilities, pixelSize: size });
			return;
		}

		const hasAlreadyAnimatedThisRemoval = animatedRemovalActivityIDRef.current === removedActivityID;
		const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (hasAlreadyAnimatedThisRemoval || prefersReducedMotion) {
			animatedRemovalActivityIDRef.current = removedActivityID;
			drawWheel({
				canvas,
				activities,
				sliceProbabilities,
				pixelSize: size,
				sliceRemoval: { activityID: removedActivityID, progress: 1 },
			});
			return;
		}

		const removalStartTime = performance.now();
		let animationFrameID = 0;
		const drawRemovalFrame = (now: number): void => {
			const linearProgress = Math.min(1, (now - removalStartTime) / SLICE_REMOVAL_DURATION_MS);
			drawWheel({
				canvas,
				activities,
				sliceProbabilities,
				pixelSize: size,
				sliceRemoval: { activityID: removedActivityID, progress: easeInOutCubic(linearProgress) },
			});
			if (linearProgress < 1) animationFrameID = requestAnimationFrame(drawRemovalFrame);
			else animatedRemovalActivityIDRef.current = removedActivityID;
		};
		animationFrameID = requestAnimationFrame(drawRemovalFrame);
		return () => cancelAnimationFrame(animationFrameID);
	}, [activities, sliceProbabilities, size, removedActivityID]);

	useEffect(() => {
		const rotor = rotorRef.current;
		if (!rotor) return;

		if (!animating) {
			rotor.style.transform = `rotate(${currentRotationDeg}deg)`;
			return;
		}

		let animationFrameID = 0;
		const start = performance.now();
		const duration = SPIN_TIMING.durationMs;
		const from = currentRotationDeg;
		const to = targetRotationDeg;

		const frame = (now: number): void => {
			const progress = Math.min(1, (now - start) / duration);
			const eased = easeOutCubic(progress);
			const rotationDeg = from + (to - from) * eased;
			rotor.style.transform = `rotate(${rotationDeg}deg)`;
			if (progress < 1) {
				animationFrameID = requestAnimationFrame(frame);
			}
			else {
				rotor.style.transform = `rotate(${to}deg)`;
				onComplete();
			}
		};
		animationFrameID = requestAnimationFrame(frame);
		return () => cancelAnimationFrame(animationFrameID);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [animating]);

	return (
		<div ref={wheelSizeWrapRef} className="wheel-size-wrap">
			<div className="wheel" style={{ width: size, height: size, pointerEvents: 'none' }}>
				<div ref={rotorRef} className="wheel-rotor" style={{ width: size, height: size }}>
					<canvas ref={canvasRef} className="wheel-canvas" />
				</div>
				<div className="wheel-pointer" aria-hidden="true" />
			</div>
		</div>
	);
}

export const Wheel = memo(WheelComponent);
