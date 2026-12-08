import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import type { RatingFeedbackAction } from '../../domain-logic/types';
import { FEEDBACK_ACTION_TO_BUTTON_LABEL, FEEDBACK_ACTION_TO_PAST_TENSE_LABEL } from '../../constants/feedback-buttons';
import { RatingIcon } from './RatingIcon';
import { UndoIcon } from '../svg-icons/UndoIcon';
import { XIcon } from '../svg-icons/XIcon';
import './DrainingFeedbackWithUndo.css';

const COUNTDOWN_MILLISECONDS = 7000;

export function DrainingFeedbackWithUndo({
	feedback,
	isCountdownPaused,
	onCountdownEnd,
	onUndo,
}: {
	feedback: RatingFeedbackAction | 'dismissal';
	isCountdownPaused: boolean;
	onCountdownEnd(): void;
	onUndo(): void;
}) {
	const remainingMillisecondsRef = useRef(COUNTDOWN_MILLISECONDS);

	useEffect(() => {
		if (isCountdownPaused) return;
		const countdownStartedAt = Date.now();
		const timer = setTimeout(onCountdownEnd, remainingMillisecondsRef.current);
		return () => {
			clearTimeout(timer);
			remainingMillisecondsRef.current -= Date.now() - countdownStartedAt;
		};
	}, [isCountdownPaused, onCountdownEnd]);

	const isDismissal = feedback === 'dismissal';
	const feedbackLabel = isDismissal ? 'Removed' : FEEDBACK_ACTION_TO_PAST_TENSE_LABEL[feedback];
	const undoLabel = isDismissal ? 'Undo removing from this list' : `Undo ${FEEDBACK_ACTION_TO_BUTTON_LABEL[feedback]}`;
	const countdownDurationStyle = { '--draining-feedback-duration': `${COUNTDOWN_MILLISECONDS}ms` } as CSSProperties;
	const pausedClassName = isCountdownPaused ? ' is-countdown-paused' : '';

	return (
		<div className="draining-feedback" style={countdownDurationStyle}>
			<span className={`draining-feedback-message is-${feedback}${pausedClassName}`} role="status">
				{isDismissal ? <XIcon /> : <RatingIcon action={feedback} />}
				{feedbackLabel}
			</span>
			<button type="button" className="icon-btn" onClick={onUndo} title={undoLabel} aria-label={undoLabel}>
				<UndoIcon />
			</button>
		</div>
	);
}
