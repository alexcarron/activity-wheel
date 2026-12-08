/**
 * Single source of truth for every keyboard shortcut in the app.
 * - code: The code of the physical key that was pressed on a keyboard
 * - label: Human-readable string shown in the hint badge
 * Add new shortcuts here first, then wire them up with `useHotkey` and show them with `<KeyboardHint>`.
 */

export const HOTKEYS = {
	ADD_ACTIVITY: {
		code: 'Enter',
		label: 'Ctrl+Enter',
	},
	SPIN_WHEEL: {
		code: 'Space',
		label: 'Space',
	},
	GO_WITH_THIS: {
		code: 'Enter',
		label: 'Enter',
	},
	LOVE_IT: {
		code: 'KeyL',
		label: 'L',
	},
	LIKE_IT: {
		code: 'KeyY',
		label: 'Y',
	},
	NEUTRAL: {
		code: 'KeyM',
		label: 'M',
	},
	DISLIKE_IT: {
		code: 'KeyN',
		label: 'N',
	},
	HATE_IT: {
		code: 'KeyH',
		label: 'H',
	},
	SWITCH_TO_PREV_WHEEL: {
		code: 'BracketLeft',
		label: '[',
	},
	SWITCH_TO_NEXT_WHEEL: {
		code: 'BracketRight',
		label: ']',
	},
	CONFIRM_MODAL: {
		code: 'Enter',
		label: 'Enter',
	},
	CONFIRM_MODAL_ALTERNATIVE: {
		code: 'Delete',
		label: 'Delete',
	},
	CANCEL_MODAL: {
		code: 'Escape',
		label: 'Esc',
	},
	QUICK_ACTIVITY_SEARCH: {
		code: 'Slash',
		label: '/',
	},
	QUICK_ACTIVITY_SEARCH_WITH_CONTROL: {
		code: 'KeyF',
		label: 'Ctrl+F',
	},
} as const;

/**
 * Digit hotkeys for toggling the top-9 most-popular tags. 
 */
export const TAG_HOTKEYS = [
	{ code: 'Digit1', label: '1' },
	{ code: 'Digit2', label: '2' },
	{ code: 'Digit3', label: '3' },
	{ code: 'Digit4', label: '4' },
	{ code: 'Digit5', label: '5' },
	{ code: 'Digit6', label: '6' },
	{ code: 'Digit7', label: '7' },
	{ code: 'Digit8', label: '8' },
	{ code: 'Digit9', label: '9' },
] as const;
