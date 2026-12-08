import type { Activity } from './types';
import { filterActivitiesByName } from './name-filter-logic';

export function getQuickActivitySearchResults({
	activities,
	chosenActivityIDsNewestFirst,
	nameQuery,
}: {
	activities: readonly Activity[];
	chosenActivityIDsNewestFirst: readonly string[];
	nameQuery: string;
}): readonly Activity[] {
	const chosen = chosenActivityIDsNewestFirst.flatMap((activityID) => activities.filter((activity) => activity.id === activityID));
	const notChosen = activities.filter((activity) => !chosenActivityIDsNewestFirst.includes(activity.id));
	// A new activity already has a `lastFeedbackAt`, so only `lastFeedbackAction` tells whether it was ever rated.
	const rated = notChosen
		.filter((activity) => activity.lastFeedbackAction)
		.sort((activity1, activity2) => activity2.lastFeedbackAt - activity1.lastFeedbackAt);
	const neverRated = notChosen
		.filter((activity) => !activity.lastFeedbackAction)
		.sort((activity1, activity2) => activity2.createdAt - activity1.createdAt);

	if (nameQuery.trim()) return filterActivitiesByName([...chosen, ...rated, ...neverRated], nameQuery);
	if (chosen.length > 0 || rated.length > 0) return [...chosen, ...rated];
	return neverRated;
}
