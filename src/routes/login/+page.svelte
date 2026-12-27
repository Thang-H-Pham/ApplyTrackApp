<script lang="ts">
	import { untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import ProductStory from '#lib/components/ProductStory.svelte';

	// `form` is whatever the form action returns, e.g. fail(400, { message, email }).
	// Once +page.server.ts has actions, this can become `PageProps` from './$types'.
	type Props = { form?: { message?: string; email?: string } | null };
	let { form }: Props = $props();

	// The mode lives in the URL (/login?mode=signup), so it can be linked to and works without JS.
	// '/signup' is what the URL contains after a no-JS submit to the ?/signup action.
	const isSignup = $derived(
		page.url.searchParams.get('mode') === 'signup' || page.url.searchParams.has('/signup')
	);

	// Own copy of the email, so switching mode keeps what was typed. untrack = only use the first value.
	let email = $state(untrack(() => form?.email ?? ''));
	let showPassword = $state(false);
	let submitting = $state(false);

	const inputClass =
		'block w-full rounded-lg border-line bg-white px-3.5 py-3 text-ink transition-shadow focus:border-brand focus:ring-3 focus:ring-brand/20';
</script>

<svelte:head>
	<title>{isSignup ? 'Create account' : 'Log in'} | ApplyTrack</title>
</svelte:head>

<div class="grid min-h-dvh bg-white text-ink lg:grid-cols-2">
	<main class="flex flex-col px-6 py-8 sm:px-10">
		<p class="flex items-center gap-2.5 text-lg font-semibold">
			<!-- Logo: three board columns -->
			<svg viewBox="0 0 24 24" class="size-6" aria-hidden="true">
				<rect x="2" y="3" width="5.5" height="18" rx="1.5" class="fill-brand" />
				<rect x="9.25" y="3" width="5.5" height="12" rx="1.5" class="fill-brand" />
				<rect x="16.5" y="3" width="5.5" height="7" rx="1.5" class="fill-offer" />
			</svg>
			ApplyTrack
		</p>

		<div class="m-auto w-full max-w-sm py-10">
			<h1 class="font-display text-3xl font-semibold tracking-[0.01em] text-balance">
				{isSignup ? 'Create your account' : 'Welcome back'}
			</h1>
			<p class="mt-2 text-muted">
				{isSignup
					? 'Keep every internship and co-op application in one place.'
					: 'Log in to pick up where you left off.'}
			</p>

			<!-- use:enhance submits without a full page reload; the form still works without JavaScript -->
			<form
				method="POST"
				action={isSignup ? '?/signup' : '?/login'}
				class="mt-8 space-y-5"
				use:enhance={() => {
					submitting = true;
					return async ({ update }) => {
						await update({ reset: false });
						submitting = false;
					};
				}}
			>
				<div>
					<label for="email" class="mb-1.5 block text-sm font-medium">Email</label>
					<input
						id="email"
						name="email"
						type="email"
						autocomplete="email"
						required
						bind:value={email}
						class={inputClass}
					/>
				</div>

				<div>
					<label for="password" class="mb-1.5 block text-sm font-medium">Password</label>
					<div class="relative">
						<!-- autocomplete tells password managers to fill a saved one or suggest a new one -->
						<input
							id="password"
							name="password"
							type={showPassword ? 'text' : 'password'}
							autocomplete={isSignup ? 'new-password' : 'current-password'}
							required
							class="{inputClass} pr-16"
						/>
						<button
							type="button"
							aria-label={showPassword ? 'Hide password' : 'Show password'}
							onclick={() => (showPassword = !showPassword)}
							class="absolute inset-y-0 right-0 rounded-lg px-3.5 text-sm font-medium text-muted hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-brand"
						>
							{showPassword ? 'Hide' : 'Show'}
						</button>
					</div>
				</div>

				{#if form?.message}
					<!-- role="alert" makes screen readers announce the message -->
					<p role="alert" class="rounded-lg bg-red-50 px-3.5 py-3 text-sm text-red-800">
						{form.message}
					</p>
				{/if}

				<button
					type="submit"
					disabled={submitting}
					class="flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 font-semibold text-white transition hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:scale-[0.98] disabled:opacity-70 motion-reduce:transition-none motion-reduce:active:scale-100"
				>
					{#if submitting}
						<span
							class="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none"
							aria-hidden="true"
						></span>
						{isSignup ? 'Creating account…' : 'Logging in…'}
					{:else}
						{isSignup ? 'Create account' : 'Log in'}
					{/if}
				</button>
			</form>

			<p class="mt-6 text-sm text-muted">
				{isSignup ? 'Already have an account?' : 'New to ApplyTrack?'}
				<a
					href={resolve(isSignup ? '/login' : '/login?mode=signup')}
					class="font-semibold text-brand underline-offset-4 hover:underline"
				>
					{isSignup ? 'Log in' : 'Create an account'}
				</a>
			</p>
		</div>
	</main>

	<!-- Hidden below lg so phones go straight to the form -->
	<aside class="hidden flex-col justify-center bg-brand-dark px-12 py-16 lg:flex xl:px-20">
		<div class="mx-auto w-full max-w-xl">
			<p
				class="font-display text-4xl leading-tight font-semibold tracking-[0.01em] text-balance text-white"
			>
				From applied to offer, on one board.
			</p>
			<p class="mt-4 mb-10 max-w-md text-lg text-white/80">
				See where every application stands and what needs your attention next.
			</p>
			<ProductStory />
		</div>
	</aside>
</div>
