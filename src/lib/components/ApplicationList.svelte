<script lang="ts">
	import { statusLabels, type Application } from '#lib/applications.ts';

	type Props = {
		applications: Application[];
		onedit: (application: Application) => void;
		ondelete: (application: Application) => void;
	};
	let { applications, onedit, ondelete }: Props = $props();

	// A deadline is a day without a time. UTC stops it from moving to the day before.
	const dates = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });
	const showDate = (day: string) => dates.format(new Date(`${day}T00:00:00Z`));

	const dot = {
		saved: 'bg-line',
		applied: 'bg-brand/50',
		oa: 'bg-brand/50',
		interview: 'bg-brand',
		offer: 'bg-offer',
		rejected: 'bg-red-700'
	};
	const actionClass =
		'rounded-md px-2.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2';
	// Extra columns only show when there is room; phones get the same facts under the role
	const wide = 'hidden px-3 py-4 md:table-cell';
</script>

<table class="w-full text-left">
	<thead class="hidden border-b border-line text-sm text-muted md:table-header-group">
		<tr>
			<th scope="col" class="py-3 pr-3 font-medium">Job</th>
			<th scope="col" class="px-3 py-3 font-medium">Status</th>
			<th scope="col" class="px-3 py-3 font-medium">Location</th>
			<th scope="col" class="px-3 py-3 font-medium">Pay</th>
			<th scope="col" class="px-3 py-3 font-medium">Deadline</th>
			<th scope="col"><span class="sr-only">Actions</span></th>
		</tr>
	</thead>
	<tbody>
		{#each applications as application (application.id)}
			{@const name = `${application.role} at ${application.company}`}
			<tr class="border-b border-line align-top">
				<td class="py-4 pr-3 wrap-anywhere">
					<p class="font-semibold">{application.role}</p>
					<p class="text-muted">
						{application.company}
						{#if application.url}
							<!-- An outside address, so resolve() doesn't apply. noreferrer hides our address from it. -->
							<!-- eslint-disable svelte/no-navigation-without-resolve -->
							<a
								href={application.url}
								target="_blank"
								rel="noreferrer"
								aria-label="Open the posting for {name} in a new tab"
								class="ml-1.5 font-medium text-brand underline underline-offset-4"
							>
								Posting
							</a>
							<!-- eslint-enable svelte/no-navigation-without-resolve -->
						{/if}
					</p>
					{#if application.skills.length > 0}
						<p class="mt-1 text-sm text-muted">{application.skills.join(', ')}</p>
					{/if}
					<div class="mt-2 text-sm md:hidden">
						{@render status(application)}
						{#if application.location}<p class="mt-1">{application.location}</p>{/if}
						{#if application.pay}<p class="mt-1">{application.pay}</p>{/if}
						{#if application.deadline}
							<p class="mt-1">Due {showDate(application.deadline)}</p>
						{/if}
					</div>
				</td>
				<td class={wide}>{@render status(application)}</td>
				<td class="{wide} wrap-anywhere">{@render value(application.location)}</td>
				<td class="{wide} wrap-anywhere">{@render value(application.pay)}</td>
				<td class="{wide} whitespace-nowrap">
					{@render value(application.deadline && showDate(application.deadline))}
				</td>
				<td class="py-2 text-right whitespace-nowrap">
					<!-- The label says which job, because "Edit" alone repeats on every row -->
					<button
						type="button"
						aria-label="Edit {name}"
						onclick={() => onedit(application)}
						class="{actionClass} text-brand hover:bg-brand/5 focus-visible:outline-brand"
					>
						Edit
					</button>
					<button
						type="button"
						aria-label="Delete {name}"
						onclick={() => ondelete(application)}
						class="{actionClass} text-red-700 hover:bg-red-50 focus-visible:outline-red-700"
					>
						Delete
					</button>
				</td>
			</tr>
		{/each}
	</tbody>
</table>

{#snippet status(application: Application)}
	<span class="inline-flex items-center gap-2 align-top whitespace-nowrap">
		<span class="size-2 rounded-full {dot[application.status]}" aria-hidden="true"></span>
		{statusLabels[application.status]}
	</span>
{/snippet}

{#snippet value(text: string | null)}
	{#if text}
		{text}
	{:else}
		<span class="text-muted">Not set</span>
	{/if}
{/snippet}
