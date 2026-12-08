import { useState } from 'react';
import type { PointerEvent } from 'react';

export function useIsMouseOverOrFocusInside() {
	const [isMouseOver, setIsMouseOver] = useState(false);
	const [isFocusInside, setIsFocusInside] = useState(false);

	return {
		isMouseOverOrFocusInside: isMouseOver || isFocusInside,
		mouseOverAndFocusHandlers: {
			onPointerEnter: (event: PointerEvent) => {
				if (event.pointerType === 'mouse') setIsMouseOver(true);
			},
			onPointerLeave: (event: PointerEvent) => {
				if (event.pointerType === 'mouse') setIsMouseOver(false);
			},
			onFocus: () => setIsFocusInside(true),
			onBlur: () => setIsFocusInside(false),
		},
	};
}
