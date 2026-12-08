import { VIEWPORT_BREAKPOINT_MAX_WIDTHS } from '../../../constants/viewport-breakpoints';

export function scrollSearchToTopOnPhone(searchInput: HTMLInputElement): void {
	if (window.innerWidth > VIEWPORT_BREAKPOINT_MAX_WIDTHS.phone) return;
	const search = searchInput.parentElement!;
	const pinnedWheelHeight = document.querySelector('.wheel-header.is-pinned')?.getBoundingClientRect().height ?? 0;
	const spaceAboveSearch = pinnedWheelHeight + Number.parseFloat(getComputedStyle(search).scrollMarginTop || '0');
	window.scrollBy?.({
		top: search.getBoundingClientRect().top - spaceAboveSearch,
		behavior: 'smooth',
	});
}
