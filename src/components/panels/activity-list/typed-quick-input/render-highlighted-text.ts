import type { TypedTag } from '../../../../domain-logic/typed-quick-input/parse-typed-quick-input';
import { getCaretOffset, setCaretOffset, shiftCaretOffsetPastRemovedBackslashes } from './editor-caret';

export function renderHighlightedText({
	editor,
	text,
	typedTags,
	escapedTypedTags,
}: {
	editor: HTMLElement;
	text: string;
	typedTags: readonly TypedTag[];
	escapedTypedTags: readonly TypedTag[];
}): void {
	const highlights = [
		...typedTags.map((typedTag, index) => ({ typedTag, index, isEscaped: false })),
		...escapedTypedTags.map((typedTag, index) => ({ typedTag, index, isEscaped: true })),
	].sort((first, second) => first.typedTag.startIndex - second.typedTag.startIndex);

	const content = document.createElement('div');
	let copiedUpToIndex = 0;
	for (const { typedTag, index, isEscaped } of highlights) {
		const highlight = document.createElement('span');
		highlight.textContent = text.slice(typedTag.startIndex, typedTag.endIndex);
		highlight.dataset.typedTagIndex = String(index);
		if (isEscaped) {
			highlight.className = 'escaped-typed-tag';
			highlight.dataset.isEscaped = 'true';
		}
		else {
			highlight.className = 'typed-tag';
			const color = typedTag.existingTag?.color;
			if (color) highlight.style.setProperty('--typed-tag-color', color);
		}
		content.append(text.slice(copiedUpToIndex, typedTag.startIndex), highlight);
		copiedUpToIndex = typedTag.endIndex;
	}
	content.append(text.slice(copiedUpToIndex));

	if (editor.innerHTML === content.innerHTML) return;

	let caretOffset: number | null = null;
	if (document.activeElement === editor) caretOffset = getCaretOffset(editor);
	const previousText = editor.textContent ?? '';
	editor.replaceChildren(...content.childNodes);

	if (caretOffset === null) return;
	const shiftedCaretOffset = shiftCaretOffsetPastRemovedBackslashes({
		previousText,
		nextText: text,
		caretOffset,
	});
	setCaretOffset(editor, shiftedCaretOffset);
}
