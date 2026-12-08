import { findTypedTags } from './find-typed-tags';
import type { EscapedTypedTagLocation } from './parse-typed-quick-input';

const ESCAPE_CHARACTER = '\\';

function shiftLocationsAfterTextChange({
	previousText,
	nextText,
	locations,
}: {
	previousText: string;
	nextText: string;
	locations: readonly EscapedTypedTagLocation[];
}): EscapedTypedTagLocation[] {
	const shorterLength = Math.min(previousText.length, nextText.length);
	let prefixLength = 0;
	while (prefixLength < shorterLength && previousText[prefixLength] === nextText[prefixLength]) prefixLength++;
	let suffixLength = 0;
	while (suffixLength < shorterLength - prefixLength && previousText[previousText.length - 1 - suffixLength] === nextText[nextText.length - 1 - suffixLength]) suffixLength++;

	const previousEditEndIndex = previousText.length - suffixLength;
	const lengthDifference = nextText.length - previousText.length;

	return locations.flatMap((location) => {
		if (location.endIndex <= prefixLength) return [location];
		if (location.startIndex < previousEditEndIndex) return [];
		return [{
			...location,
			startIndex: location.startIndex + lengthDifference,
			endIndex: location.endIndex + lengthDifference,
		}];
	});
}

export function applyTextChange({
	previousText,
	nextText,
	escapedTypedTagLocations,
}: {
	previousText: string;
	nextText: string;
	escapedTypedTagLocations: readonly EscapedTypedTagLocation[];
}): { text: string; escapedTypedTagLocations: EscapedTypedTagLocation[] } {
	let text = nextText;
	let locations = shiftLocationsAfterTextChange({
		previousText,
		nextText,
		locations: escapedTypedTagLocations,
	});
	let escapeIndex = text.indexOf(ESCAPE_CHARACTER);

	while (escapeIndex !== -1) {
		const textWithoutEscape = text.slice(0, escapeIndex) + text.slice(escapeIndex + 1);
		const tagAfterEscape = findTypedTags(textWithoutEscape).find((typedTag) => typedTag.startIndex === escapeIndex);

		if (tagAfterEscape) {
			locations = shiftLocationsAfterTextChange({
				previousText: text,
				nextText: textWithoutEscape,
				locations,
			});
			text = textWithoutEscape;
			locations.push({
				startIndex: tagAfterEscape.startIndex,
				endIndex: tagAfterEscape.endIndex,
				matchedText: text.slice(tagAfterEscape.startIndex, tagAfterEscape.endIndex),
			});
			escapeIndex = text.indexOf(ESCAPE_CHARACTER, escapeIndex);
		}
		else {
			escapeIndex = text.indexOf(ESCAPE_CHARACTER, escapeIndex + 1);
		}
	}

	return { text, escapedTypedTagLocations: locations };
}
