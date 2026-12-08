import type { RatingFeedbackAction } from '../../../domain-logic/types';
import { useIsMouseOverOrFocusInside } from '../../../hooks/useIsMouseOverOrFocusInside';
import { DrainingFeedbackWithUndo } from '../../reusable/DrainingFeedbackWithUndo';
import { RatingIconButtons } from '../../reusable/RatingIconButtons';

export function QuickActivitySearchResult({
	activityID,
	activityName,
	isHighlighted,
	givenRating,
	onFocusInside,
	onRate,
	onUndoRating,
	onCountdownEnd,
}: {
	activityID: string;
	activityName: string;
	isHighlighted: boolean;
	givenRating: RatingFeedbackAction | undefined;
	onFocusInside(): void;
	onRate(action: RatingFeedbackAction): void;
	onUndoRating(): void;
	onCountdownEnd(): void;
}) {
	const { isMouseOverOrFocusInside, mouseOverAndFocusHandlers } = useIsMouseOverOrFocusInside();
	const ratingGroupLabel = `Rate ${activityName}`;

	return (
		<li
			className={`quick-activity-search-result${isHighlighted ? ' is-highlighted' : ''}`}
			data-activity-id={activityID}
			aria-label={activityName}
			tabIndex={-1}
			{...mouseOverAndFocusHandlers}
			onFocus={() => {
				mouseOverAndFocusHandlers.onFocus();
				onFocusInside();
			}}
		>
			<span className="quick-activity-search-result-name" title={activityName}>
				{activityName}
			</span>
			{/* Keeps focus in the search input, so tapping a button leaves the phone keyboard open. */}
			<div className="quick-activity-search-result-actions" onMouseDown={(event) => event.preventDefault()}>
				{givenRating ? (
					<DrainingFeedbackWithUndo
						feedback={givenRating}
						isCountdownPaused={isMouseOverOrFocusInside}
						onCountdownEnd={onCountdownEnd}
						onUndo={onUndoRating}
					/>
				) : (
					<div className="quick-activity-search-result-ratings" role="group" aria-label={ratingGroupLabel}>
						<RatingIconButtons onRate={onRate} />
					</div>
				)}
			</div>
		</li>
	);
}
