<script lang="ts">
	import { resolve } from '$app/paths';
	import Logo from '#lib/components/Logo.svelte';
	import ProductStory from '#lib/components/ProductStory.svelte';

	// The path of a successful application, in order. Rejected is explained in the text instead.
	const stages = [
		{ name: 'Saved', text: 'You found it and want to apply.' },
		{ name: 'Applied', text: 'Your application is in.' },
		{ name: 'OA', text: 'They sent an online assessment, often a timed coding test.' },
		{ name: 'Interview', text: 'You are talking to the team.' },
		{ name: 'Offer', text: 'They want you.' }
	];

	// Sample data for the picture of the deadline list
	const deadlines = [
		{ role: 'Data intern', next: 'Finish the online assessment', left: '2 days' },
		{ role: 'Frontend intern', next: 'Send the application', left: '5 days' },
		{ role: 'QA co-op', next: 'Send the application', left: '9 days' }
	];

	// Keep this honest: set `done` to true when a feature is live
	const progress = [
		{ name: 'Accounts, with data only you can see', done: true },
		{ name: 'Add, edit and delete applications', done: false },
		{ name: 'Paste a posting and have AI fill in the details', done: false },
		{ name: 'Drag-and-drop board with status history', done: false },
		{ name: 'Dashboard with deadlines and response rate', done: false }
	];

	const heading =
		'font-display text-3xl leading-tight font-semibold tracking-[0.01em] text-balance sm:text-4xl';
</script>

<svelte:head>
	<title>ApplyTrack | Track your internship and co-op applications</title>
	<meta
		name="description"
		content="ApplyTrack keeps your internship and co-op applications, deadlines and notes in one place, from saved posting to offer."
	/>
</svelte:head>

<div class="min-h-dvh bg-white text-ink">
	<header class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
		<Logo />
		<nav class="flex items-center gap-2 text-sm font-semibold" aria-label="Account">
			<a
				href={resolve('/login')}
				class="rounded-lg px-4 py-2.5 whitespace-nowrap transition-colors hover:bg-brand/5 focus-visible:outline-2 focus-visible:outline-brand"
			>
				Log in
			</a>
			<!-- Hidden on phones: the same button is right below in the hero -->
			<a
				href={resolve('/login?mode=signup')}
				class="hidden rounded-lg bg-brand px-4 py-2.5 text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:block"
			>
				Create account
			</a>
		</nav>
	</header>

	<main>
		<section class="bg-brand-dark text-white">
			<div
				class="mx-auto grid max-w-6xl items-center gap-14 px-6 py-16 lg:grid-cols-2 lg:gap-16 lg:py-24"
			>
				<div>
					<h1
						class="font-display text-4xl leading-[1.1] font-semibold tracking-[0.01em] text-balance sm:text-5xl"
					>
						Your internship search, on one board.
					</h1>
					<p class="mt-6 max-w-lg text-lg leading-relaxed text-white/80">
						ApplyTrack is a tracker for students applying to internships and co-ops. Paste a job
						posting, check the details, and follow it from saved to offer.
					</p>
					<div class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
						<a
							href={resolve('/login?mode=signup')}
							class="rounded-lg bg-offer px-5 py-3 font-semibold text-ink transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-offer"
						>
							Create an account
						</a>
						<a
							href="#progress"
							class="py-3 font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white focus-visible:outline-2 focus-visible:outline-offer"
						>
							See what works today
						</a>
					</div>
				</div>
				<!-- min-w-0 lets the column shrink on phones instead of overflowing -->
				<div class="min-w-0"><ProductStory /></div>
			</div>
		</section>

		<section class="mx-auto max-w-6xl px-6 py-20 lg:py-28">
			<h2 class="{heading} max-w-xl">Always know where each one stands</h2>
			<p class="mt-4 max-w-2xl text-lg text-muted">
				Every application moves through the same stages. If one ends in a rejection, it stays on
				record, so you can look back at how far you got.
			</p>

			<!-- A vertical line on phones, a horizontal one from lg up -->
			<ol class="mt-12 grid lg:grid-cols-5">
				{#each stages as stage, i (stage.name)}
					{@const last = i === stages.length - 1}
					<li class="relative pb-8 pl-9 last:pb-0 lg:pt-9 lg:pr-6 lg:pb-0 lg:pl-0">
						{#if !last}
							<span
								class="absolute top-3 left-[7px] h-full w-0.5 bg-line lg:top-[7px] lg:left-0 lg:h-0.5 lg:w-full"
								aria-hidden="true"
							></span>
						{/if}
						<span
							class="absolute top-1.5 left-0 size-4 rounded-full lg:top-0 {last
								? 'bg-offer'
								: 'bg-brand'}"
							aria-hidden="true"
						></span>
						<h3 class="text-lg font-semibold">{stage.name}</h3>
						<p class="mt-1 text-muted">{stage.text}</p>
					</li>
				{/each}
			</ol>
		</section>

		<section class="bg-brand/5">
			<div
				class="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:gap-20 lg:py-28"
			>
				<div>
					<h2 class={heading}>See the next deadline before it passes</h2>
					<p class="mt-4 max-w-lg text-lg text-muted">
						Deadlines sit next to your notes and the skills each job asks for, so you can decide
						what to work on tonight without opening ten tabs.
					</p>
				</div>
				<figure>
					<ul class="rounded-xl bg-white px-6 py-2 shadow-lg shadow-brand-dark/10">
						{#each deadlines as item (item.role)}
							<li
								class="flex items-center justify-between gap-4 border-b border-line/60 py-4 last:border-0"
							>
								<div>
									<p class="font-semibold">{item.role}</p>
									<p class="text-sm text-muted">{item.next}</p>
								</div>
								<p class="shrink-0 font-medium tabular-nums">{item.left}</p>
							</li>
						{/each}
					</ul>
					<figcaption class="mt-3 text-sm text-muted">Example data</figcaption>
				</figure>
			</div>
		</section>

		<section class="mx-auto grid max-w-6xl gap-12 px-6 py-20 lg:grid-cols-2 lg:gap-20 lg:py-28">
			<div>
				<h2 class={heading}>You make the decisions</h2>
				<p class="mt-4 max-w-lg text-lg text-muted">
					AI does the typing, and you check every detail before it is saved. ApplyTrack never
					applies to jobs for you, and your applications are visible only to your account.
				</p>
			</div>

			<!-- scroll-mt leaves some space above when the hero link jumps here -->
			<div id="progress" class="scroll-mt-10">
				<h2 class="text-lg font-semibold">What works today</h2>
				<p class="mt-1 text-muted">ApplyTrack is still being built. Here is where it stands.</p>
				<ul class="mt-5 border-t border-line">
					{#each progress as item (item.name)}
						<li class="flex items-baseline justify-between gap-6 border-b border-line py-3.5">
							<span>{item.name}</span>
							<span
								class="shrink-0 text-sm {item.done ? 'font-semibold text-brand' : 'text-muted'}"
							>
								{item.done ? 'Live' : 'Coming'}
							</span>
						</li>
					{/each}
				</ul>
			</div>
		</section>
	</main>

	<footer class="border-t border-line">
		<div
			class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-muted"
		>
			<p>Built by Thang Pham</p>
			<a
				href="https://github.com/Thang-H-Pham/ApplyTrackApp"
				class="py-2 font-semibold text-brand underline-offset-4 hover:underline"
			>
				View the code on GitHub
			</a>
		</div>
	</footer>
</div>
