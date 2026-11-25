/**
 * The settings that are remembered across sessions and devices, and validation of their stored form.
 */

import {
	createHiddenDebugValuePillKeyToIsVisible,
	DEBUG_VALUE_PILL_KEYS,
	type DebugValuePillKey,
} from '../components/reusable/debug-value-pills';
import { clamp } from '../utils/math-utils';
import {
	DEFAULT_SPREAD_FACTOR,
	MAXIMUM_SPREAD_FACTOR,
	MAXIMUM_SPREAD_FACTOR_WHEN_EXTREME_ENABLED,
	MINIMUM_SPREAD_FACTOR,
} from './weight-logic/weight-spread-logic';

export interface DebugSettings {
	/** Which debug value pills are currently shown on each activity row. */
	debugValuePillKeyToIsVisible: Record<DebugValuePillKey, boolean>;
	/** Optional seed string for reproducible spins. Empty = random. */
	rngSeed: string;
	/** How much to increase (>1) or decrease (<1) the differences between weights. 1 = unchanged. */
	spreadFactor: number;
	/** When true, the spread slider's range extends to MAXIMUM_SPREAD_FACTOR_WHEN_EXTREME_ENABLED. */
	allowExtremeSpread: boolean;
	/** When true, the wheel sizes its slices by each activity's locked actual current weight instead of its estimated stable weight. */
	sizeWheelByActualCurrentWeights: boolean;
}

export interface Settings {
	shouldRateLaterByDefault: boolean;
	isShowingTags: boolean;
	isShowingDateAdded: boolean;
	debug: DebugSettings;
}

export const SETTING_KEYS = [
	'shouldRateLaterByDefault',
	'isShowingTags',
	'isShowingDateAdded',
	'debug',
] as const satisfies readonly (keyof Settings)[];

export function clampSpreadFactor({
	spreadFactor,
	allowExtremeSpread,
}: {
	spreadFactor: number;
	allowExtremeSpread: boolean;
}): number {
	const maximumSpreadFactor = allowExtremeSpread ? MAXIMUM_SPREAD_FACTOR_WHEN_EXTREME_ENABLED : MAXIMUM_SPREAD_FACTOR;
	return clamp(spreadFactor, MINIMUM_SPREAD_FACTOR, maximumSpreadFactor);
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function readStoredDebugSettings(storedDebugSettings: unknown): DebugSettings {
	const stored = isRecord(storedDebugSettings) ? storedDebugSettings : {};
	const allowExtremeSpread = !!stored.allowExtremeSpread;
	const debugValuePillKeyToIsVisible = createHiddenDebugValuePillKeyToIsVisible();
	const storedPillKeyToIsVisible = stored.debugValuePillKeyToIsVisible;
	if (isRecord(storedPillKeyToIsVisible)) {
		for (const key of DEBUG_VALUE_PILL_KEYS) debugValuePillKeyToIsVisible[key] = !!storedPillKeyToIsVisible[key];
	}
	const spreadFactor = typeof stored.spreadFactor === 'number'
		? clampSpreadFactor({ spreadFactor: stored.spreadFactor, allowExtremeSpread })
		: DEFAULT_SPREAD_FACTOR;

	return {
		debugValuePillKeyToIsVisible,
		rngSeed: typeof stored.rngSeed === 'string' ? stored.rngSeed : '',
		spreadFactor,
		allowExtremeSpread,
		sizeWheelByActualCurrentWeights: !!stored.sizeWheelByActualCurrentWeights,
	};
}

export function createDefaultSettings(): Settings {
	return {
		shouldRateLaterByDefault: false,
		isShowingTags: true,
		isShowingDateAdded: true,
		debug: readStoredDebugSettings(undefined),
	};
}

/** Only the settings that have a valid stored value are returned, so callers can tell which ones are missing. */
export function readStoredSettings(storedSettings: unknown): Partial<Settings> {
	if (!isRecord(storedSettings)) return {};
	const settings: Partial<Settings> = {};
	const { shouldRateLaterByDefault, isShowingTags, isShowingDateAdded, debug } = storedSettings;
	if (typeof shouldRateLaterByDefault === 'boolean') settings.shouldRateLaterByDefault = shouldRateLaterByDefault;
	if (typeof isShowingTags === 'boolean') settings.isShowingTags = isShowingTags;
	if (typeof isShowingDateAdded === 'boolean') settings.isShowingDateAdded = isShowingDateAdded;
	if (isRecord(debug)) settings.debug = readStoredDebugSettings(debug);
	return settings;
}
