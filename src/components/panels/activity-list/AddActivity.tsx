import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import './AddActivity.css';
import { MAXIMUM_ACTIVITY_NAME_LENGTH } from '../../../domain-logic/types';
import { AddActivityButton } from './AddActivityButton';
import { HOTKEYS } from '../../../constants/hotkeys';

const ADD_ACTIVITY_FORM_ID = 'add-activity-form';

interface Props {
	onAdd(name: string): Promise<void>;
}

export function AddActivity({ onAdd }: Props) {
	const [name, setName] = useState('');
	const [busy, setBusy] = useState(false);
	const formRef = useRef<HTMLFormElement>(null);

	const submit = useCallback(
		async (event: FormEvent): Promise<void> => {
			event.preventDefault();
			const trimmed = name.trim();
			if (!trimmed) return;
			setBusy(true);
			try {
				await onAdd(trimmed);
				setName('');
			}
			finally {
				setBusy(false);
			}
		},
		[name, onAdd],
	);

	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent): void => {
			if (!event.ctrlKey || event.key !== HOTKEYS.ADD_ACTIVITY.code) return;
			event.preventDefault();
			if (!event.repeat && !busy) formRef.current?.requestSubmit();
		};

		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [busy]);

	return (
		<form ref={formRef} id={ADD_ACTIVITY_FORM_ID} className="add-activity" onSubmit={submit}>
			<input
				type="text"
				className="add-activity-input"
				placeholder="Add an activity (e.g. Play Minecraft)"
				value={name}
				onChange={(event) => setName(event.target.value)}
				maxLength={MAXIMUM_ACTIVITY_NAME_LENGTH}
				disabled={busy}
			/>
			<AddActivityButton formID={ADD_ACTIVITY_FORM_ID} disabled={busy || name.trim().length === 0} />
		</form>
	);
}
