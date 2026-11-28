const MB = 1024 * 1024;

/** How big the black hole of the Recycle Bin is drawn: 0 empty, 4 the largest. */
export function blackHoleLevel(bytes: number): number {
	if (bytes <= 0) return 0;
	if (bytes < 100 * MB) return 1;
	if (bytes < 1024 * MB) return 2;
	if (bytes < 10 * 1024 * MB) return 3;
	return 4;
}

/**
 * Rows going to the Recycle Bin spin and fall towards it. Only a show: the
 * operation does not wait for it, and the list reload removes the rows anyway.
 */
export function swallow(rows: Element[], hole: Element | null): void {
	// Without Web Animations (the tests' jsdom) there is just no show.
	if (!hole || typeof matchMedia !== 'function' || typeof hole.animate !== 'function') return;
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	const target = hole.getBoundingClientRect();
	for (const row of rows.slice(0, 12)) {
		const box = row.getBoundingClientRect();
		const dx = target.left + target.width / 2 - (box.left + 24);
		const dy = target.top + target.height / 2 - (box.top + box.height / 2);
		row.animate(
			[
				{ transform: 'translate(0, 0) rotate(0) scale(1)', opacity: 1 },
				{ transform: `translate(${dx * 0.4}px, ${dy * 0.4}px) rotate(-90deg) scale(0.6)`, opacity: 0.9, offset: 0.4 },
				{ transform: `translate(${dx}px, ${dy}px) rotate(-420deg) scale(0.04)`, opacity: 0 }
			],
			{ duration: 750, easing: 'cubic-bezier(.5,0,.9,.4)', fill: 'forwards' }
		);
	}
}
