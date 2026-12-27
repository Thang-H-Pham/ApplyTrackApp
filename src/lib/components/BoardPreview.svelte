<script lang="ts">
	// Small copy of the Kanban board. The parent decides which column the active card is in:
	// step 0 = Applied, 1 = Interview, 2 = Offer. `motion` = drag it there, otherwise just fade it in.
	type Props = { step: number; motion: boolean };
	let { step, motion }: Props = $props();

	const columns = [
		{
			name: 'Applied',
			date: 'Feb 20',
			note: 'Applied Feb 20', // shown on the active card while it is in this column
			others: [
				{ role: 'Data intern', company: 'Tidemark', note: 'Applied Feb 24' },
				{ role: 'QA co-op', company: 'Alderway', note: 'Applied Mar 1' }
			]
		},
		{
			name: 'Interview',
			date: 'Mar 4',
			note: 'Call on Mar 9',
			others: [{ role: 'Backend intern', company: 'Corvane', note: 'Call on Mar 20' }]
		},
		{ name: 'Offer', date: 'Mar 18', note: 'Reply by Mar 25', others: [] }
	];
	const card = 'rounded-md border border-line bg-white px-1.5 py-2 sm:px-2.5';
</script>

<div class="flex h-full flex-col" class:motion>
	<div class="board" style:--step={step}>
		{#each columns as column, i (column.name)}
			<div class="overflow-hidden rounded-lg bg-brand/6 p-1.5 sm:p-2">
				<p class="flex h-6.5 items-center justify-between px-1 text-xs font-semibold sm:h-6">
					{column.name}
					<span class="text-muted tabular-nums">{column.others.length + (i === step ? 1 : 0)}</span>
				</p>
				<!-- The other cards make room when the active card arrives and close the gap when it leaves -->
				<div class="others" class:pushed={i === step}>
					{#each column.others as other (other.role)}
						<div class="card {card}">
							<p class="text-xs leading-4 font-semibold sm:text-sm">{other.role}</p>
							<p class="truncate text-xs text-muted">{other.company}</p>
							<p class="hidden text-xs text-muted sm:block">{other.note}</p>
						</div>
					{/each}
				</div>
			</div>
		{/each}

		<div class="slider px-1.5 sm:px-2">
			<!-- key: rebuilds the card on every step, which restarts its pick-up animation -->
			{#key step}
				<div class="card active {card}" class:offer={step === columns.length - 1}>
					<p class="text-xs leading-4 font-semibold sm:text-sm">Frontend intern</p>
					<p class="truncate text-xs text-muted">Fernway</p>
					<p class="hidden text-xs text-muted sm:block">{columns[step].note}</p>
					<svg class="cursor" viewBox="0 0 20 20" aria-hidden="true">
						<path d="M4 2l12 9-5.5.8L7.6 17z" fill="#14261f" stroke="white" stroke-width="1.5" />
					</svg>
				</div>
			{/key}
		</div>
	</div>

	<!-- Status history of the active card -->
	<div class="mt-auto border-t border-line pt-3">
		<p class="text-xs text-muted">Frontend intern history</p>
		<ol class="mt-2 grid grid-cols-3 gap-2">
			{#each columns as column, i (column.name)}
				<li class="history border-t-2 pt-1.5 text-xs" class:reached={i <= step}>
					<span class="font-semibold">{column.name}</span>
					<span class="block text-muted sm:inline">{column.date}</span>
				</li>
			{/each}
		</ol>
	</div>
</div>

<style>
	.board {
		--gap: 0.5rem;
		--card: 4.25rem; /* every card is this tall, so the others know how far to move */
		position: relative;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--gap);
		height: 15.75rem;
	}
	.card {
		height: var(--card);
		margin-bottom: 0.5rem;
	}
	.others.pushed {
		transform: translateY(calc(var(--card) + 0.5rem));
	}

	/* As wide as one column; 100% in translateX is its own width, so a step is one column + one gap */
	.slider {
		position: absolute;
		top: 2rem; /* column padding + title */
		left: 0;
		width: calc((100% - 2 * var(--gap)) / 3);
		transform: translateX(calc(var(--step) * (100% + var(--gap))));
	}
	.active {
		position: relative;
		border-color: var(--color-brand);
		box-shadow: 0 2px 6px rgb(10 69 57 / 0.15);
		animation: appear 400ms ease-out;
	}
	.active.offer {
		border-color: var(--color-offer);
		background: color-mix(in srgb, var(--color-offer) 16%, white);
	}
	.cursor {
		position: absolute;
		right: 0.25rem;
		bottom: -0.6rem;
		width: 1.25rem;
		opacity: 0;
	}

	.history {
		border-color: var(--color-line);
		opacity: 0.45;
		transition:
			opacity 400ms ease,
			border-color 400ms ease;
	}
	.history.reached {
		border-color: var(--color-brand);
		opacity: 1;
	}
	.history.reached:last-child {
		border-color: var(--color-offer);
	}

	/* Full motion: lift the card, carry it across, set it down */
	.motion .others {
		transition: transform 450ms cubic-bezier(0.22, 1, 0.36, 1) 350ms;
	}
	.motion .slider {
		transition: transform 750ms cubic-bezier(0.65, 0, 0.35, 1) 200ms;
	}
	.motion .active {
		animation: carry 1150ms ease-in-out;
	}
	.motion .cursor {
		animation: hold 1150ms ease-in-out;
	}
	.motion .history {
		transition-delay: 800ms;
	}

	@keyframes appear {
		from {
			opacity: 0;
		}
	}
	@keyframes carry {
		20%,
		75% {
			transform: translateY(-5px) rotate(2deg);
			box-shadow: 0 14px 28px rgb(10 69 57 / 0.28);
		}
	}
	@keyframes hold {
		15%,
		85% {
			opacity: 1;
		}
	}
</style>
