<script lang="ts">
	import { untrack } from 'svelte';
	import type { Application } from '#lib/applications.ts';
	import { sendRequest } from '#lib/sendRequest.ts';

	// With an `application` the form edits it (PATCH). Without one it adds a new one (POST).
	type Props = {
		application?: Application;
		onsaved: (name: string) => void;
		oncancel: () => void;
	};
	let { application, onsaved, oncancel }: Props = $props();

	// Own copy of the values, so typing doesn't change the list behind the window.
	// untrack = only read the starting values, don't follow later changes.
	let values = $state(
		untrack(() => ({
			company: application?.company ?? '',
			role: application?.role ?? '',
			url: application?.url ?? '',
			location: application?.location ?? '',
			pay: application?.pay ?? '',
			deadline: application?.deadline ?? '',
			skills: application?.skills.join(', ') ?? ''
		}))
	);
	let saving = $state(false);
	let message = $state<string | null>(null);

	async function save(event: SubmitEvent) {
		event.preventDefault(); // stay on the page instead of loading a new one
		if (saving) return;
		saving = true;
		message = null;

		// The table stores skills as a list, the form shows them as "TypeScript, CSS"
		const body = { ...values, skills: values.skills.split(',') };
		message = application
			? await sendRequest('PATCH', `/api/applications/${application.id}`, body)
			: await sendRequest('POST', '/api/applications', body);

		saving = false;
		if (message === null) onsaved(`${values.role.trim()} at ${values.company.trim()}`);
	}

	const labelClass = 'mb-1.5 block text-sm font-medium';
	const inputClass =
		'block w-full rounded-lg border-line bg-white px-3.5 py-2.5 text-ink transition-shadow focus:border-brand focus:ring-3 focus:ring-brand/20';
</script>

<!-- Limits match the checks in src/lib/server/applicationInput.ts -->
<form onsubmit={save} class="mt-6">
	<div class="grid gap-5 sm:grid-cols-2">
		<label>
			<span class={labelClass}>Company</span>
			<input bind:value={values.company} required maxlength="200" class={inputClass} />
		</label>
		<label>
			<span class={labelClass}>Role</span>
			<input bind:value={values.role} required maxlength="200" class={inputClass} />
		</label>
		<label class="sm:col-span-2">
			<span class={labelClass}>Link to the posting <span class="text-muted">(optional)</span></span>
			<input
				type="url"
				bind:value={values.url}
				maxlength="2000"
				placeholder="https://"
				class={inputClass}
			/>
		</label>
		<label>
			<span class={labelClass}>Location <span class="text-muted">(optional)</span></span>
			<input bind:value={values.location} maxlength="200" class={inputClass} />
		</label>
		<label>
			<span class={labelClass}>Pay <span class="text-muted">(optional)</span></span>
			<input bind:value={values.pay} maxlength="200" class={inputClass} />
		</label>
		<label>
			<span class={labelClass}>Deadline <span class="text-muted">(optional)</span></span>
			<input type="date" bind:value={values.deadline} class={inputClass} />
		</label>
		<label>
			<span class={labelClass}>Skills <span class="text-muted">(separate with commas)</span></span>
			<input bind:value={values.skills} class={inputClass} />
		</label>
	</div>

	{#if message}
		<p role="alert" class="mt-5 rounded-lg bg-red-50 px-3.5 py-3 text-sm text-red-800">{message}</p>
	{/if}

	<div class="mt-7 flex justify-end gap-3">
		<button type="button" onclick={oncancel} class="btn-quiet">Cancel</button>
		<button type="submit" disabled={saving} class="btn-main">
			{#if saving}
				Saving…
			{:else}
				{application ? 'Save changes' : 'Add application'}
			{/if}
		</button>
	</div>
</form>
