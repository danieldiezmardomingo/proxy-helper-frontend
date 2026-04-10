<script lang="ts">
	import AppLayout from '$lib/components/layout/AppLayout.svelte';
	import AppHeader from '$lib/components/layout/AppHeader.svelte';
	import AppSidebar from '$lib/components/layout/AppSidebar.svelte';
	import BackendDownBanner from '$lib/components/banners/BackendDownBanner.svelte';
	import EmergencyBanner from '$lib/components/banners/EmergencyBanner.svelte';
	import Toasts from '$lib/components/toasts/Toasts.svelte';
	import { onMount } from 'svelte';
	import { currentSession, backendDown } from '$lib/stores';
	import type { PageData } from './$types';

	interface Props {
		data: PageData;
		children: import('svelte').Snippet;
	}

	let { data, children }: Props = $props();

	// Hidratar stores con datos del servidor
	onMount(() => {
		currentSession.set(data.session);
		backendDown.set(data.backendDown);
	});
</script>

<svelte:head>
	<link rel="icon" href="/favicon.png" />
</svelte:head>

{#if data.session}
	<div class="drawer lg:drawer-open">
		<input id="my-drawer-2" type="checkbox" class="drawer-toggle" />

		<div class="drawer-content flex flex-col">
			<!-- Navbar -->
			<AppHeader session={data.session} selectedServer={null} servers={data.servers || []} />

			<!-- Banners globales -->
			<div class="container mx-auto mt-4 space-y-2">
				{#if data.backendDown}
					<BackendDownBanner />
				{/if}
				{#if data.session.authType === 'emergency'}
					<EmergencyBanner username={data.session.username} />
				{/if}
			</div>

			<!-- Page content -->
			<main class="flex-1 p-6 bg-base-200/30">
				{@render children()}
			</main>

			<!-- Toasts -->
			<Toasts />
		</div>

		<!-- Sidebar -->
		<aside class="drawer-side">
			<label for="my-drawer-2" aria-label="close sidebar" class="drawer-overlay"></label>
			<AppSidebar />
		</aside>
	</div>
{:else}
	<!-- No hay sesión - el layout se maneja en hooks.server.ts -->
	{@render children()}
{/if}
