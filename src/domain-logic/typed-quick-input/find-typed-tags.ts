import { MAXIMUM_TAG_NAME_LENGTH } from '../types';

function readTagName(text: string, nameStartIndex: number): { name: string; nameEndIndex: number } | null {
	const match = /^(?:"([^"]*)"|([^\s,"][^\s,]*))/.exec(text.slice(nameStartIndex));
	if (!match) return null;
	const name = (match[1] ?? match[2]).trim();
	if (name === '' || name.length > MAXIMUM_TAG_NAME_LENGTH) return null;
	return { name, nameEndIndex: nameStartIndex + match[0].length };
}

export function findTypedTags(text: string): { startIndex: number; endIndex: number; name: string }[] {
	const typedTags: { startIndex: number; endIndex: number; name: string }[] = [];
	const triggerPattern = /(^|\s)#/g;
	let trigger: RegExpExecArray | null;

	while ((trigger = triggerPattern.exec(text)) !== null) {
		let startIndex = trigger.index + trigger[1].length;
		let tagName = readTagName(text, startIndex + 1);

		while (tagName) {
			typedTags.push({ startIndex, endIndex: tagName.nameEndIndex, name: tagName.name });
			triggerPattern.lastIndex = tagName.nameEndIndex;
			if (text[tagName.nameEndIndex] !== ',') break;

			startIndex = tagName.nameEndIndex;
			let nextNameStartIndex = startIndex + 1;
			while (text[nextNameStartIndex] === ' ') nextNameStartIndex++;
			tagName = readTagName(text, nextNameStartIndex);
		}
	}

	return typedTags;
}
