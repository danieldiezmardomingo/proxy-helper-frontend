<script lang="ts">
	import type { ActionData, PageData } from './$types';
	import { selectedServer } from '$lib/stores';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import InactiveBanner from '$lib/components/banners/InactiveBanner.svelte';
	import ConfirmModal from '$lib/components/modals/ConfirmModal.svelte';
	import TechnicalDetailModal from '$lib/components/modals/TechnicalDetailModal.svelte';

	interface Props {
		data: PageData;
		form: ActionData;
	}

	let { data, form }: Props = $props();

	let selectedResourceType = $state(data.resourceType);
	let showConfirmRestore = $state(false);
	let selectedBackup: BackupDto | null = $state(null);
	let showTechnicalModal = $state(false);
	let technicalResult: CommandExecutionResult | null = $state(null);
	let isProcessing = $state(false);

	onMount(() => {
		// Si no hay servidor activo, redirigir a servidores
		if (!data.activeServerId && data.servers.length > 0) {
			goto('/servidores?error=select');
		}

		// Manejar resultado de la acción
		if (form?.success) {
			// Recargar la página para actualizar los datos
			window.location.reload();
		}
	});

	const currentServer = $derived($selectedServer);
	const serverName = $derived(data.activeServerName || currentServer?.name || '');
	const isActive = $derived(data.isActive ?? currentServer?.isActive ?? true);

	type BackupDto = {
		id: string;
		serverId: string;
		resourceType: string;
		originalRemotePath: string;
		createdAt: string;
		createdByApiKey: string;
		clientIp: string;
		fileHash: string;
		fileSizeBytes: number;
	};

	type CommandExecutionResult = {
		success: boolean;
		stdout?: string;
		stderr?: string;
		exitCode?: number;
		error?: string;
	};

	const resourceTypes = [
		{ value: 'allowed_ips', label: 'IPs Permitidas' },
		{ value: 'domains', label: 'Dominios Permitidos' },
		{ value: 'passwd', label: 'Passwords de Usuarios' }
	];

	const resourceTypeLabels: Record<string, string> = {
		allowed_ips: 'IPs Permitidas',
		domains: 'Dominios Permitidos',
		passwd: 'Passwords de Usuarios'
	};

	function handleResourceTypeChange(event: Event) {
		const select = event.target as HTMLSelectElement;
		selectedResourceType = select.value as 'allowed_ips' | 'domains' | 'passwd';
		// Redirigir con el nuevo tipo de recurso
		window.location.href = `/backups?resourceType=${selectedResourceType}`;
	}

	function handleRestore(backup: BackupDto) {
		selectedBackup = backup;
		showConfirmRestore = true;
	}

	async function confirmRestore() {
		if (!selectedBackup) return;

		showConfirmRestore = false;
		isProcessing = true;

		// Crear y enviar formulario programáticamente
		const formData = new FormData();
		formData.append('serverId', data.activeServerId || '');
		formData.append('backupId', selectedBackup.id);

		try {
			const response = await fetch('?/restoreBackup', {
				method: 'POST',
				body: formData
			});

			if (response.ok) {
				window.location.reload();
			} else {
				const result = await response.json();
				// Mostrar error
				technicalResult = {
					success: false,
					error: result.error || 'Error al restaurar backup'
				};
				showTechnicalModal = true;
				isProcessing = false;
			}
		} catch (error) {
			technicalResult = {
				success: false,
				error: 'Error de conexión al restaurar backup'
			};
			showTechnicalModal = true;
			isProcessing = false;
		}
	}

	function cancelRestore() {
		showConfirmRestore = false;
		selectedBackup = null;
	}

	function closeTechnicalModal() {
		showTechnicalModal = false;
		technicalResult = null;
	}

	function formatFileSize(bytes: number): string {
		if (bytes === 0) return '0 Bytes';
		const k = 1024;
		const sizes = ['Bytes', 'KB', 'MB', 'GB'];
		const i = Math.floor(Math.log(bytes) / Math.log(k));
		return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
	}

	function formatDate(timestamp: string): string {
		return new Date(timestamp).toLocaleString('es-ES', {
			dateStyle: 'short',
			timeStyle: 'short'
		});
	}

	function formatHash(hash: string): string {
		return hash.substring(0, 12) + '...';
	}

	// Error handling
	const hasError = $derived(form?.error && !form?.success);
	const errorMessage = $derived(form?.error);
</script>

<div class="space-y-6">
	<div>
		<h1 class="text-3xl font-bold">Backups del Servidor</h1>
		<p class="opacity-70">
			Gestiona los backups del servidor <strong class="text-baltic-blue-700">{serverName}</strong>
		</p>
	</div>

	{#if !isActive}
		<InactiveBanner serverName={serverName} />
	{:else if hasError}
		<div class="alert alert-error" role="alert">
			<svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
			</svg>
			<span>{errorMessage}</span>
		</div>
	{/if}

	<div class="card bg-base-100 shadow-xl">
		<div class="card-body">
			<h3 class="card-title text-xl mb-6">Filtrar por Recurso</h3>

			<div class="form-control max-w-xs">
				<label for="resourceType" class="label">
					<span class="label-text">Tipo de recurso</span>
				</label>
				<select
					id="resourceType"
					class="select select-bordered"
					bind:value={selectedResourceType}
					onchange={handleResourceTypeChange}
					disabled={isProcessing}
				>
					{#each resourceTypes as type}
						<option value={type.value}>{type.label}</option>
					{/each}
				</select>
			</div>
		</div>
	</div>

	<div class="card bg-base-100 shadow-xl">
		<div class="card-body">
			<h3 class="card-title text-xl mb-4">
				Backups de {resourceTypeLabels[selectedResourceType]}
			</h3>

			{#if data.backups.length === 0}
				<div class="alert alert-info">
					<svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
					</svg>
					<span>
						No hay backups para <strong>{resourceTypeLabels[selectedResourceType]}</strong>. Los backups se crean automáticamente al modificar datos.
					</span>
				</div>
			{:else}
				<div class="overflow-x-auto">
					<table class="table">
						<thead>
							<tr>
								<th>Fecha</th>
								<th>Recurso</th>
								<th>Hash</th>
								<th>Tamaño</th>
								<th>Creado por</th>
								<th>IP Cliente</th>
								<th>Acciones</th>
							</tr>
						</thead>
						<tbody>
							{#each data.backups as backup}
								<tr>
									<td>{formatDate(backup.createdAt)}</td>
									<td>
										<span class="badge badge-ghost">{resourceTypeLabels[backup.resourceType]}</span>
									</td>
									<td>
										<code class="font-mono text-xs">{formatHash(backup.fileHash)}</code>
									</td>
									<td>{formatFileSize(backup.fileSizeBytes)}</td>
									<td>
										<div class="text-xs">
											<div>API Key</div>
											<div class="opacity-50">{backup.createdByApiKey.substring(0, 8)}...</div>
										</div>
									</td>
									<td>{backup.clientIp}</td>
									<td>
										<button
											class="btn btn-outline btn-sm"
											onclick={() => handleRestore(backup)}
											disabled={isProcessing || !isActive}
										>
											Restaurar
										</button>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</div>
	</div>

	<!-- Información -->
	<div class="card bg-base-100 shadow-xl">
		<div class="card-body">
			<h3 class="card-title text-xl mb-4">Información</h3>

			<div class="space-y-4 text-sm">
				<div>
					<h4 class="font-semibold mb-2">¿Cuándo se crean backups?</h4>
					<p class="opacity-70">
						Los backups se crean automáticamente cada vez que se modifican datos de IPs permitidas, dominios permitidos o
						usuarios de proxy.
					</p>
				</div>

				<div>
					<h4 class="font-semibold mb-2">Restauración</h4>
					<p class="opacity-70">
						Al restaurar un backup, se reemplaza completamente el contenido actual del fichero con el contenido del backup.
						Esta acción no se puede deshacer.
					</p>
				</div>

				<div>
					<h4 class="font-semibold mb-2">Hash SHA256</h4>
					<p class="opacity-70">
						Cada backup tiene un hash SHA256 que garantiza la integridad del contenido. El hash completo se muestra al
						restaurar.
					</p>
				</div>

				<div class="alert alert-warning" role="alert">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="stroke-current shrink-0 h-6 w-6"
						fill="none"
						viewBox="0 0 24 24"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
						/>
					</svg>
					<span
						>La restauración reemplazará el fichero actual. Asegúrate de hacer un backup manual antes de restaurar si necesitas
						conservar los cambios actuales.</span
					>
				</div>
			</div>
		</div>
	</div>
</div>

{#if showConfirmRestore && selectedBackup}
	<ConfirmModal
		open={showConfirmRestore}
		title="Restaurar Backup"
		message={`¿Estás seguro de que quieres restaurar el backup del ${formatDate(selectedBackup.createdAt)}?`}
		confirmText="Restaurar"
		cancelText="Cancelar"
		destructive={true}
		onConfirm={confirmRestore}
		onCancel={cancelRestore}
	>
		<div class="py-4">
			<strong>Detalles del backup:</strong>
			<ul class="list-disc list-inside mt-2">
				<li>Recurso: {resourceTypeLabels[selectedBackup.resourceType]}</li>
				<li>Hash: <code class="font-mono text-xs">{selectedBackup.fileHash}</code></li>
				<li>Tamaño: {formatFileSize(selectedBackup.fileSizeBytes)}</li>
			</ul>

			<strong class="text-error">⚠️ Esta acción reemplazará completamente el contenido actual del fichero.</strong>
		</div>
	</ConfirmModal>
{/if}

{#if showTechnicalModal && technicalResult}
	<TechnicalDetailModal result={technicalResult} onClose={closeTechnicalModal} />
{/if}
