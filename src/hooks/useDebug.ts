/**
 * `useDebug`. The debug controls (per-value pill visibility, seed, weight spread), stored as part of the settings.
 */

import { useCallback, useMemo } from 'react';
import { clampSpreadFactor, type DebugSettings } from '../domain-logic/settings-logic';
import type { DebugValuePillKey } from '../components/reusable/debug-value-pills';
import type { UseSettingsApi } from './useSettings';

export interface UseDebugApi extends DebugSettings {
	setValuePillVisible(key: DebugValuePillKey, value: boolean): void;
	setRngSeed(value: string): void;
	setSpreadFactor(value: number): void;
	setAllowExtremeSpread(value: boolean): void;
	setSizeWheelByActualCurrentWeights(value: boolean): void;
}

export function useDebug({ settings, changeDebugSettings }: UseSettingsApi): UseDebugApi {
	const setValuePillVisible = useCallback(
		(key: DebugValuePillKey, value: boolean) =>
			changeDebugSettings((debugSettings) => ({
				debugValuePillKeyToIsVisible: { ...debugSettings.debugValuePillKeyToIsVisible, [key]: value },
			})),
		[changeDebugSettings],
	);
	const setRngSeed = useCallback(
		(value: string) => changeDebugSettings(() => ({ rngSeed: value })),
		[changeDebugSettings],
	);
	const setSpreadFactor = useCallback(
		(value: number) =>
			changeDebugSettings(({ allowExtremeSpread }) => ({
				spreadFactor: clampSpreadFactor({ spreadFactor: value, allowExtremeSpread }),
			})),
		[changeDebugSettings],
	);
	const setAllowExtremeSpread = useCallback(
		(value: boolean) =>
			changeDebugSettings(({ spreadFactor }) => ({
				allowExtremeSpread: value,
				spreadFactor: clampSpreadFactor({ spreadFactor, allowExtremeSpread: value }),
			})),
		[changeDebugSettings],
	);
	const setSizeWheelByActualCurrentWeights = useCallback(
		(value: boolean) => changeDebugSettings(() => ({ sizeWheelByActualCurrentWeights: value })),
		[changeDebugSettings],
	);

	return useMemo<UseDebugApi>(
		() => ({
			...settings.debug,
			setValuePillVisible,
			setRngSeed,
			setSpreadFactor,
			setAllowExtremeSpread,
			setSizeWheelByActualCurrentWeights,
		}),
		[settings.debug, setValuePillVisible, setRngSeed, setSpreadFactor, setAllowExtremeSpread, setSizeWheelByActualCurrentWeights],
	);
}
