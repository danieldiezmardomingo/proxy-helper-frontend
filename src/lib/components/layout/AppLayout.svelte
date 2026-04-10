<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		headerSlot?: Snippet;
		sidebarSlot?: Snippet;
		children: Snippet;
	}

	let { headerSlot, sidebarSlot, children }: Props = $props();
</script>

<div class="drawer lg:drawer-open">
	<input id="my-drawer-2" type="checkbox" class="drawer-toggle" />

	<div class="drawer-content flex flex-col">
		<!-- Navbar -->
		{#if headerSlot}
			{@render headerSlot()}
		{/if}

		<!-- Page content -->
		<main class="flex-1 p-6 bg-base-200/30">
			{@render children()}
		</main>
	</div>

	<!-- Sidebar -->
	{#if sidebarSlot}
		<aside class="drawer-side">
			<label for="my-drawer-2" aria-label="close sidebar" class="drawer-overlay"></label>
			{@render sidebarSlot()}
		</aside>
	{/if}
</div>
