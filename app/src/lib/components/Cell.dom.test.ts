import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/svelte';
import Cell from './Cell.svelte';
import type { Entry } from '../ipc';

afterEach(cleanup);

const entry: Entry = { name: 'old.txt', path: 'C:\\old.txt', kind: 'file', size: 1, modified: 0, hidden: false };

describe('Cell while renaming', () => {
	it('shows the rename field in the icon views too', () => {
		const onrename = vi.fn();
		render(Cell, {
			props: { entry, renaming: true, onactivate: vi.fn(), onselect: vi.fn(), onrename }
		});

		const field = screen.getByLabelText('Nuovo nome') as HTMLInputElement;
		expect(field.value).toBe('old.txt');

		field.value = 'new.txt';
		field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
		expect(onrename).toHaveBeenCalledWith(entry, 'new.txt');
	});

	it('shows no field when not renaming', () => {
		render(Cell, { props: { entry, onactivate: vi.fn(), onselect: vi.fn() } });
		expect(screen.queryByLabelText('Nuovo nome')).toBeNull();
	});
});
