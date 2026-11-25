import type { ComponentProps } from 'react';
import type { UseDebugApi } from '../../../hooks/useDebug';
import type { UseSettingsApi } from '../../../hooks/useSettings';
import { ToggleSwitch } from '../../reusable/ToggleSwitch';
import { BackupControls } from '../backup-restore/BackupControls';
import { DebugPanel } from '../debug/DebugPanel';
import { SettingsSection } from './SettingsSection';

interface Props {
	readonly settings: UseSettingsApi['settings'];
	readonly changeSettings: UseSettingsApi['changeSettings'];
	readonly debug: UseDebugApi;
	readonly backupControlsProps: ComponentProps<typeof BackupControls>;
}

export function SettingsPanel({ settings, changeSettings, debug, backupControlsProps }: Props) {
	return (
		<section className="app-panel settings-panel">
			<div className="app-panel-title">
				<h2>Settings</h2>
			</div>
			<SettingsSection title="Spinning">
				<ToggleSwitch
					label="Rate later by default"
					description="After you go with an activity, skip the rating buttons and spin again or rate it now."
					isOn={settings.shouldRateLaterByDefault}
					onToggle={(shouldRateLaterByDefault) => changeSettings({ shouldRateLaterByDefault })}
				/>
			</SettingsSection>
			<SettingsSection title="Activity Rows">
				<ToggleSwitch
					label="Show tags"
					isOn={settings.isShowingTags}
					onToggle={(isShowingTags) => changeSettings({ isShowingTags })}
				/>
				<ToggleSwitch
					label="Show date added"
					isOn={settings.isShowingDateAdded}
					onToggle={(isShowingDateAdded) => changeSettings({ isShowingDateAdded })}
				/>
			</SettingsSection>
			<SettingsSection title="Backup and Restore">
				<BackupControls {...backupControlsProps} />
			</SettingsSection>
			<SettingsSection title="Debug" isCollapsible>
				<DebugPanel debug={debug} />
			</SettingsSection>
		</section>
	);
}
