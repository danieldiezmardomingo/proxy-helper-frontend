<script lang="ts">
	import type { ActionData, PageData } from './$types';
	import { selectedServer } from '$lib/stores';
	import { onMount } from 'svelte';
	import StatusBadge from '$lib/components/health/StatusBadge.svelte';
	import ConfirmModal from '$lib/components/modals/ConfirmModal.svelte';
	import TechnicalDetailModal from '$lib/components/modals/TechnicalDetailModal.svelte';
	import type { ServerStatusDto } from '$lib/types/api';

	interface Props {
		data: PageData;
		form: ActionData;
	}

	let { data, form }: Props = $props();

	let showConfirmReconfigure = $state(false);
	let showTechnicalModal = $state(false);
	let technicalResult: CommandExecutionResult | null = $state(null);
	let isProcessing = $state(false);

	onMount(() => {
		// Si hay servidores y no hay ninguno seleccionado, seleccionar el primero
		if (data.server && !$selectedServer) {
			selectedServer.set(data.server);
		}
	});

	const currentServer = $derived($selectedServer || data.server);
	const serverStatus = $derived(data.serverStatus);

	function getStatusChecks(status: ServerStatusDto | null) {
		if (!status) return [];

		return [
			{ label: 'SSH', ok: status.ssh },
			{ label: 'Archivo IPs', ok: status.allowedIpsFile },
			{ label: 'Archivo Dominios', ok: status.domainsFile },
			{ label: 'Archivo Passwords', ok: status.passwdFile },
			{ label: 'Puerto Squid', ok: status.squidPort }
		];
	}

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
	<div class="card bg-base-100 shadow-xl">
		<div class="card-body">
			<h2 class="card-title text-2xl mb-4">Bienvenido, {data.session.username}!</h2>

			{#if currentServer}
				<div class="alert alert-success">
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
							d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
						/>
					</svg>
					<span>
						Servidor activo: <strong>{currentServer.name}</strong> ({currentServer.host})
					</span>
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
					<span>No hay servidor seleccionado. Selecciona uno del menú superior.</span>
				</div>
			{/if}
		</div>
	</div>

	{#if currentServer}
		<div class="grid grid-cols-1 md:grid-cols-3 gap-6">
			<div class="card bg-base-100 shadow-xl">
				<div class="card-body">
					<h3 class="card-title">Servidores</h3>
					<div class="text-4xl font-bold">{data.servers.length}</div>
					<p class="text-sm opacity-70">Total configurados</p>
				</div>
			</div>

			<div class="card bg-base-100 shadow-xl">
				<div class="card-body">
					<h3 class="card-title">IPs Permitidas</h3>
					<div class="text-4xl font-bold">{data.ipCount}</div>
					<p class="text-sm opacity-70">Del servidor activo</p>
				</div>
			</div>

			<div class="card bg-base-100 shadow-xl">
				<div class="card-body">
					<h3 class="card-title">Dominios Permitidos</h3>
					<div class="text-4xl font-bold">{data.domainCount}</div>
					<p class="text-sm opacity-70">Del servidor activo</p>
				</div>
			</div>
		</div>

		<div class="card bg-base-100 shadow-xl">
			<div class="card-body">
				<h3 class="card-title text-xl mb-4">Estado del Servidor</h3>

				<div class="flex items-center gap-4 mb-4">
					<span class="font-semibold">Estado:</span>
					<StatusBadge status={currentServer.status} />
					{#if !currentServer.isActive}
						<span class="badge badge-warning">Inactivo</span>
					{/if}
				</div>

				{#if serverStatus}
					<div class="grid grid-cols-2 md:grid-cols-3 gap-4">
						{#each getStatusChecks(serverStatus) as check}
							<div class="flex items-center gap-2">
								{#if check.ok}
									<svg
										xmlns="http://www.w3.org/2000/svg"
										class="h-5 w-5 text-success"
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
								{:else}
									<svg
										xmlns="http://www.w3.org/2000/svg"
										class="h-5 w-5 text-error"
										fill="none"
										viewBox="0 0 24 24"
										stroke="currentColor"
									>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width="2"
											d="M6 18L18 6M6 6l12 12"
										/>
									</svg>
								{/if}
								<span class="text-sm">{check.label}</span>
							</div>
						{/each}
					</div>

					{#if serverStatus.messages.length > 0}
						<div class="mt-4">
							<h4 class="font-semibold mb-2">Mensajes:</h4>
							<ul class="list-disc list-inside text-sm opacity-70 space-y-1">
								{#each serverStatus.messages as message}
									<li>{message}</li>
								{/each}
							</ul>
						</div>
					{/if}
				{:else}
					<p class="text-sm opacity-70">No hay información de estado disponible</p>
				{/if}

				<!-- Botones de Squid -->
				<div class="divider"></div>
				<h4 class="font-semibold mb-2">Operaciones de Squid</h4>
				<div class="flex flex-wrap gap-2">
					<form method="POST" action="?/validateSquid" class="inline">
						<input type="hidden" name="serverId" value={currentServer.id} />
						<button
							type="submit"
							class="btn btn-outline btn-primary"
							disabled={isProcessing || !currentServer.isActive}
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
						disabled={isProcessing || !currentServer.isActive}
						onclick={handleReconfigureSquid}
					>
						Reconfigurar Squid
					</button>
				</div>
			</div>
		</div>

		<div class="card bg-base-100 shadow-xl">
			<div class="card-body">
				<h3 class="card-title">Accesos Rápidos</h3>
				<div class="flex flex-wrap gap-4">
					<a href="/servidores" class="btn btn-outline">Gestionar Servidores</a>
					<a href="/ips" class="btn btn-outline">IPs Permitidas</a>
					<a href="/dominios" class="btn btn-outline">Dominios Permitidos</a>
					<a href="/usuarios" class="btn btn-outline">Usuarios</a>
					<a href="/estado" class="btn btn-outline">Estado del Sistema</a>
				</div>
			</div>
		</div>
	{/if}
</div>

{#if showConfirmReconfigure}
	<ConfirmModal
		open={showConfirmReconfigure}
		title="Reconfigurar Squid"
		message="¿Estás seguro de que quieres reconfigurar Squid en el servidor {currentServer?.name || ''}?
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
