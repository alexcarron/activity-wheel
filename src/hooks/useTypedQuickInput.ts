import { useCallback, useMemo, useState } from 'react';
import type { TagMetadata } from '../domain-logic/types';
import { applyTextChange } from '../domain-logic/typed-quick-input/apply-text-change';
import { parseTypedQuickInput, type EscapedTypedTagLocation, type TypedTag } from '../domain-logic/typed-quick-input/parse-typed-quick-input';

export function useTypedQuickInput(existingTags: readonly TagMetadata[]) {
	const [{ text, escapedTypedTagLocations }, setInput] = useState<{
		text: string;
		escapedTypedTagLocations: EscapedTypedTagLocation[];
	}>({ text: '', escapedTypedTagLocations: [] });

	const parsedInput = useMemo(
		() => parseTypedQuickInput({
			text,
			existingTags,
			escapedTypedTagLocations,
		}),
		[text, existingTags, escapedTypedTagLocations],
	);

	const changeText = (nextText: string): void => {
		setInput((previous) => applyTextChange({
			previousText: previous.text,
			nextText,
			escapedTypedTagLocations: previous.escapedTypedTagLocations,
		}));
	};

	const toggleTypedTagEscape = ({ startIndex, endIndex }: TypedTag): void => {
		setInput((previous) => {
			const otherLocations = previous.escapedTypedTagLocations.filter((location) => location.startIndex !== startIndex);
			const wasEscaped = otherLocations.length < previous.escapedTypedTagLocations.length;
			if (wasEscaped) return { text: previous.text, escapedTypedTagLocations: otherLocations };

			const matchedText = previous.text.slice(startIndex, endIndex);
			const location = { startIndex, endIndex, matchedText };
			return { text: previous.text, escapedTypedTagLocations: [...otherLocations, location] };
		});
	};

	const clearText = useCallback((): void => setInput({ text: '', escapedTypedTagLocations: [] }), []);

	return {
		...parsedInput,
		text,
		changeText,
		toggleTypedTagEscape,
		clearText,
	};
}
