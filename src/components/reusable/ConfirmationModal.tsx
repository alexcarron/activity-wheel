import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { HOTKEYS } from '../../constants/hotkeys';
import { KeyboardHint } from './KeyboardHint';
import './ConfirmationModal.css';

interface Props {
	readonly title: string;
	readonly message: string;
	readonly confirmButtonLabel: string;
	readonly isConfirmDanger?: boolean;
	readonly confirmationPhrase?: string;
	onConfirm(): void;
	onClose(): void;
}

export function ConfirmationModal({
	title,
	message,
	confirmButtonLabel,
	isConfirmDanger = true,
	confirmationPhrase,
	onConfirm,
	onClose,
}: Props) {
	const [typedPhrase, setTypedPhrase] = useState('');
	const [previouslyFocusedElement] = useState(() => document.activeElement);
	const modalRef = useRef<HTMLDivElement>(null);
	const canConfirm = confirmationPhrase === undefined || typedPhrase.trim().toLowerCase() === confirmationPhrase;

	const closeAndConfirm = (): void => {
		onClose();
		onConfirm();
	};

	useEffect(() => {
		const modal = modalRef.current;
		if (modal && !modal.contains(document.activeElement)) modal.focus();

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

		const onKeyDown = (event: KeyboardEvent): void => {
			// Stops every app shortcut behind the modal, since this listener runs before theirs.
			event.stopPropagation();

			if (event.key === HOTKEYS.CANCEL_MODAL.code) {
				event.preventDefault();
				onClose();
				return;
			}

			if (event.key === 'Tab') {
				keepFocusInModal(event);
				return;
			}

			const isEnter = event.key === HOTKEYS.CONFIRM_MODAL.code;
			const isDeleteOutsideTextInput = event.key === HOTKEYS.CONFIRM_MODAL_ALTERNATIVE.code && !(event.target instanceof HTMLInputElement);
			if (!isEnter && !isDeleteOutsideTextInput) return;

			const isPressingFocusedButton = isEnter && event.target instanceof HTMLButtonElement && modalRef.current!.contains(event.target);
			if (isPressingFocusedButton && !event.repeat) return;

			event.preventDefault();
			if (!event.repeat && canConfirm) closeAndConfirm();
		};

		window.addEventListener('keydown', onKeyDown, true);
		return () => window.removeEventListener('keydown', onKeyDown, true);
	});

	return createPortal(
		// React bubbles events from a portal to the component that rendered it, so they stop here to keep that component from reacting to clicks in the modal.
		<div
			className="modal-overlay"
			onClick={(event) => {
				event.stopPropagation();
				if (event.target === event.currentTarget) onClose();
			}}
			onDoubleClick={(event) => event.stopPropagation()}
			onMouseDown={(event) => event.stopPropagation()}
			onContextMenu={(event) => event.stopPropagation()}
		>
			<div ref={modalRef} className="modal" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
				<h2 className="modal-title">{title}</h2>
				<p className="modal-message">{message}</p>
				{confirmationPhrase !== undefined && (
					<label className="modal-confirmation-phrase">
						<span>
							Type <strong>{confirmationPhrase}</strong> to confirm.
						</span>
						<input
							type="text"
							value={typedPhrase}
							onChange={(event) => setTypedPhrase(event.target.value)}
							autoComplete="off"
							autoCapitalize="none"
							spellCheck={false}
							autoFocus
						/>
					</label>
				)}
				<div className="modal-actions">
					<button type="button" className="btn btn-secondary" onClick={onClose}>
						Cancel
						<KeyboardHint label={HOTKEYS.CANCEL_MODAL.label} />
					</button>
					<button
						type="button"
						className={isConfirmDanger ? 'btn btn-danger' : 'btn btn-primary'}
						onClick={closeAndConfirm}
						disabled={!canConfirm}
					>
						{confirmButtonLabel}
						<KeyboardHint label={HOTKEYS.CONFIRM_MODAL.label} />
					</button>
				</div>
			</div>
		</div>,
		document.body,
	);
}
