<script lang="ts">
	import type { ActionData, PageData } from './$types';
	import { selectedServer } from '$lib/stores';
	import { goto } from '$app/navigation';
	import SystemStatusBadge from '$lib/components/health/SystemStatusBadge.svelte';
	import StatusBadge from '$lib/components/health/StatusBadge.svelte';
	import ConfirmModal from '$lib/components/modals/ConfirmModal.svelte';
	import TechnicalDetailModal from '$lib/components/modals/TechnicalDetailModal.svelte';

	interface Props {
		data: PageData;
		form: ActionData;
	}

	let { data, form }: Props = $props();

	let showConfirmReconfigure = $state(false);
	let showTechnicalModal = $state(false);
	let technicalResult: CommandExecutionResult | null = $state(null);
	let isProcessing = $state(false);

	const currentServer = $derived($selectedServer);

	type SystemStatus = {
		status: 'ok' | 'warning' | 'error';
		version: string;
		uptime: number;
		database: 'ok' | 'warning' | 'error';
		timestamp: string;
	};

	type ServerStatus = {
		ssh: boolean;
		allowedIpsFile: boolean;
		domainsFile: boolean;
		passwdFile: boolean;
		squidPort: boolean;
		status: 'ok' | 'warning' | 'error';
		messages: string[];
	};

	const systemStatus = $derived(data.systemStatus as SystemStatus | null);
	const serverStatus = $derived(data.serverStatus as ServerStatus | null);
	const serverName = $derived(data.activeServerName || currentServer?.name || 'Sin servidor');

	// Redirigir a servidores si no hay servidor activo
	const shouldRedirect = $derived(!data.activeServerId && data.servers.length > 0);

	// Ejecutar redirección de forma reactiva
	$effect(() => {
		if (shouldRedirect) {
			goto('/servidores?error=select');
		}
	});

	// Mostrar resultado de operación si existe
	$effect(() => {
		// El resultado viene del form tras una acción POST
		// Se maneja en el lado servidor y se redirige con el resultado
	});

	// Formatear uptime
	const formatUptime = (seconds: number) => {
		if (seconds < 60) return `${seconds}s`;
		if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
		if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
		return `${Math.floor(seconds / 86400)}d`;
	};

	// Formatear timestamp relativo en español
	const formatRelativeTime = (timestamp: string) => {
		const now = Date.now();
		const date = new Date(timestamp).getTime();
		const diff = Math.floor((now - date) / 1000); // segundos

		if (diff < 60) return 'hace un momento';
		if (diff < 3600) return `hace ${Math.floor(diff / 60)} min`;
		if (diff < 86400) return `hace ${Math.floor(diff / 3600)} h`;
		if (diff < 604800) return `hace ${Math.floor(diff / 86400)} días`;
		return new Date(timestamp).toLocaleDateString('es-ES');
	};

	// Mapear boolean a StatusBadge status
	const boolToStatus = (value: boolean | null | undefined): 'online' | 'offline' | 'unknown' => {
		if (value === null || value === undefined) return 'unknown';
		return value ? 'online' : 'offline';
	};

	function handleValidateSquid() {
		isProcessing = true;
	}

	function handleReconfigureSquid() {
		showConfirmReconfigure = true;
	}

	function confirmReconfigure() {
		showConfirmReconfigure = false;
		isProcessing = true;
	}

	function cancelReconfigure() {
		showConfirmReconfigure = false;
	}

	function closeTechnicalModal() {
		showTechnicalModal = false;
		technicalResult = null;
	}

	type CommandExecutionResult = {
		success: boolean;
		stdout?: string;
		stderr?: string;
		exitCode?: number;
		error?: string;
	};
</script>

<div class="space-y-6">
	<div>
		<h1 class="text-3xl font-bold">Estado del Sistema</h1>
		<p class="opacity-70">Diagnóstico del sistema global y del servidor activo</p>
	</div>

	<!-- Estado Global -->
	<div class="card bg-base-100 shadow-xl">
		<div class="card-body">
			<h3 class="card-title text-xl mb-4">Estado Global</h3>

			{#if systemStatus}
				<div class="space-y-4">
					<!-- Estado General -->
					<div class="flex items-center justify-between py-3 border-b border-base-300">
						<span class="font-medium">Estado General</span>
						<SystemStatusBadge status={systemStatus.status} size="md" />
					</div>

					<!-- Versión -->
					<div class="flex items-center justify-between py-3 border-b border-base-300">
						<span class="font-medium">Versión</span>
						<span class="font-mono text-sm opacity-70">{systemStatus.version}</span>
					</div>

					<!-- Uptime -->
					<div class="flex items-center justify-between py-3 border-b border-base-300">
						<span class="font-medium">Tiempo en ejecución</span>
						<span class="font-mono text-sm opacity-70">{formatUptime(systemStatus.uptime)}</span>
					</div>

					<!-- Base de datos -->
					<div class="flex items-center justify-between py-3 border-b border-base-300">
						<span class="font-medium">Base de datos</span>
						<SystemStatusBadge status={systemStatus.database} size="sm" />
					</div>

					<!-- Timestamp -->
					<div class="flex items-center justify-between py-3">
						<span class="font-medium">Última actualización</span>
						<span class="text-sm opacity-70">
							{systemStatus.timestamp ? formatRelativeTime(systemStatus.timestamp) : 'N/A'}
						</span>
					</div>
				</div>
			{:else}
				<div class="alert alert-warning">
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
					<span>No se pudo obtener el estado del sistema. El backend puede estar inaccesible.</span>
				</div>
			{/if}
		</div>
	</div>

	<!-- Estado del Servidor -->
	<div class="card bg-base-100 shadow-xl">
		<div class="card-body">
			<h3 class="card-title text-xl mb-4">Estado del Servidor: {serverName}</h3>

			{#if serverStatus}
				<div class="space-y-4">
					<!-- Estado General del Servidor -->
					<div class="flex items-center justify-between py-3 border-b border-base-300">
						<span class="font-medium">Estado General</span>
						<SystemStatusBadge status={serverStatus.status} size="md" />
					</div>

					<!-- SSH -->
					<div class="flex items-center justify-between py-3 border-b border-base-300">
						<span class="font-medium">Conexión SSH</span>
						<StatusBadge status={boolToStatus(serverStatus.ssh)} size="sm" />
					</div>

					<!-- Fichero de IPs permitidas -->
					<div class="flex items-center justify-between py-3 border-b border-base-300">
						<span class="font-medium">Fichero de IPs permitidas</span>
						<StatusBadge status={boolToStatus(serverStatus.allowedIpsFile)} size="sm" />
					</div>

					<!-- Fichero de dominios -->
					<div class="flex items-center justify-between py-3 border-b border-base-300">
						<span class="font-medium">Fichero de dominios</span>
						<StatusBadge status={boolToStatus(serverStatus.domainsFile)} size="sm" />
					</div>

					<!-- Fichero de passwords -->
					<div class="flex items-center justify-between py-3 border-b border-base-300">
						<span class="font-medium">Fichero de passwords</span>
						<StatusBadge status={boolToStatus(serverStatus.passwdFile)} size="sm" />
					</div>

					<!-- Puerto Squid -->
					<div class="flex items-center justify-between py-3 border-b border-base-300">
						<span class="font-medium">Puerto Squid</span>
						<StatusBadge status={boolToStatus(serverStatus.squidPort)} size="sm" />
					</div>

					<!-- Mensajes -->
					{#if serverStatus.messages && serverStatus.messages.length > 0}
						<div class="mt-4">
							<h4 class="font-medium mb-2">Mensajes</h4>
							<div class="space-y-2">
								{#each serverStatus.messages as message}
									<div class="alert alert-info text-sm">
										<svg
											xmlns="http://www.w3.org/2000/svg"
											class="stroke-current shrink-0 h-5 w-5"
											fill="none"
											viewBox="0 0 24 24"
										>
											<path
												stroke-linecap="round"
												stroke-linejoin="round"
												stroke-width="2"
												d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
											/>
										</svg>
										<span>{message}</span>
									</div>
								{/each}
							</div>
						</div>
					{/if}
				</div>
			{:else}
				<div class="alert alert-warning">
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
					<span>No hay servidor activo o no se pudo obtener su estado.</span>
				</div>
			{/if}

			<!-- Botones de acción -->
			<div class="card-actions justify-end mt-4">
				{#if data.activeServerId}
					<form method="POST" action="/resumen?/validateSquid" class="inline">
						<input type="hidden" name="serverId" value={data.activeServerId} />
						<button
							type="submit"
							class="btn btn-outline btn-primary"
							disabled={isProcessing}
							onclick={handleValidateSquid}
						>
							{#if isProcessing}
								<span class="loading loading-spinner"></span>
								Validando...
							{:else}
								Validar Squid
							{/if}
						</button>
					</form>

					<button
						class="btn btn-outline btn-warning"
						disabled={isProcessing}
						onclick={handleReconfigureSquid}
					>
						Reconfigurar Squid
					</button>
				{:else}
					<button class="btn btn-outline btn-primary" disabled title="No hay servidor activo">
						Validar Squid
					</button>
					<button class="btn btn-outline btn-warning" disabled title="No hay servidor activo">
						Reconfigurar Squid
					</button>
				{/if}
			</div>
		</div>
	</div>
</div>

{#if showConfirmReconfigure && data.activeServerId}
	<ConfirmModal
		open={showConfirmReconfigure}
		title="Reconfigurar Squid"
		message="¿Estás seguro de que quieres reconfigurar Squid en el servidor {serverName}?
		Esta acción aplicará los cambios de configuración y puede afectar el servicio del proxy."
		confirmText="Reconfigurar"
		cancelText="Cancelar"
		onConfirm={confirmReconfigure}
		onCancel={cancelReconfigure}
	/>
{/if}

{#if showTechnicalModal && technicalResult}
	<TechnicalDetailModal result={technicalResult} onClose={closeTechnicalModal} />
{/if}
