import { useCallback, useEffect, useRef, useState } from 'react';

/** Tracks whether quick activity search is open, adding a browser history entry so the back button or gesture closes it. */
export function useIsQuickActivitySearchOpen() {
	const [isOpen, setIsOpen] = useState(false);
	const isOpenRef = useRef(false);

	const open = useCallback((): void => {
		if (isOpenRef.current) return;
		isOpenRef.current = true;
		window.history.pushState(null, '');
		setIsOpen(true);
	}, []);

	const close = useCallback((): void => {
		if (!isOpenRef.current) return;
		isOpenRef.current = false;
		setIsOpen(false);
		window.history.back();
	}, []);

	useEffect(() => {
		const closeWithoutGoingBack = (): void => {
			isOpenRef.current = false;
			setIsOpen(false);
		};
		window.addEventListener('popstate', closeWithoutGoingBack);
		return () => window.removeEventListener('popstate', closeWithoutGoingBack);
	}, []);

	return { isOpen, open, close };
}
