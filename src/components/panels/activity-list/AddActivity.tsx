import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import './AddActivity.css';
import type { TagMetadata } from '../../../domain-logic/types';
import { useTypedQuickInput } from '../../../hooks/useTypedQuickInput';
import { AddActivityButton } from './AddActivityButton';
import { TypedQuickInput } from './typed-quick-input/TypedQuickInput';
import { HOTKEYS } from '../../../constants/hotkeys';

const ADD_ACTIVITY_FORM_ID = 'add-activity-form';

interface Props {
	existingTagsSortedByUsage: readonly TagMetadata[];
	onAdd(name: string, tagNames: string[]): Promise<void>;
}

export function AddActivity({ existingTagsSortedByUsage, onAdd }: Props) {
	const {
		text,
		activityName,
		tagNames,
		typedTags,
		escapedTypedTags,
		changeText,
		toggleTypedTagEscape,
		clearText,
	} = useTypedQuickInput(existingTagsSortedByUsage);
	const [busy, setBusy] = useState(false);
	const formRef = useRef<HTMLFormElement>(null);

	const submit = useCallback(
		async (event: FormEvent): Promise<void> => {
			event.preventDefault();
			if (!activityName) return;
			setBusy(true);
			try {
				await onAdd(activityName, tagNames);
				clearText();
			}
			finally {
				setBusy(false);
			}
		},
		[activityName, tagNames, onAdd, clearText],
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
			<TypedQuickInput
				text={text}
				typedTags={typedTags}
				escapedTypedTags={escapedTypedTags}
				existingTagsSortedByUsage={existingTagsSortedByUsage}
				placeholder="Add an activity (e.g. Play Minecraft)"
				disabled={busy}
				onChangeText={changeText}
				onToggleTypedTagEscape={toggleTypedTagEscape}
				onSubmit={() => {
					if (!busy) formRef.current?.requestSubmit();
				}}
			/>
			<AddActivityButton formID={ADD_ACTIVITY_FORM_ID} disabled={busy || !activityName} />
		</form>
	);
}
