import { stars, type Theme } from './themes';

export type SkyPhase = 'dawn' | 'day' | 'dusk' | 'night';

/** The part of the day on the Windows clock. */
export function skyPhase(hour: number): SkyPhase {
	if (hour >= 5 && hour < 8) return 'dawn';
	if (hour >= 8 && hour < 18) return 'day';
	if (hour >= 18 && hour < 21) return 'dusk';
	return 'night';
}

/** How many stars are still seen: by day the sky is lighter and they fade. */
const DIM: Record<SkyPhase, number> = { night: 1, dawn: 0.55, day: 0.22, dusk: 0.7 };

/**
 * Tints laid over the theme's ground: the header (top) and the main line
 * (bottom) are one sky split in two strips. Translucent, so they suit every
 * dark theme and let Mica through.
 */
const TINTS: Record<SkyPhase, [string, string]> = {
	night: ['none', 'none'],
	dawn: ['linear-gradient(180deg, transparent, rgba(60, 40, 80, 0.32))', 'linear-gradient(180deg, rgba(60, 40, 80, 0.32), rgba(110, 50, 70, 0.42))'],
	day: ['linear-gradient(180deg, rgba(30, 50, 120, 0.35), rgba(40, 60, 130, 0.42))', 'linear-gradient(180deg, rgba(40, 60, 130, 0.42), rgba(50, 75, 150, 0.5))'],
	dusk: ['linear-gradient(180deg, rgba(30, 15, 60, 0.3), rgba(80, 30, 80, 0.38))', 'linear-gradient(180deg, rgba(80, 30, 80, 0.38), rgba(120, 50, 50, 0.45))']
};

/**
 * The sky of this hour, in place of the theme's still one. Only the starry
 * sky of dark themes changes: the other drawings and light themes stay as
 * they are.
 */
export function livingSkyVariables(theme: Theme, phase: SkyPhase): Record<string, string> {
	if (theme.light || (theme.shapes?.sky ?? 'stars') !== 'stars') return { '--sky-tint-top': 'none', '--sky-tint-bottom': 'none' };
	const v = theme.variables;
	return {
		'--stars': stars(v['--text'] ?? '#e9e6f0', v['--current'] ?? '#7cf5ff', v['--signal'] ?? '#ffb454', DIM[phase]),
		'--sky-tint-top': TINTS[phase][0],
		'--sky-tint-bottom': TINTS[phase][1]
	};
}
