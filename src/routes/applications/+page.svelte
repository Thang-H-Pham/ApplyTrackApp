<script lang="ts">
	import { refreshAll } from '$app/navigation';
	import type { Application } from '#lib/applications.ts';
	import ApplicationForm from '#lib/components/ApplicationForm.svelte';
	import ApplicationList from '#lib/components/ApplicationList.svelte';
	import DeleteConfirm from '#lib/components/DeleteConfirm.svelte';
	import Logo from '#lib/components/Logo.svelte';
	import LogoutButton from '#lib/components/LogoutButton.svelte';
	import Modal from '#lib/components/Modal.svelte';
	import PastePostingModal from '#lib/components/PastePostingModal.svelte';
	import type { ExtractedJob } from '#lib/server/extractedJob.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// Which window is open, if any. One value, so two can never be open together.
	type OpenWindow =
		| { kind: 'paste' }
		| { kind: 'add'; suggestion?: ExtractedJob }
		| { kind: 'edit' | 'delete'; application: Application }
		| null;
	let openWindow = $state<OpenWindow>(null);
	let notice = $state('');

	const close = () => (openWindow = null);

	// After a change: close the window, say what happened, and load the list again
	async function finish(text: string) {
		close();
		notice = text;
		await refreshAll();
	}

	function show(next: OpenWindow) {
		notice = '';
		openWindow = next;
	}
</script>

{#snippet addButtons()}
	<button type="button" onclick={() => show({ kind: 'add' })} class="btn-quiet">
		Add by hand
	</button>
	<button type="button" onclick={() => show({ kind: 'paste' })} class="btn-main">
		Paste a posting
	</button>
{/snippet}

<svelte:head>
	<title>Applications | ApplyTrack</title>
</svelte:head>

<div class="min-h-dvh bg-white text-ink">
	<header class="border-b border-line">
		<div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
			<Logo />
			<div class="flex min-w-0 items-center gap-4">
				<!-- Hidden on phones, where there is only room for the button -->
				<p class="hidden truncate text-sm text-muted sm:block">{data.email}</p>
				<LogoutButton />
			</div>
		</div>
	</header>

	<main class="mx-auto max-w-6xl px-6 py-10">
		<div class="flex flex-wrap items-center justify-between gap-4">
			<h1 class="font-display text-3xl font-semibold tracking-[0.01em]">Applications</h1>
			{#if data.applications?.length}
				<div class="flex flex-wrap gap-3">{@render addButtons()}</div>
			{/if}
		</div>

		<!-- role="status" lets screen readers announce the result. Always there, so changes are noticed. -->
		<p role="status" class="mt-2 min-h-6 text-sm font-medium wrap-anywhere text-brand">{notice}</p>

		<div class="mt-4">
			{#if data.applications === null}
				<div role="alert" class="rounded-xl bg-red-50 px-6 py-10 text-center text-red-800">
					<p class="font-semibold">Your applications could not be loaded</p>
					<button type="button" onclick={() => refreshAll()} class="mt-3 font-semibold underline">
						Try again
					</button>
				</div>
			{:else if data.applications.length === 0}
				<div class="rounded-xl border border-dashed border-line px-6 py-16 text-center">
					<p class="text-lg font-semibold">No applications yet</p>
					<p class="mt-2 mb-6 text-muted">
						Paste a job posting and AI fills in the details for you.
					</p>
					<div class="flex flex-wrap justify-center gap-3">{@render addButtons()}</div>
				</div>
			{:else}
				<ApplicationList
					applications={data.applications}
					onedit={(application: Application) => show({ kind: 'edit', application })}
					ondelete={(application: Application) => show({ kind: 'delete', application })}
				/>
			{/if}
		</div>
	</main>
</div>

{#if openWindow?.kind === 'paste'}
	<PastePostingModal
		onextracted={(suggestion: ExtractedJob) => show({ kind: 'add', suggestion })}
		onmanual={() => show({ kind: 'add' })}
		onclose={close}
	/>
{:else if openWindow?.kind === 'add'}
	<Modal title="Add application" onclose={close}>
		<ApplicationForm
			suggestion={openWindow.suggestion}
			onsaved={(name) => finish(`Added ${name}`)}
			oncancel={close}
		/>
	</Modal>
{:else if openWindow?.kind === 'edit'}
	<Modal title="Edit application" onclose={close}>
		<ApplicationForm
			application={openWindow.application}
			onsaved={(name) => finish(`Saved ${name}`)}
			oncancel={close}
		/>
	</Modal>
{:else if openWindow?.kind === 'delete'}
	<Modal title="Delete this application?" onclose={close}>
		<DeleteConfirm
			application={openWindow.application}
			ondeleted={(name) => finish(`Deleted ${name}`)}
			oncancel={close}
		/>
	</Modal>
{/if}
