/**
 * `useSettings`. The settings that are remembered across sessions and devices.
 * The browser always keeps the latest settings, and a signed-in user's account profile syncs them across devices.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
	createDefaultSettings,
	readStoredSettings,
	SETTING_KEYS,
	type DebugSettings,
	type Settings,
} from '../domain-logic/settings-logic';
import { saveSettings } from '../services/auth-service';
import { createBackgroundSaveQueue } from '../services/background-save-queue';
import { LOCAL_STORAGE_KEYS, loadJSONFromLocalStorage, saveJSONToLocalStorage } from '../utils/local-storage';
import type { UseAuthApi } from './useAuth';

export interface UseSettingsApi {
	readonly settings: Settings;
	changeSettings(changedSettings: Partial<Settings>): void;
	changeDebugSettings(getChangedDebugSettings: (debugSettings: DebugSettings) => Partial<DebugSettings>): void;
}

function loadSettingsFromSeparateLegacyKeys(): Partial<Settings> {
	return readStoredSettings({
		shouldRateLaterByDefault: loadJSONFromLocalStorage<unknown>(LOCAL_STORAGE_KEYS.legacyShouldRateLaterByDefault, null),
		isShowingTags: loadJSONFromLocalStorage<unknown>(LOCAL_STORAGE_KEYS.legacyShowTags, null),
		isShowingDateAdded: loadJSONFromLocalStorage<unknown>(LOCAL_STORAGE_KEYS.legacyShowDateAdded, null),
		debug: loadJSONFromLocalStorage<unknown>(LOCAL_STORAGE_KEYS.legacyDebugState, null),
	});
}

function loadSettingsFromBrowser(): Settings {
	const storedSettings = loadJSONFromLocalStorage<unknown>(LOCAL_STORAGE_KEYS.settings, null);
	return {
		...createDefaultSettings(),
		...loadSettingsFromSeparateLegacyKeys(),
		...readStoredSettings(storedSettings),
	};
}

export function useSettings({
	auth,
	onSaveFailed,
}: {
	auth: UseAuthApi;
	onSaveFailed(message: string): void;
}): UseSettingsApi {
	const { user, profile } = auth;
	const userID = user?.id ?? null;
	const [settings, setSettings] = useState<Settings>(loadSettingsFromBrowser);
	const latestSettingsRef = useRef(settings);
	const [accountSaveQueue] = useState(createBackgroundSaveQueue);
	const userIDsAwaitingSaveRef = useRef(new Set<string>());
	const unfinishedSaveCountRef = useRef(0);

	useEffect(() => {
		saveJSONToLocalStorage(LOCAL_STORAGE_KEYS.settings, settings);
	}, [settings]);

	const replaceSettings = useCallback((nextSettings: Settings): void => {
		latestSettingsRef.current = nextSettings;
		setSettings(nextSettings);
	}, []);

	const saveLatestSettingsToAccount = useCallback(
		(accountUserID: string): void => {
			if (userIDsAwaitingSaveRef.current.has(accountUserID)) return;
			userIDsAwaitingSaveRef.current.add(accountUserID);
			unfinishedSaveCountRef.current += 1;
			accountSaveQueue.addToQueue(accountUserID, async () => {
				userIDsAwaitingSaveRef.current.delete(accountUserID);
				try {
					await saveSettings(accountUserID, latestSettingsRef.current);
				}
				catch {
					onSaveFailed('Could not save your settings to your account');
				}
				finally {
					unfinishedSaveCountRef.current -= 1;
				}
			});
		},
		[accountSaveQueue, onSaveFailed],
	);

	useEffect(() => {
		// A profile fetched while a save is unfinished can still hold the values from before that save.
		if (!profile || unfinishedSaveCountRef.current > 0) return;
		replaceSettings({ ...latestSettingsRef.current, ...profile.settings });
		const isAccountMissingSettings = SETTING_KEYS.some((key) => profile.settings[key] === undefined);
		if (isAccountMissingSettings) saveLatestSettingsToAccount(profile.id);
	}, [profile, replaceSettings, saveLatestSettingsToAccount]);

	const changeSettings = useCallback(
		(changedSettings: Partial<Settings>): void => {
			replaceSettings({ ...latestSettingsRef.current, ...changedSettings });
			if (userID) saveLatestSettingsToAccount(userID);
		},
		[userID, replaceSettings, saveLatestSettingsToAccount],
	);

	const changeDebugSettings = useCallback(
		(getChangedDebugSettings: (debugSettings: DebugSettings) => Partial<DebugSettings>): void => {
			const { debug } = latestSettingsRef.current;
			changeSettings({ debug: { ...debug, ...getChangedDebugSettings(debug) } });
		},
		[changeSettings],
	);

	return useMemo<UseSettingsApi>(
		() => ({ settings, changeSettings, changeDebugSettings }),
		[settings, changeSettings, changeDebugSettings],
	);
}
