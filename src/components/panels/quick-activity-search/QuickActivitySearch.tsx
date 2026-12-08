import { useRef, useState } from 'react';
import type { Activity, RatingFeedbackAction } from '../../../domain-logic/types';
import { getQuickActivitySearchResults } from '../../../domain-logic/quick-activity-search-logic';
import { HOTKEYS } from '../../../constants/hotkeys';
import { LoadingSpinner } from '../../reusable/LoadingSpinner';
import { Modal } from '../../reusable/Modal';
import { SearchIcon } from '../../svg-icons/SearchIcon';
import { XIcon } from '../../svg-icons/XIcon';
import { QuickActivitySearchResult } from './QuickActivitySearchResult';
import { QUICK_ACTIVITY_SEARCH_PLACEHOLDER } from './quick-activity-search-placeholder';
import './QuickActivitySearch.css';

const HOTKEY_CODE_TO_RATING_ACTION: Record<string, RatingFeedbackAction> = {
	[HOTKEYS.LOVE_IT.code]: 'love',
	[HOTKEYS.LIKE_IT.code]: 'like',
	[HOTKEYS.NEUTRAL.code]: 'neutral',
	[HOTKEYS.DISLIKE_IT.code]: 'dislike',
	[HOTKEYS.HATE_IT.code]: 'hate',
};

export function QuickActivitySearch({
	activities,
	chosenActivityIDsNewestFirst,
	isLoading,
	onRate,
	onUndoRating,
	onClose,
}: {
	activities: readonly Activity[];
	chosenActivityIDsNewestFirst: readonly string[];
	isLoading: boolean;
	onRate(activityID: string, action: RatingFeedbackAction): Promise<boolean>;
	onUndoRating(activityID: string): void;
	onClose(): void;
}) {
	const [nameQuery, setNameQuery] = useState('');
	const [highlightedIndex, setHighlightedIndex] = useState(0);
	const [activityIDsInKeptOrder, setActivityIDsInKeptOrder] = useState<readonly string[] | null>(null);
	const [activityIDToGivenRating, setActivityIDToGivenRating] = useState<ReadonlyMap<string, RatingFeedbackAction>>(new Map());
	const inputRef = useRef<HTMLInputElement>(null);
	const resultsRef = useRef<HTMLUListElement>(null);

	let results: readonly Activity[];
	if (activityIDsInKeptOrder) {
		results = activityIDsInKeptOrder.flatMap((activityID) => activities.filter((activity) => activity.id === activityID));
	}
	else {
		results = getQuickActivitySearchResults({
			activities,
			chosenActivityIDsNewestFirst,
			nameQuery,
		});
	}

	const focusInputIfFocusIsInResults = (): void => {
		if (resultsRef.current?.contains(document.activeElement)) inputRef.current?.focus();
	};

	const forgetGivenRating = (activityID: string): void => {
		setActivityIDToGivenRating((previous) => {
			const next = new Map(previous);
			next.delete(activityID);
			return next;
		});
	};

	const rate = async (activityID: string, action: RatingFeedbackAction): Promise<void> => {
		setActivityIDsInKeptOrder(results.map((activity) => activity.id));
		focusInputIfFocusIsInResults();
		const wasRated = await onRate(activityID, action);
		if (!wasRated) return;
		setActivityIDToGivenRating((previous) => new Map(previous).set(activityID, action));
	};

	const undoRating = (activityID: string): void => {
		focusInputIfFocusIsInResults();
		forgetGivenRating(activityID);
		onUndoRating(activityID);
	};

	const getResultElement = (index: number): HTMLElement | undefined => {
		return resultsRef.current?.children[index] as HTMLElement | undefined;
	};

	const getResultButtons = (result: HTMLElement): HTMLButtonElement[] => {
		return [...result.querySelectorAll<HTMLButtonElement>('.quick-activity-search-result-actions button')];
	};

	const handleSearchInputKey = (event: KeyboardEvent): void => {
		if (event.key === 'ArrowDown' || event.key === 'Enter') {
			event.preventDefault();
			getResultElement(highlightedIndex)?.focus();
		}
		else if (event.key === 'ArrowUp') {
			event.preventDefault();
		}
	};

	const focusResultAbove = (index: number, buttonIndex: number): void => {
		if (index === 0) {
			inputRef.current?.focus();
			return;
		}
		focusResult(index - 1, buttonIndex);
	};

	const focusResult = (index: number, buttonIndex: number): void => {
		const result = getResultElement(index);
		if (!result) return;
		const buttons = getResultButtons(result);
		const button = buttons[Math.min(buttonIndex, buttons.length - 1)];
		(button ?? result).focus();
	};

	const handleResultArrowKey = (event: KeyboardEvent, result: HTMLElement): void => {
		const index = [...resultsRef.current!.children].indexOf(result);
		const buttons = getResultButtons(result);
		const buttonIndex = buttons.indexOf(event.target as HTMLButtonElement);
		event.preventDefault();
		if (event.key === 'ArrowDown') {
			focusResult(index + 1, buttonIndex);
		}
		else if (event.key === 'ArrowUp') {
			focusResultAbove(index, buttonIndex);
		}
		else if (event.key === 'ArrowRight') {
			buttons[Math.min(buttonIndex + 1, buttons.length - 1)]?.focus();
		}
		else if (buttonIndex > 0) {
			buttons[buttonIndex - 1].focus();
		}
		else {
			result.focus();
		}
	};

	const handleResultKey = (event: KeyboardEvent, result: HTMLElement): void => {
		if (event.key.startsWith('Arrow')) {
			handleResultArrowKey(event, result);
			return;
		}
		const activityID = result.dataset.activityId!;
		if (event.key === HOTKEYS.CANCEL_MODAL.code) {
			event.preventDefault();
			inputRef.current?.focus();
			return;
		}
		const action = HOTKEY_CODE_TO_RATING_ACTION[event.code];
		const isPlainKeyPress = !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey;
		if (!action || !isPlainKeyPress || activityIDToGivenRating.has(activityID)) return;
		event.preventDefault();
		void rate(activityID, action);
	};

	const handleKeyDown = (event: KeyboardEvent): void => {
		const isControlShortcut = (event.ctrlKey || event.metaKey) && event.code === HOTKEYS.QUICK_ACTIVITY_SEARCH_WITH_CONTROL.code;
		if (isControlShortcut) {
			event.preventDefault();
			inputRef.current?.focus();
			return;
		}
		if (event.target === inputRef.current) {
			handleSearchInputKey(event);
			return;
		}
		const focusedResult = (event.target as HTMLElement).closest<HTMLElement>('[data-activity-id]');
		if (focusedResult) handleResultKey(event, focusedResult);
	};

	let emptyMessage = 'No activities yet.';
	if (nameQuery.trim()) {
		emptyMessage = `No matches for "${nameQuery}".`;
	}

	return (
		<Modal
			label={QUICK_ACTIVITY_SEARCH_PLACEHOLDER}
			className="quick-activity-search"
			onKeyDown={handleKeyDown}
			onClose={onClose}
		>
			<div className="quick-activity-search-top">
				<div className="quick-activity-search-field">
					<SearchIcon />
					<input
						ref={inputRef}
						type="search"
						enterKeyHint="search"
						autoComplete="off"
						autoFocus
						placeholder={QUICK_ACTIVITY_SEARCH_PLACEHOLDER}
						aria-label={QUICK_ACTIVITY_SEARCH_PLACEHOLDER}
						value={nameQuery}
						onChange={(event) => {
							setNameQuery(event.target.value);
							setActivityIDsInKeptOrder(null);
							setHighlightedIndex(0);
							resultsRef.current?.scrollTo?.({ top: 0 });
						}}
					/>
				</div>
				<button type="button" className="quick-activity-search-close" onClick={onClose} title="Close" aria-label="Close">
					<XIcon />
				</button>
			</div>

			{results.length === 0 && isLoading && (
				<p className="quick-activity-search-message" role="status">
					<LoadingSpinner />
					Loading your data…
				</p>
			)}
			{results.length === 0 && !isLoading && <p className="quick-activity-search-message">{emptyMessage}</p>}

			<ul ref={resultsRef} className="quick-activity-search-results">
				{results.map((activity, index) => (
					<QuickActivitySearchResult
						key={activity.id}
						activityID={activity.id}
						activityName={activity.name}
						isHighlighted={index === highlightedIndex}
						givenRating={activityIDToGivenRating.get(activity.id)}
						onFocusInside={() => setHighlightedIndex(index)}
						onRate={(action) => void rate(activity.id, action)}
						onUndoRating={() => undoRating(activity.id)}
						onCountdownEnd={() => forgetGivenRating(activity.id)}
					/>
				))}
			</ul>
		</Modal>
	);
}
