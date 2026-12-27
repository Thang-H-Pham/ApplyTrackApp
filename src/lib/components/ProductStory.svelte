<script lang="ts">
	import { fly } from 'svelte/transition';
	import BoardPreview from './BoardPreview.svelte';

	// The story is a list of frames shown one after another, then repeated.
	// `scene` is which of the three steps is on screen, `beat` is how far that step has got.
	const frames = [
		{ scene: 0, beat: 0, ms: 900 }, // plain job posting
		{ scene: 0, beat: 1, ms: 3000 }, // it gets scanned and key details are marked
		{ scene: 1, beat: 0, ms: 3000 }, // the form fills in
		{ scene: 1, beat: 1, ms: 1100 }, // Save is pressed
		{ scene: 2, beat: 0, ms: 1400 }, // card in Applied
		{ scene: 2, beat: 1, ms: 2100 }, // card in Interview
		{ scene: 2, beat: 2, ms: 3600 } // card in Offer
	];
	const steps = ['Paste a job posting', 'Review the details', 'Track it to an offer'];
	const titles = ['New application', 'Review details', 'Applications'];

	// Pieces of the sample posting; `key` marks the details the app picks out
	const posting = [
		{ text: 'Fernway', key: true },
		{ text: ' is hiring a ' },
		{ text: 'Frontend intern', key: true },
		{ text: ' to join our web team in ' },
		{ text: 'Boston, MA', key: true },
		{ text: '. You will build and test features with ' },
		{ text: 'TypeScript and CSS', key: true },
		{ text: ' alongside senior engineers. Pay is ' },
		{ text: '$28 per hour', key: true },
		{ text: '. Apply by ' },
		{ text: 'March 14', key: true },
		{ text: '. We are a team of twelve, and interns ship their first change in week one.' }
	];
	const fields = [
		{ label: 'Company', value: 'Fernway' },
		{ label: 'Role', value: 'Frontend intern' },
		{ label: 'Location', value: 'Boston, MA' },
		{ label: 'Skills', value: 'TypeScript, CSS' },
		{ label: 'Pay', value: '$28 per hour' },
		{ label: 'Deadline', value: 'March 14' }
	];

	let index = $state(0);
	let playing = $state(true);
	let reduced = $state(false);
	const frame = $derived(frames[index]);
	// Things only slide and move when this is true. Otherwise they fade.
	const motion = $derived(playing && !reduced);

	const status = $derived(
		[
			frame.beat === 0 ? 'Posting pasted' : '6 details found',
			frame.beat === 0 ? 'Filled in by AI' : 'Saved',
			'4 active'
		][frame.scene]
	);

	// How long each step lasts in total, for the progress line above its name
	const sceneMs = steps.map((_, scene) =>
		frames.filter((f) => f.scene === scene).reduce((sum, f) => sum + f.ms, 0)
	);

	// People who ask their system for less motion get the same story with fades instead of movement
	$effect(() => {
		const query = window.matchMedia('(prefers-reduced-motion: reduce)');
		const update = () => (reduced = query.matches);
		update();
		query.addEventListener('change', update);
		return () => query.removeEventListener('change', update);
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

	// fly also fades, so with x: 0 it is a plain fade
	const enter = $derived({
		x: motion ? 32 : 0,
		duration: playing ? 450 : 0,
		delay: playing ? 120 : 0
	});
	const leave = $derived({ x: motion ? -32 : 0, duration: playing ? 200 : 0 });
</script>

<div class:playing class:motion>
	<!-- A small copy of the app. aria-hidden: the steps below say the same thing in words -->
	<div
		class="overflow-hidden rounded-xl bg-white text-ink shadow-2xl ring-1 shadow-black/30 ring-black/5"
		aria-hidden="true"
	>
		<div class="flex h-12 items-center justify-between border-b border-line px-4">
			<p class="text-sm font-semibold">{titles[frame.scene]}</p>
			{#key status}
				<p class="status text-xs text-muted">{status}</p>
			{/key}
		</div>

		<!-- All scenes share one grid cell with a fixed height, so the page never jumps -->
		<div class="grid h-92 overflow-hidden p-4">
			{#if frame.scene === 0}
				<div class="scene relative" in:fly={enter} out:fly={leave}>
					<p class="text-sm leading-8 sm:text-base sm:leading-9">
						{#each posting as part, i (i)}<span
								class:key={part.key}
								class:found={part.key && frame.beat === 1}
								style:--i={i}
							>
								{part.text}
							</span>{/each}
					</p>
					{#if frame.beat === 1}<div class="scan"></div>{/if}
				</div>
			{:else if frame.scene === 1}
				<div class="scene flex flex-col" in:fly={enter} out:fly={leave}>
					<dl>
						{#each fields as field, i (field.label)}
							<div class="flex h-11 items-center border-b border-line/70 text-sm" style:--i={i}>
								<dt class="w-24 shrink-0 text-muted">{field.label}</dt>
								<dd class="relative flex-1 font-medium">
									<span class="bone"></span>
									<span class="value">{field.value}</span>
								</dd>
							</div>
						{/each}
					</dl>
					<p
						class="save mt-auto self-end rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white"
						class:pressed={frame.beat === 1}
					>
						{frame.beat === 1 ? 'Saved' : 'Save application'}
					</p>
				</div>
			{:else}
				<div class="scene" in:fly={enter} out:fly={leave}>
					<BoardPreview step={frame.beat} {motion} />
				</div>
			{/if}
		</div>
	</div>

	<div class="mt-8 flex items-end gap-4">
		<ol class="grid flex-1 grid-cols-3 gap-3">
			{#each steps as step, i (step)}
				<li>
					<button
						type="button"
						aria-current={frame.scene === i ? 'step' : undefined}
						onclick={() => showStep(i)}
						class="relative flex h-full w-full items-start border-t-2 border-white/25 pt-3 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-offer {frame.scene ===
						i
							? 'text-white'
							: 'text-white/70 hover:text-white'}"
					>
						{#if frame.scene === i}
							<span class="progress" style:--ms="{sceneMs[i]}ms"></span>
						{/if}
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
		min-width: 0;
	}
	.playing .status {
		animation: appear 300ms ease-out;
	}

	/* Details the app picks out. --i is the item's position, so each one starts after the one before */
	.key {
		padding: 0.15em 0.2em;
		border-radius: 0.25em;
		-webkit-box-decoration-break: clone;
		box-decoration-break: clone;
	}
	.key.found {
		background: color-mix(in srgb, var(--color-brand) 13%, white);
		color: var(--color-brand-dark);
		box-shadow: inset 0 -2px var(--color-brand);
	}
	.playing .key.found {
		transition: all 300ms ease-out calc(var(--i) * 150ms);
	}

	/* A soft band of light that passes down over the posting once */
	.scan {
		position: absolute;
		inset: 0 -1rem auto;
		height: 4rem;
		border-bottom: 2px solid var(--color-brand);
		background: linear-gradient(
			transparent,
			color-mix(in srgb, var(--color-brand) 12%, transparent)
		);
		opacity: 0;
	}
	.motion .scan {
		animation: scan 2000ms cubic-bezier(0.45, 0, 0.55, 1);
	}

	/* Grey loading bar that is replaced by the real value */
	.bone {
		position: absolute;
		inset: 0.25rem auto 0.25rem 0;
		width: 9rem;
		border-radius: 0.25rem;
		background: var(--color-line);
		opacity: 0;
	}
	.playing .bone {
		animation: bone 300ms ease-out calc(500ms + var(--i) * 260ms) backwards;
	}
	.playing .value {
		animation: appear 300ms ease-out calc(650ms + var(--i) * 260ms) backwards;
	}

	.save.pressed {
		background: var(--color-brand-dark);
	}
	.motion .save.pressed {
		animation: press 300ms ease-out;
	}

	/* Fills up while its step is on screen */
	.progress {
		position: absolute;
		inset: -2px 0 auto;
		height: 2px;
		background: var(--color-offer);
		transform-origin: left;
	}
	.motion .progress {
		animation: grow var(--ms) linear;
	}

	@keyframes appear {
		from {
			opacity: 0;
		}
	}
	@keyframes scan {
		from {
			transform: translateY(-4rem);
			opacity: 1;
		}
		85% {
			opacity: 1;
		}
		to {
			transform: translateY(15rem);
			opacity: 0;
		}
	}
	@keyframes bone {
		from {
			opacity: 0.6;
		}
	}
	@keyframes press {
		40% {
			transform: scale(0.95);
		}
	}
	@keyframes grow {
		from {
			transform: scaleX(0);
		}
	}
</style>
