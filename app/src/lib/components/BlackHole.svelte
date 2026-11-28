<script lang="ts">
	import { blackHoleLevel } from '../black-hole';

	let { bytes }: { bytes: number } = $props();

	/**
	 * Emptied: the disk spins into the core and the core closes with a small
	 * bounce, once. Meanwhile it keeps the size it had, or there would be
	 * nothing left to implode.
	 */
	let imploding = $state<number | null>(null);
	let before = 0;
	$effect(() => {
		const now = bytes;
		if (before > 0 && now === 0) {
			imploding = blackHoleLevel(before);
			setTimeout(() => (imploding = null), 1200);
		}
		before = now;
	});

	const level = $derived(imploding ?? blackHoleLevel(bytes));
	const rx = $derived(4 + level * 2.5);
</script>

<!-- Flat, in the theme's colours: it gives off no light (the One Light Rule). -->
<svg class="black-hole" viewBox="-15 -7 30 14" width="30" height="14" aria-hidden="true">
	{#if level > 0}
		<g class="disk-group" class:imploding={imploding !== null}>
			<ellipse rx={rx} ry={rx * 0.34} class="inner" />
			<ellipse rx={rx + 2} ry={(rx + 2) * 0.34} class="disk" />
		</g>
	{/if}
	<circle r={2.4 + level * 0.4} class="core" class:imploding={imploding !== null} />
</svg>

<style>
	.black-hole {
		flex: none;
		overflow: visible;
	}
	.inner {
		fill: none;
		stroke: var(--rail-metal, var(--border));
		stroke-width: 0.8;
	}
	.disk {
		fill: none;
		stroke: var(--plasma, var(--accent));
		stroke-opacity: 0.85;
		stroke-width: 1.4;
		stroke-dasharray: 5 2;
		animation: flow 2.4s linear infinite;
	}
	.core {
		fill: #000;
		stroke: var(--rail-metal, var(--border));
		stroke-width: 0.8;
	}
	@keyframes flow {
		to {
			stroke-dashoffset: -28;
		}
	}
	.disk-group.imploding,
	.core.imploding {
		transform-box: view-box;
		transform-origin: 50% 50%;
	}
	/* The disk winds faster and faster into the centre and is gone. */
	.disk-group.imploding {
		animation: implode 0.8s cubic-bezier(0.55, 0, 0.9, 0.35) forwards;
	}
	.disk-group.imploding .disk {
		animation-duration: 0.3s;
	}
	@keyframes implode {
		0% {
			transform: scale(1) rotate(0);
			opacity: 1;
		}
		70% {
			transform: scale(0.25) rotate(-200deg);
			opacity: 1;
		}
		100% {
			transform: scale(0) rotate(-360deg);
			opacity: 0;
		}
	}
	/* The core swallows the disk, shrinks to a point and opens again, small. */
	.core.imploding {
		animation: close 1.2s cubic-bezier(0.6, 0, 0.3, 1);
	}
	@keyframes close {
		0%,
		55% {
			transform: scale(1);
		}
		70% {
			transform: scale(0.1);
		}
		85% {
			transform: scale(1.5);
		}
		100% {
			transform: scale(1);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.disk,
		.disk-group.imploding,
		.core.imploding {
			animation: none;
		}
	}
</style>
