import type { ComponentProps } from 'react';
import type { UseDebugApi } from '../../../hooks/useDebug';
import type { UseActivityDisplayPreferencesApi } from '../../../hooks/useActivityDisplayPreferences';
import type { UseRateLaterByDefaultApi } from '../../../hooks/useRateLaterByDefault';
import { ToggleSwitch } from '../../reusable/ToggleSwitch';
import { BackupControls } from '../backup-restore/BackupControls';
import { DebugPanel } from '../debug/DebugPanel';
import { SettingsSection } from './SettingsSection';

interface Props {
	readonly rateLaterByDefault: UseRateLaterByDefaultApi;
	readonly activityDisplayPreferences: UseActivityDisplayPreferencesApi;
	readonly debug: UseDebugApi;
	readonly backupControlsProps: ComponentProps<typeof BackupControls>;
}

export function SettingsPanel({ rateLaterByDefault, activityDisplayPreferences, debug, backupControlsProps }: Props) {
	return (
		<section className="app-panel settings-panel">
			<div className="app-panel-title">
				<h2>Settings</h2>
			</div>
			<SettingsSection title="Spinning">
				<ToggleSwitch
					label="Rate later by default"
					description="After you go with an activity, skip the rating buttons and spin again or rate it now."
					isOn={rateLaterByDefault.shouldRateLaterByDefault}
					onToggle={(isOn) => void rateLaterByDefault.setShouldRateLaterByDefault(isOn)}
				/>
			</SettingsSection>
			<SettingsSection title="Activity Rows">
				<ToggleSwitch
					label="Show tags"
					isOn={activityDisplayPreferences.isShowingTags}
					onToggle={activityDisplayPreferences.setIsShowingTags}
				/>
				<ToggleSwitch
					label="Show date added"
					isOn={activityDisplayPreferences.isShowingDateAdded}
					onToggle={activityDisplayPreferences.setIsShowingDateAdded}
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
