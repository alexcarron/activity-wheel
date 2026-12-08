export interface TagEntry {
	nameStartIndex: number;
	nameEndIndex: number;
	typedText: string;
}

export function findTagEntryAtCaret(text: string, caretOffset: number): TagEntry | null {
	const triggerPattern = /(^|\s)#/g;
	let trigger: RegExpExecArray | null;

	while ((trigger = triggerPattern.exec(text)) !== null) {
		let nameStartIndex = trigger.index + trigger[1].length + 1;

		while (true) {
			let typedStartIndex = nameStartIndex;
			let typedEndIndex: number;
			let nameEndIndex: number;

			if (text[nameStartIndex] === '"') {
				typedStartIndex = nameStartIndex + 1;
				const closingQuoteIndex = text.indexOf('"', typedStartIndex);
				if (closingQuoteIndex === -1) {
					typedEndIndex = text.length;
					nameEndIndex = caretOffset;
				}
				else {
					typedEndIndex = closingQuoteIndex;
					nameEndIndex = closingQuoteIndex + 1;
				}
			}
			else {
				const bareName = /^[^\s,]*/.exec(text.slice(nameStartIndex))?.[0] ?? '';
				typedEndIndex = nameStartIndex + bareName.length;
				nameEndIndex = typedEndIndex;
			}

			if (caretOffset >= typedStartIndex && caretOffset <= typedEndIndex) {
				const typedText = text.slice(typedStartIndex, caretOffset);
				return { nameStartIndex, nameEndIndex, typedText };
			}

			if (text[nameEndIndex] !== ',') break;
			nameStartIndex = nameEndIndex + 1;
			while (text[nameStartIndex] === ' ') nameStartIndex++;
		}
	}

	return null;
}
