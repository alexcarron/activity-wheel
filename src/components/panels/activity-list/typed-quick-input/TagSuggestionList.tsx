import { createPortal } from 'react-dom';
import type { TagMetadata } from '../../../../domain-logic/types';
import { keepInsideViewportWidth } from './keep-inside-viewport-width';
import './TagSuggestionList.css';

interface Props {
	suggestedTags: readonly TagMetadata[];
	highlightedIndex: number;
	position: { left: number; top: number };
	onHighlightIndex(index: number): void;
	onChooseTag(tag: TagMetadata): void;
}

export function TagSuggestionList({ suggestedTags, highlightedIndex, position, onHighlightIndex, onChooseTag }: Props) {
	return createPortal(
		<ul
			ref={(list) => keepInsideViewportWidth(list, position.left)}
			className="tag-suggestion-list"
			style={{ top: position.top }}
			role="listbox"
			aria-label="Tag suggestions"
		>
			{suggestedTags.map((tag, index) => (
				<li key={tag.id}>
					<button
						ref={(button) => {
							if (index === highlightedIndex) button?.scrollIntoView?.({ block: 'nearest' });
						}}
						type="button"
						role="option"
						aria-selected={index === highlightedIndex}
						className="tag-suggestion"
						title={tag.name}
						onMouseDown={(event) => event.preventDefault()}
						onMouseMove={() => onHighlightIndex(index)}
						onClick={() => onChooseTag(tag)}
					>
						{tag.name}
					</button>
				</li>
			))}
		</ul>,
		document.body,
	);
}
