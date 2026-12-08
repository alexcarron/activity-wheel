import { createPortal } from 'react-dom';
import type { TypedTag } from '../../../../domain-logic/typed-quick-input/parse-typed-quick-input';
import { keepInsideViewportWidth } from './keep-inside-viewport-width';
import './TypedTagTooltip.css';

interface Props {
	typedTag: TypedTag;
	isEscaped: boolean;
	position: { left: number; top: number };
}

export function TypedTagTooltip({ typedTag, isEscaped, position }: Props) {
	let explanation = `New tag: ${typedTag.name}`;
	if (typedTag.existingTag) explanation = `Tag: ${typedTag.existingTag.name}`;
	let instruction = 'Click to keep as text';
	if (isEscaped) instruction = 'Click to become tag';

	return createPortal(
		<div
			ref={(tooltip) => keepInsideViewportWidth(tooltip, position.left)}
			className="typed-tag-tooltip"
			style={{ top: position.top }}
			role="tooltip"
		>
			<span>{explanation}</span>
			<span className="typed-tag-tooltip-instruction">{instruction}</span>
		</div>,
		document.body,
	);
}
