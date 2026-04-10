<script lang="ts">
	import type { ServerDto } from '$lib/types/api';
	import { selectedServer, SERVER_STORAGE_KEY } from '$lib/stores';
	import StatusBadge from '$lib/components/health/StatusBadge.svelte';
	import { onMount } from 'svelte';

	interface Props {
		servers: ServerDto[];
	}

	let { servers }: Props = $props();

	let isOpen = $state(false);
	let error = $state<string | null>(null);

	// Cargar servidor seleccionado desde sessionStorage al montar
	onMount(() => {
		if (typeof window !== 'undefined') {
			const stored = sessionStorage.getItem(SERVER_STORAGE_KEY);
			if (stored) {
				try {
					const parsed = JSON.parse(stored) as ServerDto;
					// Verificar que el servidor aún existe en la lista
					const exists = servers.find((s) => s.id === parsed.id);
					if (exists) {
						selectedServer.set(exists);
					} else {
						// El servidor ya no existe, limpiar
						sessionStorage.removeItem(SERVER_STORAGE_KEY);
						error = 'El servidor seleccionado ya no existe';
					}
				} catch {
					sessionStorage.removeItem(SERVER_STORAGE_KEY);
				}
			}
		}
	});

	function selectServer(server: ServerDto) {
		selectedServer.set(server);
		// Persistir en sessionStorage
		if (typeof window !== 'undefined') {
			sessionStorage.setItem(SERVER_STORAGE_KEY, JSON.stringify(server));
		}
		isOpen = false;
		error = null;
	}

	// Suscribirse a cambios en el store para actualizar sessionStorage
	$effect(() => {
		const unsub = selectedServer.subscribe((server) => {
			if (typeof window !== 'undefined') {
				if (server) {
					sessionStorage.setItem(SERVER_STORAGE_KEY, JSON.stringify(server));
				} else {
					sessionStorage.removeItem(SERVER_STORAGE_KEY);
				}
			}
		});
		return unsub;
	});

	const currentServer = $derived($selectedServer);
</script>

<div class="dropdown dropdown-end {isOpen ? 'dropdown-open' : ''}">
	<button
		class="btn btn-sm btn-outline gap-2"
		aria-label="Seleccionar servidor"
		onclick={() => (isOpen = !isOpen)}
	>
		{#if currentServer}
			<span class="truncate max-w-[200px]">{currentServer.name}</span>
			<StatusBadge status={currentServer.status} size="xs" />
		{:else}
			<span class="text-warning">Seleccionar servidor</span>
		{/if}
		<svg
			xmlns="http://www.w3.org/2000/svg"
			class="h-4 w-4"
			fill="none"
			viewBox="0 0 24 24"
			stroke="currentColor"
		>
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
		</svg>
	</button>

	<ul
		class="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-80 max-h-96 overflow-auto"
	>
		{#if error}
			<li class="menu-title">
				<span class="text-error">{error}</span>
			</li>
		{/if}

		{#if servers.length === 0}
			<li>
				<div class="text-opacity-50">No hay servidores configurados</div>
			</li>
		{:else}
			<li class="menu-title">
				<span>Servidores ({servers.length})</span>
			</li>
			{#each servers as server}
				<li>
					<button
						class="w-full text-left {currentServer?.id === server.id ? 'active' : ''}"
						onclick={() => selectServer(server)}
					>
						<div class="flex items-center justify-between gap-2">
							<div class="flex-1 min-w-0">
								<div class="font-medium truncate">{server.name}</div>
								<div class="text-xs opacity-70 truncate">{server.host}</div>
							</div>
							<div class="flex items-center gap-2">
								<StatusBadge status={server.status} size="xs" />
								{#if !server.isActive}
									<span class="badge badge-xs badge-warning">Inactivo</span>
								{/if}
							</div>
						</div>
					</button>
				</li>
			{/each}
		{/if}
	</ul>
</div>
