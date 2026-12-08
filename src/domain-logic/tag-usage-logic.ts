import type { Activity, TagMetadata } from './types';

export function sortTagsByUsage({
	tags,
	activities,
}: {
	tags: readonly TagMetadata[];
	activities: readonly Activity[];
}): TagMetadata[] {
	const tagIDToUsageCount = new Map<string, number>();
	for (const activity of activities) {
		for (const tagID of activity.tagIds ?? []) {
			tagIDToUsageCount.set(tagID, (tagIDToUsageCount.get(tagID) ?? 0) + 1);
		}
	}
	return [...tags].sort((firstTag, secondTag) => (tagIDToUsageCount.get(secondTag.id) ?? 0) - (tagIDToUsageCount.get(firstTag.id) ?? 0));
}
