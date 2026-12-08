import type { Activity } from './types';

export function filterActivitiesByName(activities: readonly Activity[], nameQuery: string): readonly Activity[] {
	const queryText = nameQuery.trim().toLowerCase();
	if (!queryText) return activities;
	return activities.filter((activity) => activity.name.toLowerCase().includes(queryText));
}
