<script lang="ts">
	import Logo from '#lib/components/Logo.svelte';
	import LogoutButton from '#lib/components/LogoutButton.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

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
		<h1 class="font-display text-3xl font-semibold tracking-[0.01em]">Applications</h1>

		<!-- Placeholder until the real list arrives in Week 2 -->
		<div class="mt-8 rounded-xl border border-dashed border-line px-6 py-16 text-center">
			<p class="text-lg font-semibold">No applications yet</p>
			<p class="mt-2 text-muted">The internships and co-ops you save will show up here.</p>
		</div>
	</main>
</div>
