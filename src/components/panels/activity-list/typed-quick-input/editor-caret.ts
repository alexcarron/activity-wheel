export function getCaretOffset(editor: HTMLElement): number | null {
	const selection = window.getSelection();
	if (!selection || selection.rangeCount === 0) return null;
	const range = selection.getRangeAt(0);
	if (!editor.contains(range.startContainer)) return null;

	const rangeBeforeCaret = range.cloneRange();
	rangeBeforeCaret.selectNodeContents(editor);
	rangeBeforeCaret.setEnd(range.startContainer, range.startOffset);
	return rangeBeforeCaret.toString().length;
}

export function setCaretOffset(editor: HTMLElement, offset: number): void {
	const range = document.createRange();
	range.selectNodeContents(editor);
	range.collapse(false);

	const textNodes = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
	let remainingOffset = offset;
	for (let node = textNodes.nextNode(); node; node = textNodes.nextNode()) {
		const textLength = node.textContent?.length ?? 0;
		if (remainingOffset <= textLength) {
			range.setStart(node, remainingOffset);
			range.collapse(true);
			break;
		}
		remainingOffset -= textLength;
	}

	const selection = window.getSelection();
	selection?.removeAllRanges();
	selection?.addRange(range);
}

export function getCaretRect(editor: HTMLElement): DOMRect {
	const range = window.getSelection()?.getRangeAt(0);
	return range?.getClientRects?.()[0] ?? editor.getBoundingClientRect();
}

export function shiftCaretOffsetPastRemovedBackslashes({
	previousText,
	nextText,
	caretOffset,
}: {
	previousText: string;
	nextText: string;
	caretOffset: number;
}): number {
	if (nextText.length >= previousText.length) return caretOffset;

	let nextIndex = 0;
	for (let previousIndex = 0; previousIndex < caretOffset; previousIndex++) {
		if (previousText[previousIndex] === nextText[nextIndex]) nextIndex++;
		else if (previousText[previousIndex] !== '\\') return caretOffset;
	}
	return nextIndex;
}
