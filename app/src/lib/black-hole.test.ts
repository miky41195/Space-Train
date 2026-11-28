import { describe, expect, it } from 'vitest';
import { blackHoleLevel } from './black-hole';

describe('blackHoleLevel', () => {
	it('grows with the weight of the Recycle Bin', () => {
		const MB = 1024 * 1024;
		expect(blackHoleLevel(0)).toBe(0);
		expect(blackHoleLevel(1)).toBe(1);
		expect(blackHoleLevel(500 * MB)).toBe(2);
		expect(blackHoleLevel(2048 * MB)).toBe(3);
		expect(blackHoleLevel(50 * 1024 * MB)).toBe(4);
	});
});
