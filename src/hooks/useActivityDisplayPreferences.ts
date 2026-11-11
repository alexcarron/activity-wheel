/**
 * `useActivityDisplayPreferences`. Whether activity rows show their tags and date added, persisted in localStorage.
 * Shared by the Activities list toggles and the Settings panel so both stay in sync.
 */

import { useEffect, useState } from 'react';
import { LOCAL_STORAGE_KEYS, loadJSONFromLocalStorage, saveJSONToLocalStorage } from '../utils/local-storage';

export interface UseActivityDisplayPreferencesApi {
	readonly isShowingTags: boolean;
	readonly isShowingDateAdded: boolean;
	setIsShowingTags(isShowingTags: boolean): void;
	setIsShowingDateAdded(isShowingDateAdded: boolean): void;
}

export function useActivityDisplayPreferences(): UseActivityDisplayPreferencesApi {
	const [isShowingTags, setIsShowingTags] = useState<boolean>(() =>
		loadJSONFromLocalStorage(LOCAL_STORAGE_KEYS.showTags, true),
	);
	const [isShowingDateAdded, setIsShowingDateAdded] = useState<boolean>(() =>
		loadJSONFromLocalStorage(LOCAL_STORAGE_KEYS.showDateAdded, true),
	);

	useEffect(() => {
		saveJSONToLocalStorage(LOCAL_STORAGE_KEYS.showTags, isShowingTags);
	}, [isShowingTags]);

	useEffect(() => {
		saveJSONToLocalStorage(LOCAL_STORAGE_KEYS.showDateAdded, isShowingDateAdded);
	}, [isShowingDateAdded]);

	return { isShowingTags, isShowingDateAdded, setIsShowingTags, setIsShowingDateAdded };
}
