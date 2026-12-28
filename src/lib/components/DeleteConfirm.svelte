<script lang="ts">
	import type { Application } from '#lib/applications.ts';
	import { sendRequest } from '#lib/sendRequest.ts';

	type Props = {
		application: Application;
		ondeleted: (name: string) => void;
		oncancel: () => void;
	};
	let { application, ondeleted, oncancel }: Props = $props();

	const name = $derived(`${application.role} at ${application.company}`);
	let deleting = $state(false);
	let message = $state<string | null>(null);

	async function remove() {
		deleting = true;
		message = await sendRequest('DELETE', `/api/applications/${application.id}`);
		deleting = false;
		if (message === null) ondeleted(name);
	}
</script>

<p class="mt-3 text-muted">
	<span class="font-semibold wrap-anywhere text-ink">{name}</span> will be deleted, along with its notes
	and history. You can't undo this.
</p>

{#if message}
	<p role="alert" class="mt-5 rounded-lg bg-red-50 px-3.5 py-3 text-sm text-red-800">{message}</p>
{/if}

<!-- Cancel comes first, so it gets the focus and pressing Enter by accident deletes nothing -->
<div class="mt-7 flex justify-end gap-3">
	<button type="button" onclick={oncancel} class="btn-quiet">Cancel</button>
	<button
		type="button"
		onclick={remove}
		disabled={deleting}
		class="rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-70"
	>
		{deleting ? 'Deleting…' : 'Delete application'}
	</button>
</div>
