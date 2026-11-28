<script lang="ts">
	import { blackHoleLevel } from '../black-hole';

	let { bytes }: { bytes: number } = $props();

	const level = $derived(blackHoleLevel(bytes));
	const rx = $derived(4 + level * 2.5);

	/** Emptied: the disk falls into the core and springs back, once. */
	let collapsing = $state(false);
	let before = 0;
	$effect(() => {
		const now = bytes;
		if (before > 0 && now === 0) {
			collapsing = true;
			setTimeout(() => (collapsing = false), 900);
		}
		before = now;
	});
</script>

<!-- Flat, in the theme's colours: it gives off no light (the One Light Rule). -->
<svg class="black-hole" viewBox="-15 -7 30 14" width="30" height="14" aria-hidden="true">
	<g class:collapsing>
		{#if level > 0}
			<ellipse rx={rx} ry={rx * 0.34} class="inner" />
			<ellipse rx={rx + 2} ry={(rx + 2) * 0.34} class="disk" />
		{/if}
		<circle r={2.4 + level * 0.4} class="core" />
	</g>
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
	.collapsing {
		animation: collapse 0.9s cubic-bezier(0.6, 0, 0.3, 1);
		transform-box: fill-box;
		transform-origin: center;
	}
	@keyframes collapse {
		0% {
			transform: scale(1);
		}
		55% {
			transform: scale(0.05);
		}
		75% {
			transform: scale(1.25);
		}
		100% {
			transform: scale(1);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.disk,
		.collapsing {
			animation: none;
		}
	}
</style>
