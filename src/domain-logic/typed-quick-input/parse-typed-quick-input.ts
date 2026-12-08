import type { TagMetadata } from '../types';
import { findTypedTags } from './find-typed-tags';

export interface TypedTag {
	startIndex: number;
	endIndex: number;
	name: string;
	existingTag: TagMetadata | null;
}

export interface EscapedTypedTagLocation {
	startIndex: number;
	endIndex: number;
	matchedText: string;
}

function findExistingTag(tags: readonly TagMetadata[], typedName: string): TagMetadata | null {
	const lowercaseTypedName = typedName.toLowerCase();
	return tags.find((tag) => tag.name === typedName)
		?? tags.find((tag) => tag.name.toLowerCase() === lowercaseTypedName)
		?? null;
}

export function parseTypedQuickInput({
	text,
	existingTags,
	escapedTypedTagLocations,
}: {
	text: string;
	existingTags: readonly TagMetadata[];
	escapedTypedTagLocations: readonly EscapedTypedTagLocation[];
}): {
	activityName: string;
	tagNames: string[];
	typedTags: TypedTag[];
	escapedTypedTags: TypedTag[];
} {
	const typedTags: TypedTag[] = [];
	const escapedTypedTags: TypedTag[] = [];

	for (const foundTag of findTypedTags(text)) {
		const typedTag = { ...foundTag, existingTag: findExistingTag(existingTags, foundTag.name) };
		const matchedText = text.slice(typedTag.startIndex, typedTag.endIndex);
		const isEscaped = escapedTypedTagLocations.some((location) => location.startIndex === typedTag.startIndex && matchedText.startsWith(location.matchedText));
		if (isEscaped) escapedTypedTags.push(typedTag);
		else typedTags.push(typedTag);
	}

	let activityName = text.trim();
	if (typedTags.length > 0) {
		let textWithoutTypedTags = '';
		let copiedUpToIndex = 0;
		for (const typedTag of typedTags) {
			textWithoutTypedTags += text.slice(copiedUpToIndex, typedTag.startIndex);
			copiedUpToIndex = typedTag.endIndex;
		}
		textWithoutTypedTags += text.slice(copiedUpToIndex);
		activityName = textWithoutTypedTags.replace(/\s+/g, ' ').trim();
	}

	const lowercaseNameToTagName = new Map<string, string>();
	for (const typedTag of typedTags) {
		const tagName = typedTag.existingTag?.name ?? typedTag.name;
		const lowercaseName = tagName.toLowerCase();
		if (!lowercaseNameToTagName.has(lowercaseName)) lowercaseNameToTagName.set(lowercaseName, tagName);
	}

	return {
		activityName,
		tagNames: [...lowercaseNameToTagName.values()],
		typedTags,
		escapedTypedTags,
	};
}
