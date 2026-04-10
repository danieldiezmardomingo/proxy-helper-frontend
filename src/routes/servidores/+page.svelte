<script lang="ts">
	import type { ActionData, PageData } from './$types';
	import { enhance } from '$app/forms';
	import DataTable from '$lib/components/datatable/DataTable.svelte';
	import ServerFormModal from '$lib/components/forms/ServerFormModal.svelte';
	import ConfirmModal from '$lib/components/modals/ConfirmModal.svelte';
	import StatusBadge from '$lib/components/health/StatusBadge.svelte';
	import { selectedServer } from '$lib/stores';
	import { SERVER_STORAGE_KEY } from '$lib/stores';
	import type { ServerDto } from '$lib/types/api';
	import type { CreateServerDto, UpdateServerDto } from '$lib/types/api';

	interface Props {
		data: PageData;
		form: ActionData;
	}

	let { data, form }: Props = $props();

	let showModal = $state(false);
	let showDeleteModal = $state(false);
	let editingServer = $state<ServerDto | null>(null);
	let deletingServer = $state<ServerDto | null>(null);
	let isSubmitting = $state(false);

	const columns = [
		{ key: 'name', label: 'Nombre' },
		{ key: 'host', label: 'Host', class: 'font-mono text-sm' },
		{ key: 'status', label: 'Estado' },
		{ key: 'isActive', label: 'Activo' },
		{ key: 'actions', label: '' }
	];

	function formatServer(server: ServerDto) {
		return {
			name: server.name,
			host: server.host,
			status: '',
			isActive: server.isActive ? 'Sí' : 'No',
			actions: server
		};
	}

	const formattedRows = $derived(data.servers.map(formatServer));

	function handleCreate() {
		editingServer = null;
		showModal = true;
	}

	function handleEdit(server: ServerDto) {
		editingServer = server;
		showModal = true;
	}

	function handleDelete(server: ServerDto) {
		deletingServer = server;
		showDeleteModal = true;
	}

	async function handleSave(serverData: CreateServerDto | UpdateServerDto) {
		isSubmitting = true;

		try {
			const formData = new FormData();
			Object.entries(serverData).forEach(([key, value]) => {
				if (value !== undefined) {
					formData.append(key, String(value));
				}
			});

			if (editingServer) {
				formData.append('serverId', editingServer.id);
				formData.append('_action', 'updateServer');
			} else {
				formData.append('_action', 'createServer');
			}

			const response = await fetch('/servidores', {
				method: 'POST',
				body: formData
			});

			if (response.ok) {
				showModal = false;
				// Recargar la página
				window.location.reload();
			} else {
				const errorData = await response.json();
				alert(errorData.error || 'Error al guardar servidor');
			}
		} catch (error) {
			alert('Error al guardar servidor');
		} finally {
			isSubmitting = false;
		}
	}

	async function handleDeleteConfirm() {
		if (!deletingServer) return;

		isSubmitting = true;
		const serverId = deletingServer.id;

		try {
			const formData = new FormData();
			formData.append('serverId', serverId);
			formData.append('_action', 'deleteServer');

			const response = await fetch('/servidores', {
				method: 'POST',
				body: formData
			});

			if (response.ok) {
				showDeleteModal = false;
				// Si el servidor eliminado estaba seleccionado, limpiar la selección
				if ($selectedServer?.id === serverId) {
					selectedServer.set(null);
					if (typeof window !== 'undefined') {
						sessionStorage.removeItem(SERVER_STORAGE_KEY);
					}
				}
				// Recargar la página
				window.location.reload();
			} else {
				const errorData = await response.json();
				alert(errorData.error || 'Error al eliminar servidor');
			}
		} catch (error) {
			alert('Error al eliminar servidor');
		} finally {
			isSubmitting = false;
		}
	}

	async function handleToggleActive(server: ServerDto) {
		isSubmitting = true;

		try {
			const formData = new FormData();
			formData.append('serverId', server.id);
			formData.append('isActive', String(server.isActive));
			formData.append('_action', 'toggleActive');

			const response = await fetch('/servidores', {
				method: 'POST',
				body: formData
			});

			if (response.ok) {
				// Recargar la página
				window.location.reload();
			} else {
				const errorData = await response.json();
				alert(errorData.error || 'Error al cambiar estado del servidor');
			}
		} catch (error) {
			alert('Error al cambiar estado del servidor');
		} finally {
			isSubmitting = false;
		}
	}

	function handleSelect(server: ServerDto) {
		selectedServer.set(server);
		if (typeof window !== 'undefined') {
			sessionStorage.setItem(SERVER_STORAGE_KEY, JSON.stringify(server));
		}
	}
</script>

<div class="space-y-6">
	<div class="flex justify-between items-center">
		<div>
			<h1 class="text-3xl font-bold">Gestión de Servidores</h1>
			<p class="opacity-70">Administra los servidores Squid configurados en el sistema</p>
		</div>
		<button class="btn btn-primary" onclick={handleCreate}>
			<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
			</svg>
			Nuevo Servidor
		</button>
	</div>

	<DataTable columns={columns} rows={formattedRows} empty={data.servers.length === 0}>
		{#snippet children(row)}
			{@const server = row.actions as ServerDto}
			<div class="flex gap-2">
				<button
					class="btn btn-xs btn-ghost"
					onclick={() => handleSelect(server)}
					title="Seleccionar servidor"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-4 w-4"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
						/>
					</svg>
				</button>
				<button class="btn btn-xs btn-ghost" onclick={() => handleEdit(server)} title="Editar">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-4 w-4"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
						/>
					</svg>
				</button>
				<button
					class="btn btn-xs btn-ghost"
					onclick={() => handleToggleActive(server)}
					title={server.isActive ? 'Desactivar' : 'Activar'}
				>
					{#if server.isActive}
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-4 w-4"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
							/>
						</svg>
					{:else}
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-4 w-4"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M5 13l4 4L19 7"
							/>
						</svg>
					{/if}
				</button>
				<button
					class="btn btn-xs btn-error btn-ghost"
					onclick={() => handleDelete(server)}
					title="Eliminar"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-4 w-4"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
						/>
					</svg>
				</button>
			</div>
		{/snippet}
	</DataTable>

	<ServerFormModal
		open={showModal}
		server={editingServer}
		onClose={() => {
			showModal = false;
			editingServer = null;
		}}
		onSave={handleSave}
		isSubmitting={isSubmitting}
	/>

	<ConfirmModal
		open={showDeleteModal}
		title="Eliminar Servidor"
		message={
			deletingServer
				? `¿Estás seguro de que deseas eliminar el servidor "${deletingServer.name}"? Esta acción no se puede deshacer.`
				: ''
		}
		confirmText="Eliminar"
		cancelText="Cancelar"
		destructive={true}
		onConfirm={handleDeleteConfirm}
		onCancel={() => {
			showDeleteModal = false;
			deletingServer = null;
		}}
	/>
</div>
