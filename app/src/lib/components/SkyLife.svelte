<script lang="ts">
	import { t } from '../i18n';
	import { nameOf } from '../locations';

	let { folders, onopen }: { folders: readonly string[]; onopen: (path: string) => void } = $props();

	/** The pinned folders as a small constellation in the upper half of the sky, above the train. */
	const HEIGHTS = [7, 3, 12, 5, 13, 2, 9, 4];
	const WIDTH = 240;
	const points = $derived.by(() => {
		const shown = folders.slice(0, HEIGHTS.length);
		const step = shown.length > 1 ? (WIDTH - 20) / (shown.length - 1) : 0;
		return shown.map((path, i) => ({ path, x: 10 + i * step, y: HEIGHTS[i] + 2 }));
	});

	/** A shooting star every 10 to 20 minutes, only seen with the window in front. */
	let shooting = $state<{ left: number } | null>(null);
	$effect(() => {
		let timer: ReturnType<typeof setTimeout>;
		const next = () => {
			timer = setTimeout(
				() => {
					const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
					if (!calm && document.hasFocus() && document.visibilityState === 'visible') {
						shooting = { left: 30 + Math.random() * 50 };
						setTimeout(() => (shooting = null), 1300);
					}
					next();
				},
				(10 + Math.random() * 10) * 60_000
			);
		};
		next();
		return () => clearTimeout(timer);
	});
</script>

{#if shooting}
	<svg class="shooting" style:left="{shooting.left}%" width="14" height="4" shape-rendering="crispEdges" aria-hidden="true">
		<rect x="0" y="0" width="2" height="2" fill="#fff" />
		<rect x="2" y="0" width="2" height="1" fill="var(--text)" fill-opacity=".7" />
		<rect x="4" y="1" width="2" height="1" fill="var(--text)" fill-opacity=".45" />
		<rect x="7" y="2" width="2" height="1" fill="var(--text)" fill-opacity=".25" />
		<rect x="10" y="3" width="2" height="1" fill="var(--text)" fill-opacity=".12" />
	</svg>
{/if}

{#if points.length > 1}
	<div class="constellation" role="group" aria-label={t('Cartelle fissate')}>
		<svg width={WIDTH} height="20" aria-hidden="true">
			<polyline points={points.map((p) => `${p.x},${p.y}`).join(' ')} />
		</svg>
		{#each points as p, i (p.path)}
			<button
				class="star"
				style:left="{p.x - 8}px"
				style:top="{p.y - 8}px"
				style:animation-delay="{i * 0.7}s"
				title={nameOf(p.path)}
				aria-label={t('Apri {0}', [nameOf(p.path)])}
				onclick={() => onopen(p.path)}
			></button>
		{/each}
	</div>
{/if}

<style>
	.shooting {
		position: absolute;
		top: 2px;
		animation: shoot 1.1s cubic-bezier(0.2, 0.6, 0.4, 1) forwards;
	}
	@keyframes shoot {
		0% {
			transform: translate(0, 0);
			opacity: 0;
		}
		8% {
			opacity: 1;
		}
		100% {
			transform: translate(-260px, 16px);
			opacity: 0;
		}
	}
	.constellation {
		position: absolute;
		top: 0;
		right: 180px;
		width: 240px;
		height: 20px;
	}
	polyline {
		fill: none;
		stroke: var(--rail-metal, var(--border));
		stroke-width: 1;
	}
	.star {
		position: absolute;
		width: 16px;
		height: 16px;
		padding: 0;
		border: none;
		background: radial-gradient(circle, var(--text) 0 1.5px, transparent 2px);
		pointer-events: auto;
		cursor: default;
		animation: twinkle 4s ease-in-out infinite;
	}
	.star:hover,
	.star:focus-visible {
		background: radial-gradient(circle, var(--current) 0 2px, transparent 2.5px);
	}
	@keyframes twinkle {
		50% {
			opacity: 0.45;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.star {
			animation: none;
		}
	}
</style>
