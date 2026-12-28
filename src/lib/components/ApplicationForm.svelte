<script lang="ts">
	import { untrack } from 'svelte';
	import { isRealDate, type Application } from '#lib/applications.ts';
	import type { ExtractedJob } from '#lib/server/extractedJob.ts'; // only the type, no server code
	import { sendRequest } from '#lib/sendRequest.ts';

	// With an `application` the form edits it (PATCH). Without one it adds a new one (POST).
	// `suggestion` = what AI found in a pasted posting, used as starting values.
	type Props = {
		application?: Application;
		suggestion?: ExtractedJob;
		onsaved: (name: string) => void;
		oncancel: () => void;
	};
	let { application, suggestion, onsaved, oncancel }: Props = $props();

	// Own copy of the values, so typing doesn't change the list behind the window.
	// untrack = only read the starting values, don't follow later changes.
	const start = untrack(() => {
		const from = application ?? suggestion;
		const deadline = from?.deadline ?? '';
		return {
			company: from?.company ?? '',
			role: from?.role ?? '',
			url: application?.url ?? '',
			location: from?.location ?? '',
			pay: from?.pay ?? '',
			// AI may write "next Friday": the date box would look empty but still send that text
			deadline: isRealDate(deadline) ? deadline : '',
			skills: from?.skills.join(', ') ?? ''
		};
	});
	let values = $state({ ...start });

	// Marked as long as the box still holds what AI wrote. Changing it removes the mark.
	type Field = keyof typeof start;
	const fromAI = (field: Field) =>
		!!suggestion && start[field] !== '' && values[field] === start[field];
	const foundSomething = Object.values(start).some((value) => value !== '');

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
		'block w-full rounded-lg px-3.5 py-2.5 text-ink transition-shadow focus:border-brand focus:ring-3 focus:ring-brand/20';
	const boxClass = (field: Field) => [
		inputClass,
		fromAI(field) ? 'border-offer bg-offer/15' : 'border-line bg-white'
	];
</script>

<!-- A word as well as a color, for people who can't see the difference in color -->
{#snippet aiMark(field: Field)}
	{#if fromAI(field)}
		<span class="ml-1 rounded bg-offer px-1.5 py-0.5 text-xs font-semibold text-ink">AI</span>
	{/if}
{/snippet}

<!-- Limits match the checks in src/lib/server/applicationInput.ts -->
<form onsubmit={save} class="mt-6">
	{#if suggestion}
		<p class="mb-5 rounded-lg bg-offer/15 px-3.5 py-3 text-sm">
			{#if foundSomething}
				AI filled in the marked boxes. Check them before you save, because AI can make mistakes.
			{:else}
				AI found no job details in that text. You can fill in the form yourself.
			{/if}
		</p>
	{/if}
	<div class="grid gap-5 sm:grid-cols-2">
		<label>
			<span class={labelClass}>Company {@render aiMark('company')}</span>
			<input bind:value={values.company} required maxlength="200" class={boxClass('company')} />
		</label>
		<label>
			<span class={labelClass}>Role {@render aiMark('role')}</span>
			<input bind:value={values.role} required maxlength="200" class={boxClass('role')} />
		</label>
		<label class="sm:col-span-2">
			<span class={labelClass}>Link to the posting <span class="text-muted">(optional)</span></span>
			<input
				type="url"
				bind:value={values.url}
				maxlength="2000"
				placeholder="https://"
				class={boxClass('url')}
			/>
		</label>
		<label>
			<span class={labelClass}>
				Location <span class="text-muted">(optional)</span>
				{@render aiMark('location')}
			</span>
			<input bind:value={values.location} maxlength="200" class={boxClass('location')} />
		</label>
		<label>
			<span class={labelClass}>
				Pay <span class="text-muted">(optional)</span>
				{@render aiMark('pay')}
			</span>
			<input bind:value={values.pay} maxlength="200" class={boxClass('pay')} />
		</label>
		<label>
			<span class={labelClass}>
				Deadline <span class="text-muted">(optional)</span>
				{@render aiMark('deadline')}
			</span>
			<input type="date" bind:value={values.deadline} class={boxClass('deadline')} />
		</label>
		<label>
			<span class={labelClass}>
				Skills <span class="text-muted">(separate with commas)</span>
				{@render aiMark('skills')}
			</span>
			<input bind:value={values.skills} class={boxClass('skills')} />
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
