/**
 * Debug controls for the Settings panel: a toggle for each debug value pill, an optional RNG seed for reproducible spins, and the weight spread controls.
 * Saved as part of the settings, so it's remembered across sessions and devices.
 */

import type { UseDebugApi } from '../../../hooks/useDebug';
import { DEBUG_VALUE_PILLS } from '../../reusable/debug-value-pills';
import { ToggleSwitch } from '../../reusable/ToggleSwitch';
import {
	MAXIMUM_SPREAD_FACTOR,
	MAXIMUM_SPREAD_FACTOR_WHEN_EXTREME_ENABLED,
	sliderPositionToSpreadFactor,
	spreadFactorToSliderPosition,
} from '../../../domain-logic/weight-logic/weight-spread-logic';
import './DebugPanel.css';

interface Props {
	readonly debug: UseDebugApi;
}

export function DebugPanel({ debug }: Props) {
	const spreadMax = debug.allowExtremeSpread
		? MAXIMUM_SPREAD_FACTOR_WHEN_EXTREME_ENABLED
		: MAXIMUM_SPREAD_FACTOR;
	const extremeSpreadLabel = `Allow extreme weight spread (up to ${MAXIMUM_SPREAD_FACTOR_WHEN_EXTREME_ENABLED}×)`;
	return (
		<div className="debug-panel">
			{DEBUG_VALUE_PILLS.map((pill) => (
				<div key={pill.key} title={pill.pillTooltip}>
					<ToggleSwitch
						label={pill.checkboxLabel}
						isOn={debug.debugValuePillKeyToIsVisible[pill.key]}
						onToggle={(isOn) => debug.setValuePillVisible(pill.key, isOn)}
					/>
				</div>
			))}
			<label className="debug-field">
				<span className="debug-field-label">RNG seed (blank for random)</span>
				<input
					type="text"
					className="debug-seed"
					placeholder="e.g. friday-night"
					value={debug.rngSeed}
					onChange={(event) => debug.setRngSeed(event.target.value)}
				/>
			</label>
			<label className="debug-field">
				<span className="debug-field-label">Weight spread ({debug.spreadFactor.toFixed(1)})</span>
				<input
					type="range"
					className="debug-slider"
					min={0}
					max={1}
					step={0.001}
					value={spreadFactorToSliderPosition(debug.spreadFactor, spreadMax)}
					onChange={(event) =>
						debug.setSpreadFactor(sliderPositionToSpreadFactor(Number(event.target.value), spreadMax))
					}
				/>
			</label>
			<ToggleSwitch
				label={extremeSpreadLabel}
				isOn={debug.allowExtremeSpread}
				onToggle={debug.setAllowExtremeSpread}
			/>
			<div title="Size the wheel's slices by each activity's actual current weight (the locked per-spin value) instead of its estimated stable weight">
				<ToggleSwitch
					label="Size wheel slices by actual current weights"
					isOn={debug.sizeWheelByActualCurrentWeights}
					onToggle={debug.setSizeWheelByActualCurrentWeights}
				/>
			</div>
		</div>
	);
}
