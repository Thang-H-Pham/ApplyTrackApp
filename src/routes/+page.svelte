<script lang="ts">
	import { resolve } from '$app/paths';
	import LogoutButton from '#lib/components/LogoutButton.svelte';
	import type { PageProps } from './$types';

	// Runes mode: page data arrives as a prop via $props() instead of `export let`
	let { data }: PageProps = $props();
</script>

<!-- Temporary: shows the login state until /applications exists -->
<header class="flex items-center justify-between gap-4 p-6 text-ink">
	{#if data.email}
		<p>Logged in as {data.email}</p>
		<LogoutButton />
	{:else}
		<p>You are not logged in.</p>
		<a href={resolve('/login')} class="font-semibold text-brand hover:underline">Log in</a>
	{/if}
</header>

<ul>
	<!-- (country.id) is the each-block key so Svelte can track rows when the list changes -->
	{#each data.countries as country (country.id)}
		<li>{country.name}</li>
	{/each}
</ul>
