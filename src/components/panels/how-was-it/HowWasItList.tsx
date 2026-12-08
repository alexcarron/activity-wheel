import { useEffect } from 'react';
import type { CSSProperties } from 'react';
import type { ChosenActivity, RatingFeedbackAction } from '../../../domain-logic/types';
import type { ChosenActivityClearedBy, ChosenActivityWithDetails } from '../../../hooks/useChosenActivities';
import { useIsMouseOverOrFocusInside } from '../../../hooks/useIsMouseOverOrFocusInside';
import { DrainingFeedbackWithUndo } from '../../reusable/DrainingFeedbackWithUndo';
import { RatingIconButtons } from '../../reusable/RatingIconButtons';
import { XIcon } from '../../svg-icons/XIcon';
import './HowWasItList.css';

const CLEARED_CHOSEN_ACTIVITY_FADE_OUT_MILLISECONDS = 450;

function ClearedChosenActivityItem({
	activityName,
	clearedBy,
	isFadingOut,
	onStartFadingOut,
	onFinishFadingOut,
	onUndo,
}: {
	activityName: string;
	clearedBy: ChosenActivityClearedBy;
	isFadingOut: boolean;
	onStartFadingOut(): void;
	onFinishFadingOut(): void;
	onUndo(): void;
}) {
	const { isMouseOverOrFocusInside, mouseOverAndFocusHandlers } = useIsMouseOverOrFocusInside();

	useEffect(() => {
		if (!isFadingOut) return;
		const timer = setTimeout(onFinishFadingOut, CLEARED_CHOSEN_ACTIVITY_FADE_OUT_MILLISECONDS);
		return () => clearTimeout(timer);
	}, [isFadingOut, onFinishFadingOut]);

	return (
		<li className={`how-was-it-entry${isFadingOut ? ' is-fading-out' : ''}`} {...mouseOverAndFocusHandlers}>
			<div className="how-was-it-item">
				<span className="how-was-it-name" title={activityName}>
					{activityName}
				</span>
				<DrainingFeedbackWithUndo
					feedback={clearedBy}
					isCountdownPaused={isMouseOverOrFocusInside || isFadingOut}
					onCountdownEnd={onStartFadingOut}
					onUndo={onUndo}
				/>
			</div>
		</li>
	);
}

export function HowWasItList({
	chosenActivitiesNewestFirst,
	onRate,
	onDismiss,
	onUndoRating,
	onUndoDismissal,
	onStartFadingOutClearedChosenActivity,
	onForgetClearedChosenActivity,
}: {
	chosenActivitiesNewestFirst: readonly ChosenActivityWithDetails[];
	onRate(activityID: string, action: RatingFeedbackAction): void;
	onDismiss(activityID: string): void;
	onUndoRating(activityID: string): void;
	onUndoDismissal(chosenActivity: ChosenActivity): void;
	onStartFadingOutClearedChosenActivity(activityID: string): void;
	onForgetClearedChosenActivity(activityID: string): void;
}) {
	if (chosenActivitiesNewestFirst.length === 0) return null;

	const isPanelCollapsing = chosenActivitiesNewestFirst.every(({ clearedState }) => clearedState?.isFadingOut);
	const fadeOutDurationStyle = {
		'--how-was-it-fade-out-duration': `${CLEARED_CHOSEN_ACTIVITY_FADE_OUT_MILLISECONDS}ms`,
	} as CSSProperties;

	return (
		<div className={`how-was-it-collapser${isPanelCollapsing ? ' is-collapsing' : ''}`} style={fadeOutDurationStyle}>
			<section className="app-panel how-was-it" aria-label="How was it?">
				<h2>
					How was it?
				</h2>
				<ul className="how-was-it-items">
					{chosenActivitiesNewestFirst.map(({ activity, chosenActivity, clearedState }) => {
						if (clearedState) {
							const { clearedBy } = clearedState;
							return (
								<ClearedChosenActivityItem
									key={activity.id}
									activityName={activity.name}
									clearedBy={clearedBy}
									isFadingOut={clearedState.isFadingOut}
									onStartFadingOut={() => onStartFadingOutClearedChosenActivity(activity.id)}
									onFinishFadingOut={() => onForgetClearedChosenActivity(activity.id)}
									onUndo={() => {
										if (clearedBy === 'dismissal') {
											onUndoDismissal(chosenActivity);
										}
										else {
											onUndoRating(activity.id);
										}
									}}
								/>
							);
						}

						return (
							<li key={activity.id} className="how-was-it-entry">
								<div className="how-was-it-item">
									<span className="how-was-it-name" title={activity.name}>
										{activity.name}
									</span>
									<div className="how-was-it-actions">
										<RatingIconButtons onRate={(action) => onRate(activity.id, action)} />
										<button
											type="button"
											className="icon-btn how-was-it-dismiss"
											onClick={() => onDismiss(activity.id)}
											title="Remove from this list without rating"
											aria-label={`Remove "${activity.name}" from this list without rating`}
										>
											<XIcon />
										</button>
									</div>
								</div>
							</li>
						);
					})}
				</ul>
			</section>
		</div>
	);
}
