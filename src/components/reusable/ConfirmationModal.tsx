import { useState } from 'react';
import { HOTKEYS } from '../../constants/hotkeys';
import { KeyboardHint } from './KeyboardHint';
import { Modal } from './Modal';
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
	const canConfirm = confirmationPhrase === undefined || typedPhrase.trim().toLowerCase() === confirmationPhrase;

	const closeAndConfirm = (): void => {
		onClose();
		onConfirm();
	};

	const confirmOnShortcut = (event: KeyboardEvent): void => {
		const isEnter = event.key === HOTKEYS.CONFIRM_MODAL.code;
		const isDeleteOutsideTextInput = event.key === HOTKEYS.CONFIRM_MODAL_ALTERNATIVE.code && !(event.target instanceof HTMLInputElement);
		if (!isEnter && !isDeleteOutsideTextInput) return;

		const isPressingFocusedButton = isEnter && event.target instanceof HTMLButtonElement;
		if (isPressingFocusedButton && !event.repeat) return;

		event.preventDefault();
		if (!event.repeat && canConfirm) closeAndConfirm();
	};

	return (
		<Modal
			label={title}
			className="confirmation-modal"
			onKeyDown={confirmOnShortcut}
			onClose={onClose}
		>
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
		</Modal>
	);
}
