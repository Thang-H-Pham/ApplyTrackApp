<script lang="ts">
	import { fly } from 'svelte/transition';
	import BoardPreview from './BoardPreview.svelte';

	// The story is a list of frames shown one after another, then repeated.
	// `scene` is which of the three steps is on screen, `beat` is how far that step has got.
	const frames = [
		{ scene: 0, beat: 0, ms: 1300 }, // plain job posting
		{ scene: 0, beat: 1, ms: 2400 }, // key details get highlighted
		{ scene: 1, beat: 0, ms: 3200 }, // the form fills in
		{ scene: 2, beat: 0, ms: 1200 }, // card in Applied
		{ scene: 2, beat: 1, ms: 1500 }, // card in Interview
		{ scene: 2, beat: 2, ms: 3400 } // card in Offer
	];
	const steps = ['Paste a job posting', 'Review the details', 'Track it to an offer'];

	// Pieces of the sample posting; `key` marks the details the app picks out
	const posting = [
		{ text: 'We are hiring a ' },
		{ text: 'Frontend intern', key: true },
		{ text: ' to join our web team in ' },
		{ text: 'Boston, MA', key: true },
		{ text: '. You will work with ' },
		{ text: 'TypeScript and CSS', key: true },
		{ text: ' alongside senior engineers. Pay is ' },
		{ text: '$28 per hour', key: true },
		{ text: '. Apply by ' },
		{ text: 'March 14', key: true },
		{ text: '.' }
	];
	const fields = [
		{ label: 'Role', value: 'Frontend intern' },
		{ label: 'Location', value: 'Boston, MA' },
		{ label: 'Skills', value: 'TypeScript, CSS' },
		{ label: 'Pay', value: '$28 per hour' },
		{ label: 'Deadline', value: 'March 14' }
	];

	let index = $state(0);
	let playing = $state(true);
	const frame = $derived(frames[index]);

	// People who ask their system for less motion get a still picture; they can still press Play
	$effect(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			playing = false;
			index = frames.length - 1;
		}
	});

	// Re-runs whenever `index` or `playing` changes, so each frame schedules the next one
	$effect(() => {
		if (!playing) return;
		const timer = setTimeout(() => (index = (index + 1) % frames.length), frame.ms);
		return () => clearTimeout(timer);
	});

	function showStep(scene: number) {
		// Playing: start the step from its first frame. Paused: jump to its finished frame.
		index = playing
			? frames.findIndex((f) => f.scene === scene)
			: frames.findLastIndex((f) => f.scene === scene);
	}

	const enter = $derived({ y: 24, duration: playing ? 450 : 0, delay: playing ? 150 : 0 });
	const leave = $derived({ y: -24, duration: playing ? 200 : 0 });
</script>

<div class:playing>
	<!-- All scenes share one grid cell, so the height never jumps. aria-hidden: the steps below say it in words -->
	<div class="grid h-72" aria-hidden="true">
		{#if frame.scene === 0}
			<div class="scene" in:fly={enter} out:fly={leave}>
				<div class="rounded-xl bg-white p-6 text-ink shadow-xl shadow-black/20">
					<p class="text-sm text-muted">Job posting</p>
					<p class="mt-3 text-lg leading-loose">
						{#each posting as part, i (i)}<span
								class:key={part.key}
								class:found={part.key && frame.beat === 1}
								style:--i={i}
							>
								{part.text}
							</span>{/each}
					</p>
				</div>
			</div>
		{:else if frame.scene === 1}
			<div class="scene" in:fly={enter} out:fly={leave}>
				<dl class="rounded-xl bg-white px-6 py-3 text-ink shadow-xl shadow-black/20">
					{#each fields as field, i (field.label)}
						<div class="flex items-center border-b border-line/60 py-2.5 last:border-0">
							<dt class="w-28 text-sm text-muted">{field.label}</dt>
							<dd class="fill font-medium" style:--i={i}>{field.value}</dd>
						</div>
					{/each}
				</dl>
			</div>
		{:else}
			<div class="scene" in:fly={enter} out:fly={leave}>
				<BoardPreview step={frame.beat} animate={playing} />
			</div>
		{/if}
	</div>

	<div class="mt-10 flex items-end gap-4">
		<ol class="grid flex-1 grid-cols-3 gap-3">
			{#each steps as step, i (step)}
				<li>
					<button
						type="button"
						aria-current={frame.scene === i ? 'step' : undefined}
						onclick={() => showStep(i)}
						class="h-full w-full border-t-2 pt-3 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-offer {frame.scene ===
						i
							? 'border-offer text-white'
							: 'border-white/25 text-white/70 hover:text-white'}"
					>
						{step}
					</button>
				</li>
			{/each}
		</ol>
		<!-- Anything that moves for more than 5 seconds needs a way to stop it (WCAG 2.2.2) -->
		<button
			type="button"
			aria-label={playing ? 'Pause animation' : 'Play animation'}
			onclick={() => (playing = !playing)}
			class="grid size-10 shrink-0 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-offer"
		>
			<svg viewBox="0 0 16 16" class="size-4 fill-current" aria-hidden="true">
				{#if playing}
					<path d="M4 3h3v10H4zM9 3h3v10H9z" />
				{:else}
					<path d="M5 3l8 5-8 5z" />
				{/if}
			</svg>
		</button>
	</div>
</div>

<style>
	.scene {
		grid-area: 1 / 1;
		align-self: center;
	}

	/* Highlighter: a gold background that grows from left to right */
	.key {
		padding: 0.1em 0.15em;
		border-radius: 0.2em;
		background: linear-gradient(var(--color-offer), var(--color-offer)) no-repeat left / 0% 100%;
		-webkit-box-decoration-break: clone;
		box-decoration-break: clone;
	}
	.key.found {
		background-size: 100% 100%;
	}
	/* --i is the item's position, so each one starts slightly after the one before */
	.playing .key.found {
		transition: background-size 350ms ease-out calc(var(--i) * 130ms);
	}

	.playing .fill {
		animation: fill 400ms cubic-bezier(0.22, 1, 0.36, 1) calc(400ms + var(--i) * 280ms) backwards;
	}
	@keyframes fill {
		from {
			opacity: 0;
			transform: translateX(-10px);
		}
	}
</style>
