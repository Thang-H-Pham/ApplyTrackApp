<script lang="ts">
	// Mini Kanban board. The parent decides which column the white card is in:
	// step 0 = Applied, 1 = Interview, 2 = Offer.
	type Props = { step: number; animate: boolean };
	let { step, animate }: Props = $props();

	const columns = [
		{ name: 'Applied', others: ['Data intern', 'QA co-op'] },
		{ name: 'Interview', others: ['Backend intern'] },
		{ name: 'Offer', others: [] }
	];
	const hasOffer = $derived(step === columns.length - 1);
</script>

<div class="board" style:--step={step}>
	{#each columns as column, i (column.name)}
		<div>
			<p class="flex items-center justify-between text-sm font-medium text-white/80">
				{column.name}
				<span class="tabular-nums">{column.others.length + (i === step ? 1 : 0)}</span>
			</p>
			<!-- Empty slot that the moving card lands on -->
			<div class="mt-3 h-24 rounded-lg border border-dashed border-white/25"></div>
			{#each column.others as role (role)}
				<div class="mt-3 rounded-lg bg-white/10 p-3 text-sm text-white/90">{role}</div>
			{/each}
		</div>
	{/each}

	<div class="moving-card" class:animate class:offer={hasOffer}>
		<p class="text-sm leading-tight font-semibold">Frontend intern</p>
		<p class="mt-auto text-xs">{hasOffer ? 'Offer received' : columns[step].name}</p>
	</div>
</div>

<style>
	.board {
		--gap: 0.75rem;
		position: relative;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--gap);
	}

	.moving-card {
		position: absolute;
		top: 2rem; /* column title (1.25rem) + its margin (0.75rem) */
		left: 0;
		display: flex;
		flex-direction: column;
		width: calc((100% - 2 * var(--gap)) / 3); /* exactly one column wide */
		height: 6rem;
		padding: 0.75rem;
		border-radius: 0.5rem;
		background: white;
		color: var(--color-ink);
		box-shadow: 0 10px 24px rgb(4 30 24 / 0.35);
		/* 100% here is the card's own width, so each step is one column + one gap */
		transform: translateX(calc(var(--step) * (100% + var(--gap))));
	}

	.moving-card.offer {
		background: var(--color-offer);
	}

	.moving-card.animate {
		transition:
			transform 700ms cubic-bezier(0.22, 1, 0.36, 1),
			background-color 300ms ease 450ms;
	}
</style>
