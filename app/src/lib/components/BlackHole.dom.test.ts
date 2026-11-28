import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/svelte';
import { tick } from 'svelte';
import BlackHole from './BlackHole.svelte';

afterEach(() => {
	cleanup();
	vi.useRealTimers();
});

describe('BlackHole', () => {
	it('emptied, the disk implodes before going away', async () => {
		vi.useFakeTimers();
		const { container, rerender } = render(BlackHole, { props: { bytes: 5_000_000 } });
		expect(container.querySelector('.disk')).not.toBeNull();

		await rerender({ bytes: 0 });
		await tick();
		expect(container.querySelector('.disk-group.imploding')).not.toBeNull();
		expect(container.querySelector('.core.imploding')).not.toBeNull();

		vi.advanceTimersByTime(1300);
		await tick();
		expect(container.querySelector('.disk')).toBeNull();
		expect(container.querySelector('.imploding')).toBeNull();
	});

	it('an empty bin from the start does not implode', () => {
		const { container } = render(BlackHole, { props: { bytes: 0 } });
		expect(container.querySelector('.disk')).toBeNull();
		expect(container.querySelector('.imploding')).toBeNull();
	});
});
