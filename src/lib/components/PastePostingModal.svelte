<script lang="ts">
	import { onDestroy } from 'svelte';
	import type { ExtractedJob } from '#lib/server/extractedJob.ts'; // only the type, no server code
	import Modal from './Modal.svelte';

	type Props = {
		onextracted: (job: ExtractedJob) => void;
		onmanual: () => void; // the user would rather fill in the form alone
		onclose: () => void;
	};
	let { onextracted, onmanual, onclose }: Props = $props();

	const maxLength = 15000; // same limit as src/routes/api/extract/+server.ts

	let posting = $state('');
	let loading = $state(false);
	let message = $state<string | null>(null);
	const tooLong = $derived(posting.length > maxLength);

	// Closing the window stops waiting, so a late answer can't open the form by surprise
	const stop = new AbortController();
	onDestroy(() => stop.abort());

	async function extract(event: SubmitEvent) {
		event.preventDefault();
		if (loading || tooLong) return;
		if (!posting.trim()) {
			message = 'Paste a job posting first';
			return;
		}
		loading = true;
		message = null;

		try {
			const response = await fetch('/api/extract', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ posting }),
				signal: stop.signal
			});
			if (response.ok) {
				const job = (await response.json()) as ExtractedJob;
				if (!stop.signal.aborted) onextracted(job);
				return;
			}
			const error = (await response.json()) as { message?: string };
			message = error.message ?? 'Something went wrong. Please try again.';
		} catch {
			message = 'Could not reach ApplyTrack. Check your connection and try again.';
		} finally {
			loading = false;
		}
	}
</script>

<Modal title="Paste a job posting" {onclose}>
	<form onsubmit={extract} class="mt-3">
		<label>
			<span class="block text-sm text-muted">
				Copy the whole posting and paste it here. AI fills in the form, and you check it before
				saving.
			</span>
			<!-- readonly (not disabled) while loading, so the keyboard focus stays here -->
			<textarea
				bind:value={posting}
				oninput={() => (message = null)}
				readonly={loading}
				rows="10"
				aria-label="Job posting"
				aria-invalid={tooLong}
				class={[
					'mt-4 block w-full resize-y rounded-lg border-line bg-white px-3.5 py-2.5 text-ink transition-shadow focus:border-brand focus:ring-3 focus:ring-brand/20',
					loading && 'opacity-60'
				]}></textarea>
		</label>

		{#if tooLong}
			<p role="alert" class="mt-4 rounded-lg bg-red-50 px-3.5 py-3 text-sm text-red-800">
				This posting is too long ({posting.length.toLocaleString('en-US')} of {maxLength.toLocaleString(
					'en-US'
				)} characters). Paste only the job description.
			</p>
		{:else if message}
			<div role="alert" class="mt-4 rounded-lg bg-red-50 px-3.5 py-3 text-sm text-red-800">
				<p>{message}</p>
				<button type="button" onclick={onmanual} class="mt-1.5 font-semibold underline">
					Fill in the form myself
				</button>
			</div>
		{/if}

		<div class="mt-6 flex items-center justify-end gap-3">
			<p role="status" class="mr-auto text-sm text-muted">
				{loading ? 'This takes a few seconds' : ''}
			</p>
			<button type="button" onclick={onclose} class="btn-quiet">Cancel</button>
			<button type="submit" disabled={loading || tooLong} class="btn-main">
				{#if loading}
					<span class="spinner" aria-hidden="true"></span>Reading…
				{:else}
					Fill in the form
				{/if}
			</button>
		</div>
	</form>
</Modal>

<style>
	.spinner {
		display: inline-block;
		width: 0.9em;
		height: 0.9em;
		margin-right: 0.5em;
		vertical-align: -0.1em;
		border: 2px solid currentcolor;
		border-right-color: transparent;
		border-radius: 50%;
		animation: spin 800ms linear infinite;
	}
	@keyframes spin {
		to {
			transform: rotate(1turn);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.spinner {
			animation: none;
		}
	}
</style>
