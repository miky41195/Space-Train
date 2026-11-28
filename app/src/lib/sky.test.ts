import { describe, expect, it } from 'vitest';
import { livingSkyVariables, skyPhase } from './sky';
import { themeById } from './themes';

describe('skyPhase', () => {
	it('follows the hours of the day', () => {
		expect([4, 5, 7, 8, 17, 18, 20, 21, 0].map(skyPhase)).toEqual(['night', 'dawn', 'dawn', 'day', 'day', 'dusk', 'dusk', 'night', 'night']);
	});
});

describe('livingSkyVariables', () => {
	it('dims the stars by day and tints the sky', () => {
		const night = livingSkyVariables(themeById('spazio'), 'night');
		const day = livingSkyVariables(themeById('spazio'), 'day');
		expect(night['--sky-tint-top']).toBe('none');
		expect(day['--sky-tint-top']).toMatch(/^linear-gradient/);
		expect(decodeURIComponent(day['--stars'])).toContain("fill-opacity='0.12'");
		expect(decodeURIComponent(night['--stars'])).toContain("fill-opacity='0.55'");
	});

	it('leaves light themes alone', () => {
		expect(livingSkyVariables(themeById('chiaro'), 'day')['--stars']).toBeUndefined();
	});
});
