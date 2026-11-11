/**
 * Auth service. Thin wrapper around Supabase Auth (Google OAuth) and the `profiles` table.
 * getSession/onAuthStateChange must stay safe when Supabase isn't configured, since useAuth calls them unconditionally on every load (including local-only usage).
 */

import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, requireSupabase } from './supabase-client';

export interface Profile {
	id: string;
	displayName: string | null;
	shouldRateLaterByDefault: boolean;
}

const PROFILE_COLUMNS = 'id, display_name, should_rate_later_by_default';

function toProfile(row: {
	id: string;
	display_name: string | null;
	should_rate_later_by_default: boolean;
}): Profile {
	return {
		id: row.id,
		displayName: row.display_name,
		shouldRateLaterByDefault: row.should_rate_later_by_default,
	};
}

export async function getSession(): Promise<Session | null> {
	if (!isSupabaseConfigured) return null;
	const { data } = await requireSupabase().auth.getSession();
	return data.session;
}

export function onAuthStateChange(
	callback: (session: Session | null) => void,
): { unsubscribe(): void } {
	if (!isSupabaseConfigured) return { unsubscribe: () => {} };
	const { data } = requireSupabase().auth.onAuthStateChange((_event, session) => callback(session));
	return { unsubscribe: () => data.subscription.unsubscribe() };
}

export async function signInWithGoogle(): Promise<void> {
	if (!isSupabaseConfigured) {
		throw new Error('Sign-in is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
	}
	const redirectTo = window.location.origin + import.meta.env.BASE_URL;
	const { error } = await requireSupabase().auth.signInWithOAuth({
		provider: 'google',
		options: { redirectTo },
	});
	if (error) throw error;
}

export async function signOut(): Promise<void> {
	const { error } = await requireSupabase().auth.signOut();
	if (error) throw error;
}

export async function fetchProfile(userID: string): Promise<Profile> {
	const { data, error } = await requireSupabase()
		.from('profiles')
		.select(PROFILE_COLUMNS)
		.eq('id', userID)
		.single();
	if (error) throw error;
	return toProfile(data);
}

export async function updateShouldRateLaterByDefault(userID: string, shouldRateLaterByDefault: boolean): Promise<Profile> {
	const { data, error } = await requireSupabase()
		.from('profiles')
		.update({ should_rate_later_by_default: shouldRateLaterByDefault })
		.eq('id', userID)
		.select(PROFILE_COLUMNS)
		.single();
	if (error) throw error;
	return toProfile(data);
}

export async function updateDisplayName(userID: string, displayName: string): Promise<Profile> {
	const trimmed = displayName.trim();
	if (!trimmed) throw new Error('Display name cannot be empty');
	const { data, error } = await requireSupabase()
		.from('profiles')
		.update({ display_name: trimmed })
		.eq('id', userID)
		.select(PROFILE_COLUMNS)
		.single();
	if (error) throw error;
	return toProfile(data);
}

/**
 * Resolves the name to show in the header
 */
export function resolveDisplayName(user: User, profile: Profile | null): string {
	if (profile?.displayName) return profile.displayName;
	const metadataFullName = user.user_metadata?.full_name;
	if (typeof metadataFullName === 'string' && metadataFullName.trim()) return metadataFullName;
	return user.email ?? 'Signed in';
}
