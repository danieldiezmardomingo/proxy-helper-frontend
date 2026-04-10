<script lang="ts">
	import type { ActionData, PageData } from './$types';
	import { selectedServer } from '$lib/stores';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import InactiveBanner from '$lib/components/banners/InactiveBanner.svelte';
	import ConfirmModal from '$lib/components/modals/ConfirmModal.svelte';
	import { validateDomain } from '$lib/utils/validation';

	interface Props {
		data: PageData;
		form: ActionData;
	}

	let { data, form }: Props = $props();

	let showAddModal = $state(false);
	let showReplaceModal = $state(false);
	let showImportModal = $state(false);
	let showDeleteModal = $state(false);
	let selectedDomain = $state<string>('');
	let replacingDomain = $state<string>('');
	let isSubmitting = $state(false);

	// Form state
	let newDomain = $state('');
	let replaceDomainValue = $state('');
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

	function normalizeDomain(value: string): string {
		return value.toLowerCase().trim();
	}

	function validateDomainInput(value: string): boolean {
		validationError = null;

		if (!value || value.trim() === '') {
			validationError = 'El dominio es obligatorio';
			return false;
		}

		const normalized = normalizeDomain(value);
		const validation = validateDomain(normalized);

		if (!validation.valid) {
			validationError = validation.message || 'Formato de dominio inválido';
			return false;
		}

		return true;
	}

	async function handleAdd() {
		if (!validateDomainInput(newDomain)) {
			return;
		}

		isSubmitting = true;

		try {
			const formData = new FormData();
			formData.append('serverId', data.serverId!);
			formData.append('value', newDomain); // El servidor normaliza a minúsculas
			formData.append('_action', 'addDomain');

			const response = await fetch('/dominios', {
				method: 'POST',
				body: formData
			});

			if (response.ok) {
				showAddModal = false;
				newDomain = '';
				validationError = null;
				// Recargar la página
				window.location.reload();
			} else {
				const errorData = await response.json();
				alert(errorData.error || 'Error al añadir dominio');
			}
		} catch (error) {
			alert('Error al añadir dominio');
		} finally {
			isSubmitting = false;
		}
	}

	async function handleReplace() {
		if (!validateDomainInput(replaceDomainValue)) {
			return;
		}

		isSubmitting = true;

		try {
			const formData = new FormData();
			formData.append('serverId', data.serverId!);
			formData.append('oldValue', replacingDomain);
			formData.append('newValue', replaceDomainValue); // El servidor normaliza a minúsculas
			formData.append('_action', 'replaceDomain');

			const response = await fetch('/dominios', {
				method: 'POST',
				body: formData
			});

			if (response.ok) {
				showReplaceModal = false;
				replaceDomainValue = '';
				replacingDomain = '';
				validationError = null;
				// Recargar la página
				window.location.reload();
			} else {
				const errorData = await response.json();
				alert(errorData.error || 'Error al reemplazar dominio');
			}
		} catch (error) {
			alert('Error al reemplazar dominio');
		} finally {
			isSubmitting = false;
		}
	}

	async function handleDelete() {
		isSubmitting = true;

		try {
			const formData = new FormData();
			formData.append('serverId', data.serverId!);
			formData.append('value', selectedDomain);
			formData.append('_action', 'deleteDomain');

			const response = await fetch('/dominios', {
				method: 'POST',
				body: formData
			});

			if (response.ok) {
				showDeleteModal = false;
				selectedDomain = '';
				// Recargar la página
				window.location.reload();
			} else {
				const errorData = await response.json();
				alert(errorData.error || 'Error al eliminar dominio');
			}
		} catch (error) {
			alert('Error al eliminar dominio');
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
			alert('No hay dominios para importar');
			return;
		}

		isSubmitting = true;

		try {
			const formData = new FormData();
			formData.append('serverId', data.serverId!);
			formData.append('values', importText);
			formData.append('_action', 'importDomains');

			const response = await fetch('/dominios', {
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
				alert(errorData.error || 'Error al importar dominios');
			}
		} catch (error) {
			alert('Error al importar dominios');
		} finally {
			isSubmitting = false;
		}
	}

	function openReplaceModal(domain: string) {
		replacingDomain = domain;
		replaceDomainValue = '';
		validationError = null;
		showReplaceModal = true;
	}

	function openDeleteModal(domain: string) {
		selectedDomain = domain;
		showDeleteModal = true;
	}
</script>

<div class="space-y-6">
	<div class="flex justify-between items-center">
		<div>
			<h1 class="text-3xl font-bold">Dominios Permitidos</h1>
			<p class="opacity-70">
				Gestiona la allowlist de dominios del servidor <strong class="text-baltic-blue-700">{serverName}</strong>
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
				Añadir Dominio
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
	{:else if data.domains.length === 0}
		<div class="alert" role="alert">
			<svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
			</svg>
			<span>No hay dominios configurados. Añade el primero para empezar.</span>
		</div>
	{:else}
		<div class="card bg-base-100 shadow-xl">
			<div class="card-body p-0">
				<div class="overflow-x-auto">
					<table class="table table-zebra">
						<thead>
							<tr>
								<th>Dominio</th>
								<th class="text-right">Acciones</th>
							</tr>
						</thead>
						<tbody>
							{#each data.domains as domain}
								<tr>
									<td class="font-mono text-sm">{domain}</td>
									<td class="text-right">
										<div class="flex justify-end gap-2">
											<button
												class="btn btn-xs btn-ghost"
												onclick={() => openReplaceModal(domain)}
												title="Reemplazar"
												disabled={!isActive}
											>
												<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
													<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
												</svg>
											</button>
											<button
												class="btn btn-xs btn-error btn-ghost"
												onclick={() => openDeleteModal(domain)}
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

	<!-- Modal Añadir Dominio -->
	{#if showAddModal}
		<div class="modal modal-open">
			<div class="modal-box">
				<h3 class="font-bold text-lg">Añadir Dominio Permitido</h3>

				<div class="py-4 space-y-4">
					<div class="form-control">
						<label for="newDomain" class="label">
							<span class="label-text">Dominio *</span>
						</label>
						<input
							id="newDomain"
							type="text"
							class="input input-bordered font-mono"
							bind:value={newDomain}
							placeholder="ej: example.com o sub.example.com"
							disabled={isSubmitting}
						/>
						<label class="label">
							<span class="label-text-alt">Se normalizará a minúsculas automáticamente</span>
						</label>
						{#if validationError}
							<label class="label">
								<span class="label-text-alt text-error">{validationError}</span>
							</label>
						{/if}
					</div>

					<!-- Ayuda visual de formato -->
					<div class="alert alert-info" role="alert">
						<svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
						</svg>
						<div>
							<h4 class="font-bold text-sm">Formato válido</h4>
							<ul class="text-xs space-y-1 mt-1">
								<li>• Dominio simple: <code>example.com</code></li>
								<li>• Subdominio: <code>sub.example.com</code></li>
								<li>• Solo letras, números, guiones y puntos</li>
								<li>• Se normalizará a minúsculas automáticamente</li>
							</ul>
						</div>
					</div>
				</div>

				<div class="modal-action">
					<button class="btn btn-ghost" onclick={() => (showAddModal = false)} disabled={isSubmitting}>
						Cancelar
					</button>
					<button
						class="btn btn-primary"
						onclick={handleAdd}
						disabled={isSubmitting || !newDomain || !!validationError}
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

	<!-- Modal Reemplazar Dominio -->
	{#if showReplaceModal}
		<div class="modal modal-open">
			<div class="modal-box">
				<h3 class="font-bold text-lg">Reemplazar Dominio</h3>

				<div class="py-4 space-y-4">
					<div class="form-control">
						<label class="label">
							<span class="label-text">Dominio actual</span>
						</label>
						<input type="text" class="input input-bordered font-mono" value={replacingDomain} disabled />
					</div>

					<div class="form-control">
						<label for="replaceDomain" class="label">
							<span class="label-text">Nuevo dominio *</span>
						</label>
						<input
							id="replaceDomain"
							type="text"
							class="input input-bordered font-mono"
							bind:value={replaceDomainValue}
							placeholder="ej: example.com o sub.example.com"
							disabled={isSubmitting}
						/>
						<label class="label">
							<span class="label-text-alt">Se normalizará a minúsculas automáticamente</span>
						</label>
						{#if validationError}
							<label class="label">
								<span class="label-text-alt text-error">{validationError}</span>
							</label>
						{/if}
					</div>

					<!-- Ayuda visual de formato -->
					<div class="alert alert-info" role="alert">
						<svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
						</svg>
						<div>
							<h4 class="font-bold text-sm">Formato válido</h4>
							<ul class="text-xs space-y-1 mt-1">
								<li>• Dominio simple: <code>example.com</code></li>
								<li>• Subdominio: <code>sub.example.com</code></li>
								<li>• Solo letras, números, guiones y puntos</li>
								<li>• Se normalizará a minúsculas automáticamente</li>
							</ul>
						</div>
					</div>
				</div>

				<div class="modal-action">
					<button class="btn btn-ghost" onclick={() => (showReplaceModal = false)} disabled={isSubmitting}>
						Cancelar
					</button>
					<button
						class="btn btn-primary"
						onclick={handleReplace}
						disabled={isSubmitting || !replaceDomainValue || !!validationError}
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

	<!-- Modal Importar Dominios -->
	{#if showImportModal}
		<div class="modal modal-open">
			<div class="modal-box max-w-2xl">
				<h3 class="font-bold text-lg">Importar Dominios</h3>

				<div class="py-4 space-y-4">
					<div class="form-control">
						<label for="importText" class="label">
							<span class="label-text">Lista de dominios (uno por línea)</span>
						</label>
						<textarea
							id="importText"
							class="textarea textarea-bordered font-mono h-64"
							bind:value={importText}
							placeholder="example.com&#10;sub.example.com&#10;another.com&#10;..."
							disabled={isSubmitting}
						></textarea>
						<label class="label">
							<span class="label-text-alt">Un dominio por línea. Las líneas vacías se ignoran. Se normalizarán a minúsculas.</span>
						</label>
					</div>

					<!-- Ayuda visual de formato -->
					<div class="alert alert-info" role="alert">
						<svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
						</svg>
						<div>
							<h4 class="font-bold text-sm">Ejemplo de formato</h4>
							<pre class="text-xs mt-1 bg-base-200 p-2 rounded">example.com
sub.example.com
api.example.com
*.example.com</pre>
						</div>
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
		title="Eliminar Dominio"
		message={`¿Estás seguro de que deseas eliminar el dominio "${selectedDomain}" de la allowlist?`}
		confirmText="Eliminar"
		cancelText="Cancelar"
		destructive={true}
		onConfirm={handleDelete}
		onCancel={() => (showDeleteModal = false)}
	/>
</div>
