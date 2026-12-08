import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import type { ClipboardEvent, KeyboardEvent, MouseEvent, PointerEvent } from 'react';
import { MAXIMUM_ACTIVITY_NAME_LENGTH, type TagMetadata } from '../../../../domain-logic/types';
import { findTagEntryAtCaret, type TagEntry } from '../../../../domain-logic/typed-quick-input/find-tag-entry-at-caret';
import type { TypedTag } from '../../../../domain-logic/typed-quick-input/parse-typed-quick-input';
import { getCaretOffset, getCaretRect, setCaretOffset } from './editor-caret';
import { renderHighlightedText } from './render-highlighted-text';
import { TagSuggestionList } from './TagSuggestionList';
import { TypedTagTooltip } from './TypedTagTooltip';
import './TypedQuickInput.css';

interface Props {
	text: string;
	typedTags: readonly TypedTag[];
	escapedTypedTags: readonly TypedTag[];
	existingTagsSortedByUsage: readonly TagMetadata[];
	placeholder: string;
	disabled: boolean;
	onChangeText(text: string): void;
	onToggleTypedTagEscape(typedTag: TypedTag): void;
	onSubmit(): void;
}

export function TypedQuickInput({
	text,
	typedTags,
	escapedTypedTags,
	existingTagsSortedByUsage,
	placeholder,
	disabled,
	onChangeText,
	onToggleTypedTagEscape,
	onSubmit,
}: Props) {
	const editorRef = useRef<HTMLDivElement>(null);
	const isComposingRef = useRef(false);
	const pendingCaretOffsetRef = useRef<number | null>(null);
	const [suggestionTarget, setSuggestionTarget] = useState<{ entry: TagEntry; position: { left: number; top: number } } | null>(null);
	const [highlightedIndex, setHighlightedIndex] = useState(0);
	const [hovered, setHovered] = useState<{ typedTag: TypedTag; isEscaped: boolean; position: { left: number; top: number } } | null>(null);

	let suggestedTags: TagMetadata[] = [];
	if (suggestionTarget) {
		const { nameStartIndex, typedText } = suggestionTarget.entry;
		const lowercaseTypedText = typedText.trim().toLowerCase();
		const tagIDsTypedElsewhere = new Set(
			typedTags
				.filter((typedTag) => nameStartIndex < typedTag.startIndex || nameStartIndex >= typedTag.endIndex)
				.map((typedTag) => typedTag.existingTag?.id),
		);
		suggestedTags = existingTagsSortedByUsage.filter((tag) => !tagIDsTypedElsewhere.has(tag.id) && tag.name.toLowerCase().includes(lowercaseTypedText));
	}

	const updateSuggestionTarget = (): void => {
		const editor = editorRef.current;
		if (!editor) return;
		const caretOffset = getCaretOffset(editor);
		let entry: TagEntry | null = null;
		if (caretOffset !== null) entry = findTagEntryAtCaret(editor.textContent ?? '', caretOffset);
		setHighlightedIndex(0);
		if (!entry) {
			setSuggestionTarget(null);
			return;
		}
		const caretRect = getCaretRect(editor);
		setSuggestionTarget({ entry, position: { left: caretRect.left, top: caretRect.bottom } });
	};

	const chooseTag = (tag: TagMetadata): void => {
		if (!suggestionTarget) return;
		const { nameStartIndex, nameEndIndex } = suggestionTarget.entry;
		let insertedName = tag.name;
		if (/[\s,]/.test(tag.name)) insertedName = `"${tag.name}"`;
		const followingCharacter = text[nameEndIndex];
		if (followingCharacter !== ' ' && followingCharacter !== ',') insertedName += ' ';

		pendingCaretOffsetRef.current = nameStartIndex + insertedName.length;
		setSuggestionTarget(null);
		onChangeText(text.slice(0, nameStartIndex) + insertedName + text.slice(nameEndIndex));
	};

	const readEditorText = (): void => {
		const editorText = editorRef.current?.textContent ?? '';
		const singleLineText = editorText.replace(/[\r\n\u00a0]/g, ' ').slice(0, MAXIMUM_ACTIVITY_NAME_LENGTH);
		setHovered(null);
		onChangeText(singleLineText);
		updateSuggestionTarget();
	};

	useLayoutEffect(() => {
		const editor = editorRef.current;
		if (!editor || isComposingRef.current) return;
		renderHighlightedText({
			editor,
			text,
			typedTags,
			escapedTypedTags,
		});
		if (pendingCaretOffsetRef.current === null) return;
		setCaretOffset(editor, pendingCaretOffsetRef.current);
		pendingCaretOffsetRef.current = null;
	}, [text, typedTags, escapedTypedTags]);

	const onSelectionChange = useEffectEvent(() => {
		if (document.activeElement === editorRef.current) updateSuggestionTarget();
	});

	const onBeforeInput = useEffectEvent((event: InputEvent) => {
		if (event.inputType !== 'insertParagraph' && event.inputType !== 'insertLineBreak') return;
		event.preventDefault();
		onSubmit();
	});

	useEffect(() => {
		const editor = editorRef.current;
		const handleSelectionChange = () => onSelectionChange();
		const handleBeforeInput = (event: Event) => onBeforeInput(event as InputEvent);
		document.addEventListener('selectionchange', handleSelectionChange);
		editor?.addEventListener('beforeinput', handleBeforeInput);
		return () => {
			document.removeEventListener('selectionchange', handleSelectionChange);
			editor?.removeEventListener('beforeinput', handleBeforeInput);
		};
	}, []);

	const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
		if (event.nativeEvent.isComposing) return;
		const isCommandShortcut = event.ctrlKey || event.metaKey;
		if (isCommandShortcut && ['b', 'i', 'u'].includes(event.key.toLowerCase())) event.preventDefault();
		if (isCommandShortcut) return;

		if (suggestedTags.length > 0) {
			const isChoosing = event.key === 'Tab' || (event.key === 'Enter' && !event.shiftKey);
			if (isChoosing || ['ArrowDown', 'ArrowUp', 'Escape'].includes(event.key)) {
				event.preventDefault();
				event.stopPropagation();
				if (event.key === 'ArrowDown') setHighlightedIndex(Math.min(highlightedIndex + 1, suggestedTags.length - 1));
				else if (event.key === 'ArrowUp') setHighlightedIndex(Math.max(highlightedIndex - 1, 0));
				else if (event.key === 'Escape') setSuggestionTarget(null);
				else chooseTag(suggestedTags[highlightedIndex]);
				return;
			}
		}

		if (event.key === 'Enter') {
			event.preventDefault();
			onSubmit();
		}
	};

	const handlePaste = (event: ClipboardEvent<HTMLDivElement>): void => {
		const pastedText = event.clipboardData.getData('text/plain');
		if (!/[\r\n]/.test(pastedText)) return;
		event.preventDefault();
		document.execCommand('insertText', false, pastedText.replace(/[\r\n]+/g, ' '));
	};

	const findTypedTagAt = (target: EventTarget): { typedTag: TypedTag; isEscaped: boolean; element: HTMLElement } | null => {
		if (!(target instanceof HTMLElement)) return null;
		const element = target.closest<HTMLElement>('[data-typed-tag-index]');
		if (!element) return null;
		const isEscaped = element.dataset.isEscaped === 'true';
		let candidates = typedTags;
		if (isEscaped) candidates = escapedTypedTags;
		const typedTag = candidates[Number(element.dataset.typedTagIndex)];
		if (!typedTag) return null;
		return { typedTag, isEscaped, element };
	};

	const handlePointerOver = (event: PointerEvent<HTMLDivElement>): void => {
		if (event.pointerType === 'touch') return;
		const found = findTypedTagAt(event.target);
		if (!found) {
			setHovered(null);
			return;
		}
		const { left, top } = found.element.getBoundingClientRect();
		setHovered({ typedTag: found.typedTag, isEscaped: found.isEscaped, position: { left, top } });
	};

	const handleClick = (event: MouseEvent<HTMLDivElement>): void => {
		const found = findTypedTagAt(event.target);
		setHovered(null);
		if (found && !disabled) onToggleTypedTagEscape(found.typedTag);
	};

	return (
		<>
			<div
				ref={editorRef}
				className="typed-quick-input"
				contentEditable={disabled ? false : 'plaintext-only'}
				suppressContentEditableWarning
				tabIndex={0}
				role="textbox"
				aria-label={placeholder}
				aria-disabled={disabled}
				data-placeholder={placeholder}
				enterKeyHint="done"
				onInput={() => {
					if (!isComposingRef.current) readEditorText();
				}}
				onCompositionStart={() => {
					isComposingRef.current = true;
				}}
				onCompositionEnd={() => {
					isComposingRef.current = false;
					readEditorText();
				}}
				onKeyDown={handleKeyDown}
				onPaste={handlePaste}
				onClick={handleClick}
				onPointerOver={handlePointerOver}
				onPointerLeave={() => setHovered(null)}
				onBlur={() => setSuggestionTarget(null)}
			/>

			{suggestionTarget && suggestedTags.length > 0 && (
				<TagSuggestionList
					suggestedTags={suggestedTags}
					highlightedIndex={highlightedIndex}
					position={suggestionTarget.position}
					onHighlightIndex={setHighlightedIndex}
					onChooseTag={chooseTag}
				/>
			)}

			{hovered && (
				<TypedTagTooltip
					typedTag={hovered.typedTag}
					isEscaped={hovered.isEscaped}
					position={hovered.position}
				/>
			)}
		</>
	);
}
