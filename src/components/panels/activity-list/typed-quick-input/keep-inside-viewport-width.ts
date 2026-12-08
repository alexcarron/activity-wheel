const VIEWPORT_EDGE_MARGIN_PX = 8;

export function keepInsideViewportWidth(element: HTMLElement | null, preferredLeft: number): void {
	if (!element) return;
	const maximumLeft = document.documentElement.clientWidth - element.offsetWidth - VIEWPORT_EDGE_MARGIN_PX;
	const left = Math.max(VIEWPORT_EDGE_MARGIN_PX, Math.min(preferredLeft, maximumLeft));
	element.style.left = `${left}px`;
}
