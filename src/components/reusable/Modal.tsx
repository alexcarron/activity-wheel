import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { HOTKEYS } from '../../constants/hotkeys';
import './Modal.css';

interface Props {
	readonly label: string;
	readonly className: string;
	readonly children: ReactNode;
	/** Runs before the modal's own Escape and Tab handling, which is skipped when this calls `preventDefault`. */
	onKeyDown(event: KeyboardEvent): void;
	onClose(): void;
}

export function Modal({
	label,
	className,
	children,
	onKeyDown,
	onClose,
}: Props) {
	const [previouslyFocusedElement] = useState(() => document.activeElement);
	const modalRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const modal = modalRef.current;
		if (modal && !modal.contains(document.activeElement)) {
			const firstInput = modal.querySelector('input');
			(firstInput ?? modal).focus();
		}

		return () => {
			if (previouslyFocusedElement instanceof HTMLElement) previouslyFocusedElement.focus();
		};
	}, [previouslyFocusedElement]);

	useEffect(() => {
		const keepFocusInModal = (event: KeyboardEvent): void => {
			const focusableElements = [...modalRef.current!.querySelectorAll<HTMLElement>('input, button:not(:disabled)')];
			const focusedIndex = focusableElements.indexOf(document.activeElement as HTMLElement);
			const step = event.shiftKey ? -1 : 1;
			let nextIndex = focusedIndex + step;
			if (focusedIndex === -1 && event.shiftKey) {
				nextIndex = focusableElements.length - 1;
			}
			event.preventDefault();
			focusableElements.at(nextIndex % focusableElements.length)?.focus();
		};

		const handleKeyDown = (event: KeyboardEvent): void => {
			// Stops every app shortcut behind the modal, since this listener runs before theirs.
			event.stopPropagation();

			onKeyDown(event);
			if (event.defaultPrevented) return;

			if (event.key === HOTKEYS.CANCEL_MODAL.code) {
				event.preventDefault();
				onClose();
			}
			else if (event.key === 'Tab') {
				keepFocusInModal(event);
			}
		};

		window.addEventListener('keydown', handleKeyDown, true);
		return () => window.removeEventListener('keydown', handleKeyDown, true);
	});

	return createPortal(
		// React bubbles events from a portal to the component that rendered it, so they stop here to keep that component from reacting to clicks in the modal.
		<div
			className={`modal-overlay ${className}`}
			onClick={(event) => {
				event.stopPropagation();
				if (event.target === event.currentTarget) onClose();
			}}
			onDoubleClick={(event) => event.stopPropagation()}
			onMouseDown={(event) => event.stopPropagation()}
			onContextMenu={(event) => event.stopPropagation()}
		>
			<div ref={modalRef} className="modal" role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>
				{children}
			</div>
		</div>,
		document.body,
	);
}
