import './ToggleSwitch.css';

interface Props {
	readonly label: string;
	readonly description?: string;
	readonly isOn: boolean;
	readonly isDisabled?: boolean;
	onToggle(isOn: boolean): void;
}

export function ToggleSwitch({ label, description, isOn, isDisabled = false, onToggle }: Props) {
	return (
		<label className={`toggle-switch${isDisabled ? ' is-disabled' : ''}`}>
			<input
				type="checkbox"
				role="switch"
				className="toggle-switch-input"
				checked={isOn}
				disabled={isDisabled}
				onChange={(event) => onToggle(event.target.checked)}
			/>
			<span className="toggle-switch-track" aria-hidden="true" />
			<span className="toggle-switch-text">
				<span className="toggle-switch-label">{label}</span>
				{description && <span className="toggle-switch-description">{description}</span>}
			</span>
		</label>
	);
}
