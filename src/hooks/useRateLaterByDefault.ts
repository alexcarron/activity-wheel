/**
 * `useRateLaterByDefault`. The persistent "Rate later by default" setting.
 * Signed-in users keep it on their account profile so it follows them across devices, signed-out users keep it in localStorage.
 */

import { useCallback, useEffect, useState } from 'react';
import { LOCAL_STORAGE_KEYS, loadJSONFromLocalStorage, saveJSONToLocalStorage } from '../utils/local-storage';
import type { UseAuthApi } from './useAuth';

export interface UseRateLaterByDefaultApi {
	readonly shouldRateLaterByDefault: boolean;
	setShouldRateLaterByDefault(shouldRateLaterByDefault: boolean): Promise<void>;
}

export function useRateLaterByDefault({
	auth,
	onSaveFailed,
}: {
	auth: UseAuthApi;
	onSaveFailed(message: string): void;
}): UseRateLaterByDefaultApi {
	const { user, profile, updateShouldRateLaterByDefault } = auth;
	const [localShouldRateLaterByDefault, setLocalShouldRateLaterByDefault] = useState<boolean>(() =>
		loadJSONFromLocalStorage(LOCAL_STORAGE_KEYS.shouldRateLaterByDefault, false),
	);
	const [unsavedAccountValue, setUnsavedAccountValue] = useState<boolean | null>(null);

	useEffect(() => {
		saveJSONToLocalStorage(LOCAL_STORAGE_KEYS.shouldRateLaterByDefault, localShouldRateLaterByDefault);
	}, [localShouldRateLaterByDefault]);

	const setShouldRateLaterByDefault = useCallback(
		async (shouldRateLaterByDefault: boolean): Promise<void> => {
			if (!user) {
				setLocalShouldRateLaterByDefault(shouldRateLaterByDefault);
				return;
			}
			setUnsavedAccountValue(shouldRateLaterByDefault);
			try {
				await updateShouldRateLaterByDefault(shouldRateLaterByDefault);
			}
			catch {
				onSaveFailed('Could not save the Rate later by default setting');
			}
			finally {
				setUnsavedAccountValue(null);
			}
		},
		[user, updateShouldRateLaterByDefault, onSaveFailed],
	);

	const accountValue = unsavedAccountValue ?? profile?.shouldRateLaterByDefault ?? false;
	const shouldRateLaterByDefault = user ? accountValue : localShouldRateLaterByDefault;

	return { shouldRateLaterByDefault, setShouldRateLaterByDefault };
}
