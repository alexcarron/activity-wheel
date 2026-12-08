import { useEffect } from 'react';
import { HOTKEYS } from '../../../constants/hotkeys';
import { useHotkey } from '../../../hooks/useHotkey';
import { KeyboardHint } from '../../reusable/KeyboardHint';
import { SearchIcon } from '../../svg-icons/SearchIcon';
import { QUICK_ACTIVITY_SEARCH_PLACEHOLDER } from './quick-activity-search-placeholder';
import './QuickActivitySearchBar.css';

export function QuickActivitySearchBar({ onOpen }: { onOpen(): void }) {
	useHotkey(HOTKEYS.QUICK_ACTIVITY_SEARCH.code, onOpen);

	useEffect(() => {
		const openOnControlShortcut = (event: KeyboardEvent): void => {
			const isControlOrCommandOnly = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey;
			if (!isControlOrCommandOnly || event.code !== HOTKEYS.QUICK_ACTIVITY_SEARCH_WITH_CONTROL.code) return;
			event.preventDefault();
			onOpen();
		};
		window.addEventListener('keydown', openOnControlShortcut);
		return () => window.removeEventListener('keydown', openOnControlShortcut);
	}, [onOpen]);

	return (
		<div className="quick-activity-search-bar">
			<button type="button" className="quick-activity-search-bar-button" onClick={onOpen}>
				<SearchIcon />
				<span className="quick-activity-search-bar-text">{QUICK_ACTIVITY_SEARCH_PLACEHOLDER}</span>
				<KeyboardHint label={HOTKEYS.QUICK_ACTIVITY_SEARCH.label} />
			</button>
		</div>
	);
}
