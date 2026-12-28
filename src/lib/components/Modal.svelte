<script lang="ts">
	import type { Snippet } from 'svelte';

	// Show it with {#if}: it opens when it is added to the page.
	type Props = { title: string; onclose: () => void; children: Snippet };
	let { title, onclose, children }: Props = $props();

	const titleId = $props.id();

	// showModal() (not the `open` attribute) gives us the dark background, keeps the keyboard
	// inside the window, closes on Escape and returns focus to the button that opened it.
	function open(dialog: HTMLDialogElement) {
		dialog.showModal();
		return () => dialog.close();
	}

	// When one window replaces another, the old one also sends "close", just after it was removed.
	// Ignore that one, or it would close the new window.
	function closed(event: Event & { currentTarget: HTMLDialogElement }) {
		if (event.currentTarget.isConnected) onclose();
	}
</script>

<dialog
	{@attach open}
	onclose={closed}
	aria-labelledby={titleId}
	class="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-xl bg-white p-6 text-ink shadow-2xl backdrop:bg-brand-dark/60 sm:p-8"
>
	<h2 id={titleId} class="font-display text-2xl font-semibold tracking-[0.01em]">{title}</h2>
	{@render children()}
</dialog>

<style>
	dialog {
		animation: open 200ms ease-out;
	}
	@keyframes open {
		from {
			opacity: 0;
			transform: translateY(12px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		dialog {
			animation: none;
		}
	}
</style>
