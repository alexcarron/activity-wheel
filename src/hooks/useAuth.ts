/**
 * Owns the Supabase session and the current user's profile.
 * Restores any existing session on mount and subscribes to live auth changes so the rest of the app can gate on `user`.
 * `user` excludes anonymous sessions, treating them as signed-out.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import {
	fetchProfile,
	getSession,
	onAuthStateChange,
	signInWithGoogle,
	signOut as svcSignOut,
	updateDisplayName as svcUpdateDisplayName,
	updateShouldRateLaterByDefault as svcUpdateShouldRateLaterByDefault,
	resolveDisplayName,
	type Profile,
} from '../services/auth-service';

/** Anonymous sessions exist only to unlock shared wheels and must never count as a signed-in user. */
function toRealUser(user: User | null): User | null {
	return user && !user.is_anonymous ? user : null;
}

export interface UseAuthApi {
	readonly user: User | null;
	readonly profile: Profile | null;
	readonly displayName: string | null;
	readonly loading: boolean;
	signInWithGoogle(): Promise<void>;
	signOut(): Promise<void>;
	updateDisplayName(name: string): Promise<void>;
	updateShouldRateLaterByDefault(shouldRateLaterByDefault: boolean): Promise<void>;
}

export function useAuth(): UseAuthApi {
	const [user, setUser] = useState<User | null>(null);
	const [profile, setProfile] = useState<Profile | null>(null);
	const [loading, setLoading] = useState(true);
	const mounted = useRef(true);

	const loadProfile = useCallback(async (nextUser: User | null): Promise<void> => {
		if (!nextUser) {
			if (mounted.current) setProfile(null);
			return;
		}
		const nextProfile = await fetchProfile(nextUser.id);
		if (mounted.current) setProfile(nextProfile);
	}, []);

	useEffect(() => {
		mounted.current = true;

		void (async () => {
			const session = await getSession();
			if (!mounted.current) return;
			const realUser = toRealUser(session?.user ?? null);
			setUser(realUser);
			await loadProfile(realUser);
			if (mounted.current) setLoading(false);
		})();

		const subscription = onAuthStateChange((session) => {
			const realUser = toRealUser(session?.user ?? null);
			setUser(realUser);
			void loadProfile(realUser);
		});

		return () => {
			mounted.current = false;
			subscription.unsubscribe();
		};
	}, [loadProfile]);

	const updateDisplayName = useCallback(
		async (name: string): Promise<void> => {
			if (!user) throw new Error('Cannot update display name while signed out');
			const nextProfile = await svcUpdateDisplayName(user.id, name);
			if (mounted.current) setProfile(nextProfile);
		},
		[user],
	);

	const updateShouldRateLaterByDefault = useCallback(
		async (shouldRateLaterByDefault: boolean): Promise<void> => {
			if (!user) throw new Error('Cannot update settings while signed out');
			const nextProfile = await svcUpdateShouldRateLaterByDefault(user.id, shouldRateLaterByDefault);
			if (mounted.current) setProfile(nextProfile);
		},
		[user],
	);

	const signOut = useCallback(async (): Promise<void> => {
		await svcSignOut();
		if (mounted.current) {
			setUser(null);
			setProfile(null);
		}
	}, []);

	const displayName = useMemo(
		() => (user ? resolveDisplayName(user, profile) : null),
		[user, profile],
	);

	return useMemo<UseAuthApi>(
		() => ({
			user,
			profile,
			displayName,
			loading,
			signInWithGoogle,
			signOut,
			updateDisplayName,
			updateShouldRateLaterByDefault,
		}),
		[user, profile, displayName, loading, signOut, updateDisplayName, updateShouldRateLaterByDefault],
	);
}
