<script lang="ts">
	import { t } from '../i18n';
	import type { Entry } from '../ipc';
	import { withoutExtension, extension } from '../locations';

	let {
		entry,
		hideExtension = false,
		onrename = undefined,
		oncancelrename = undefined
	}: {
		entry: Entry;
		hideExtension?: boolean;
		onrename?: (e: Entry, newName: string) => void;
		oncancelrename?: () => void;
	} = $props();

	let hidden = $derived(hideExtension && entry.kind !== 'dir' && extension(entry.name) !== '');
	let shownName = $derived(hidden ? withoutExtension(entry.name) : entry.name);

	let field = $state<HTMLInputElement | null>(null);

	/**
	 * Confirmation can arrive twice for the same field: pressing Enter
	 * unmounts the field, and the unmount in turn fires `blur`.
	 * Without this guard the second call repeats the rename and fails
	 * against the file the first one just created.
	 */
	let submitted = false;

	$effect(() => {
		if (!field) return;
		submitted = false;
		field.focus();
		// Selects the name but not the extension: renaming usually
		// means changing the name, not the file type.
		const dot = shownName.lastIndexOf('.');
		const end = entry.kind === 'dir' || dot <= 0 || hidden ? shownName.length : dot;
		field.setSelectionRange(0, end);
	});

	function confirmRename() {
		if (submitted) return;
		submitted = true;

		const typed = field?.value ?? '';
		// With the extension hidden only the name is edited: the extension
		// goes back on the end by itself, and the file type never changes by mistake.
		const value = hidden && typed.trim() !== '' ? `${typed}.${extension(entry.name)}` : typed;
		if (value === entry.name || typed.trim() === '') oncancelrename?.();
		else onrename?.(entry, value);
	}

	function cancelRename() {
		if (submitted) return;
		submitted = true;
		oncancelrename?.();
	}
</script>

<input
	class="rename-field"
	bind:this={field}
	type="text"
	value={shownName}
	spellcheck="false"
	autocomplete="off"
	aria-label={t('Nuovo nome')}
	onclick={(e) => e.stopPropagation()}
	ondblclick={(e) => e.stopPropagation()}
	onblur={confirmRename}
	onkeydown={(e) => {
		e.stopPropagation();
		if (e.key === 'Enter') confirmRename();
		else if (e.key === 'Escape') cancelRename();
	}}
/>

<style>
	.rename-field {
		width: 100%;
		min-width: 0;
		height: 24px;
		padding: 0 6px;
		border: 1px solid var(--accent);
		border-radius: 6px;
		background: var(--bg);
		color: var(--text);
		font: inherit;
		outline: none;
	}
</style>
