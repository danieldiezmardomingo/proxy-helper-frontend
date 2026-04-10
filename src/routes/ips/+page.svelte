<script lang="ts">
	import type { ActionData, PageData } from './$types';
	import { enhance } from '$app/forms';
	import { selectedServer } from '$lib/stores';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import type { ServerDto } from '$lib/types/api';
	import InactiveBanner from '$lib/components/banners/InactiveBanner.svelte';
	import ConfirmModal from '$lib/components/modals/ConfirmModal.svelte';
	import { validateIp, validateCidr } from '$lib/utils/validation';

	interface Props {
		data: PageData;
		form: ActionData;
	}

	let { data, form }: Props = $props();

	let showAddModal = $state(false);
	let showReplaceModal = $state(false);
	let showImportModal = $state(false);
	let showDeleteModal = $state(false);
	let selectedIp = $state<string>('');
	let replacingIp = $state<string>('');
	let isSubmitting = $state(false);

	// Form state
	let newIp = $state('');
	let replaceIpValue = $state('');
	let importText = $state('');
	let validationError = $state<string | null>(null);

	onMount(() => {
		// Si no hay servidor seleccionado, redirigir a servidores
		if (!data.serverId && data.servers.length > 0) {
			goto('/servidores?error=select');
		}
	});

	const currentServer = $derived($selectedServer);
	const serverName = $derived(data.serverName || currentServer?.name || '');
	const isActive = $derived(data.isActive ?? currentServer?.isActive ?? true);

	function validateIpOrCidr(value: string): boolean {
		validationError = null;

		if (!value || value.trim() === '') {
			validationError = 'La IP es obligatoria';
			return false;
		}

		// Intentar validar como CIDR primero
		const cidrValidation = validateCidr(value);
		if (cidrValidation.valid) {
			return true;
		}

		// Si no es CIDR válido, intentar como IP simple
		const ipValidation = validateIp(value);
		if (ipValidation.valid) {
			return true;
		}

		validationError = cidrValidation.message || ipValidation.message || 'Formato de IP inválido';
		return false;
	}

	async function handleAdd() {
		if (!validateIpOrCidr(newIp)) {
			return;
		}

		isSubmitting = true;

		try {
			const formData = new FormData();
			formData.append('serverId', data.serverId!);
			formData.append('value', newIp.trim());
			formData.append('_action', 'addIp');

			const response = await fetch('/ips', {
				method: 'POST',
				body: formData
			});

			if (response.ok) {
				showAddModal = false;
				newIp = '';
				validationError = null;
				// Recargar la página
				window.location.reload();
			} else {
				const errorData = await response.json();
				alert(errorData.error || 'Error al añadir IP');
			}
		} catch (error) {
			alert('Error al añadir IP');
		} finally {
			isSubmitting = false;
		}
	}

	async function handleReplace() {
		if (!validateIpOrCidr(replaceIpValue)) {
			return;
		}

		isSubmitting = true;

		try {
			const formData = new FormData();
			formData.append('serverId', data.serverId!);
			formData.append('oldValue', replacingIp);
			formData.append('newValue', replaceIpValue.trim());
			formData.append('_action', 'replaceIp');

			const response = await fetch('/ips', {
				method: 'POST',
				body: formData
			});

			if (response.ok) {
				showReplaceModal = false;
				replaceIpValue = '';
				replacingIp = '';
				validationError = null;
				// Recargar la página
				window.location.reload();
			} else {
				const errorData = await response.json();
				alert(errorData.error || 'Error al reemplazar IP');
			}
		} catch (error) {
			alert('Error al reemplazar IP');
		} finally {
			isSubmitting = false;
		}
	}

	async function handleDelete() {
		isSubmitting = true;

		try {
			const formData = new FormData();
			formData.append('serverId', data.serverId!);
			formData.append('value', selectedIp);
			formData.append('_action', 'deleteIp');

			const response = await fetch('/ips', {
				method: 'POST',
				body: formData
			});

			if (response.ok) {
				showDeleteModal = false;
				selectedIp = '';
				// Recargar la página
				window.location.reload();
			} else {
				const errorData = await response.json();
				alert(errorData.error || 'Error al eliminar IP');
			}
		} catch (error) {
			alert('Error al eliminar IP');
		} finally {
			isSubmitting = false;
		}
	}

	async function handleImport() {
		const values = importText
			.split('\n')
			.map((line) => line.trim())
			.filter((line) => line.length > 0);

		if (values.length === 0) {
			alert('No hay IPs para importar');
			return;
		}

		isSubmitting = true;

		try {
			const formData = new FormData();
			formData.append('serverId', data.serverId!);
			formData.append('values', importText);
			formData.append('_action', 'importIps');

			const response = await fetch('/ips', {
				method: 'POST',
				body: formData
			});

			if (response.ok) {
				showImportModal = false;
				importText = '';
				// Recargar la página
				window.location.reload();
			} else {
				const errorData = await response.json();
				alert(errorData.error || 'Error al importar IPs');
			}
		} catch (error) {
			alert('Error al importar IPs');
		} finally {
			isSubmitting = false;
		}
	}

	function openReplaceModal(ip: string) {
		replacingIp = ip;
		replaceIpValue = '';
		validationError = null;
		showReplaceModal = true;
	}

	function openDeleteModal(ip: string) {
		selectedIp = ip;
		showDeleteModal = true;
	}
</script>

<div class="space-y-6">
	<div class="flex justify-between items-center">
		<div>
			<h1 class="text-3xl font-bold">IPs Permitidas</h1>
			<p class="opacity-70">
				Gestiona la allowlist de IPs del servidor <strong class="text-baltic-blue-700">{serverName}</strong>
			</p>
		</div>
		<div class="flex gap-2">
			<button class="btn btn-outline" onclick={() => (showImportModal = true)}>
				<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
				</svg>
				Importar
			</button>
			<button class="btn btn-primary" onclick={() => (showAddModal = true)}>
				<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
				</svg>
				Añadir IP
			</button>
		</div>
	</div>

	{#if !isActive}
		<InactiveBanner serverName={serverName} />
	{/if}

	{#if data.error}
		<div class="alert alert-error" role="alert">
			<svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
			</svg>
			<span>{data.error}</span>
		</div>
	{:else if data.ips.length === 0}
		<div class="alert" role="alert">
			<svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
			</svg>
			<span>No hay IPs configuradas. Añade la primera para empezar.</span>
		</div>
	{:else}
		<div class="card bg-base-100 shadow-xl">
			<div class="card-body p-0">
				<div class="overflow-x-auto">
					<table class="table table-zebra">
						<thead>
							<tr>
								<th>IP / CIDR</th>
								<th class="text-right">Acciones</th>
							</tr>
						</thead>
						<tbody>
							{#each data.ips as ip}
								<tr>
									<td class="font-mono text-sm">{ip}</td>
									<td class="text-right">
										<div class="flex justify-end gap-2">
											<button
												class="btn btn-xs btn-ghost"
												onclick={() => openReplaceModal(ip)}
												title="Reemplazar"
												disabled={!isActive}
											>
												<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
													<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
												</svg>
											</button>
											<button
												class="btn btn-xs btn-error btn-ghost"
												onclick={() => openDeleteModal(ip)}
												title="Eliminar"
												disabled={!isActive}
											>
												<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
													<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
												</svg>
											</button>
										</div>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</div>
		</div>
	{/if}

	<!-- Modal Añadir IP -->
	{#if showAddModal}
		<div class="modal modal-open">
			<div class="modal-box">
				<h3 class="font-bold text-lg">Añadir IP Permitida</h3>

				<div class="py-4 space-y-4">
					<div class="form-control">
						<label for="newIp" class="label">
							<span class="label-text">IP o CIDR *</span>
						</label>
						<input
							id="newIp"
							type="text"
							class="input input-bordered font-mono"
							bind:value={newIp}
							placeholder="ej: 192.168.1.100 o 192.168.1.0/24"
							disabled={isSubmitting}
						/>
						{#if validationError}
							<label class="label">
								<span class="label-text-alt text-error">{validationError}</span>
							</label>
						{:else}
							<label class="label">
								<span class="label-text-alt">Formato: IPv4, IPv6 o CIDR (ej: 192.168.1.0/24)</span>
							</label>
						{/if}
					</div>
				</div>

				<div class="modal-action">
					<button class="btn btn-ghost" onclick={() => (showAddModal = false)} disabled={isSubmitting}>
						Cancelar
					</button>
					<button
						class="btn btn-primary"
						onclick={handleAdd}
						disabled={isSubmitting || !newIp || !!validationError}
					>
						{#if isSubmitting}
							<span class="loading loading-spinner"></span>
						{/if}
						Añadir
					</button>
				</div>
			</div>
			<div class="modal-backdrop" onclick={() => (showAddModal = false)}></div>
		</div>
	{/if}

	<!-- Modal Reemplazar IP -->
	{#if showReplaceModal}
		<div class="modal modal-open">
			<div class="modal-box">
				<h3 class="font-bold text-lg">Reemplazar IP</h3>

				<div class="py-4 space-y-4">
					<div class="form-control">
						<label class="label">
							<span class="label-text">IP actual</span>
						</label>
						<input type="text" class="input input-bordered font-mono" value={replacingIp} disabled />
					</div>

					<div class="form-control">
						<label for="replaceIp" class="label">
							<span class="label-text">Nueva IP *</span>
						</label>
						<input
							id="replaceIp"
							type="text"
							class="input input-bordered font-mono"
							bind:value={replaceIpValue}
							placeholder="ej: 192.168.1.100 o 192.168.1.0/24"
							disabled={isSubmitting}
						/>
						{#if validationError}
							<label class="label">
								<span class="label-text-alt text-error">{validationError}</span>
							</label>
						{:else}
							<label class="label">
								<span class="label-text-alt">Formato: IPv4, IPv6 o CIDR (ej: 192.168.1.0/24)</span>
							</label>
						{/if}
					</div>
				</div>

				<div class="modal-action">
					<button class="btn btn-ghost" onclick={() => (showReplaceModal = false)} disabled={isSubmitting}>
						Cancelar
					</button>
					<button
						class="btn btn-primary"
						onclick={handleReplace}
						disabled={isSubmitting || !replaceIpValue || !!validationError}
					>
						{#if isSubmitting}
							<span class="loading loading-spinner"></span>
						{/if}
						Reemplazar
					</button>
				</div>
			</div>
			<div class="modal-backdrop" onclick={() => (showReplaceModal = false)}></div>
		</div>
	{/if}

	<!-- Modal Importar IPs -->
	{#if showImportModal}
		<div class="modal modal-open">
			<div class="modal-box max-w-2xl">
				<h3 class="font-bold text-lg">Importar IPs</h3>

				<div class="py-4 space-y-4">
					<div class="form-control">
						<label for="importText" class="label">
							<span class="label-text">Lista de IPs (una por línea)</span>
						</label>
						<textarea
							id="importText"
							class="textarea textarea-bordered font-mono h-64"
							bind:value={importText}
							placeholder="192.168.1.1&#10;192.168.1.2&#10;10.0.0.0/24&#10;..."
							disabled={isSubmitting}
						></textarea>
						<label class="label">
							<span class="label-text-alt">Una IP o CIDR por línea. Las líneas vacías se ignoran.</span>
						</label>
					</div>
				</div>

				<div class="modal-action">
					<button class="btn btn-ghost" onclick={() => (showImportModal = false)} disabled={isSubmitting}>
						Cancelar
					</button>
					<button
						class="btn btn-primary"
						onclick={handleImport}
						disabled={isSubmitting || !importText.trim()}
					>
						{#if isSubmitting}
							<span class="loading loading-spinner"></span>
						{/if}
						Importar
					</button>
				</div>
			</div>
			<div class="modal-backdrop" onclick={() => (showImportModal = false)}></div>
		</div>
	{/if}

	<!-- Modal Confirmar Eliminación -->
	<ConfirmModal
		open={showDeleteModal}
		title="Eliminar IP"
		message={`¿Estás seguro de que deseas eliminar la IP "${selectedIp}" de la allowlist?`}
		confirmText="Eliminar"
		cancelText="Cancelar"
		destructive={true}
		onConfirm={handleDelete}
		onCancel={() => (showDeleteModal = false)}
	/>
</div>
