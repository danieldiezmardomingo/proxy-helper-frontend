<script lang="ts">
	import type { PageData } from './$types';
	import { selectedServer } from '$lib/stores';
	import Pagination from '$lib/components/datatable/Pagination.svelte';
	import AuditEventDetailModal from '$lib/components/modals/AuditEventDetailModal.svelte';
	import type { AuditEventDto } from '$lib/types/api';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();

	let selectedEvent: AuditEventDto | null = $state(null);
	let showDetailModal = $state(false);

	const currentServer = $derived($selectedServer);

	function showEventDetail(event: AuditEventDto) {
		selectedEvent = event;
		showDetailModal = true;
	}

	function closeDetailModal() {
		showDetailModal = false;
		selectedEvent = null;
	}

	function formatDate(timestamp: string): string {
		return new Date(timestamp).toLocaleString('es-ES', {
			dateStyle: 'short',
			timeStyle: 'short'
		});
	}

	function getResultBadgeClass(result: string): string {
		switch (result) {
			case 'success':
				return 'badge-success';
			case 'failure':
			case 'error':
				return 'badge-error';
			default:
				return 'badge-ghost';
		}
	}

	function getResultLabel(result: string): string {
		switch (result) {
			case 'success':
				return 'Éxito';
			case 'failure':
			case 'error':
				return 'Error';
			default:
				return 'Desconocido';
		}
	}

	// Función para cambiar de página
	function goToPage(page: number) {
		const url = new URL(window.location.href);
		url.searchParams.set('page', page.toString());
		window.location.href = url.toString();
	}

	// Función para cambiar el tamaño de página
	function changePageSize(size: number) {
		const url = new URL(window.location.href);
		url.searchParams.set('page', '1'); // Resetear a página 1
		url.searchParams.set('pageSize', size.toString());
		window.location.href = url.toString();
	}

	// Función para limpiar filtros
	function clearFilters() {
		const url = new URL(window.location.href);
		url.searchParams.delete('serverId');
		url.searchParams.delete('action');
		url.searchParams.delete('result');
		url.searchParams.delete('from');
		url.searchParams.delete('to');
		url.searchParams.delete('apiKeyName');
		url.searchParams.set('page', '1');
		window.location.href = url.toString();
	}

	// Función para aplicar filtros
	function applyFilters() {
		// Los filtros se aplican automáticamente al cambiar los campos
		const url = new URL(window.location.href);
		url.searchParams.set('page', '1');
		window.location.href = url.toString();
	}

	// Estados para los filtros
	let filterServerId = $state(data.filters?.serverId ?? '');
	let filterAction = $state(data.filters?.action ?? '');
	let filterResult = $state(data.filters?.result ?? '');
	let filterFrom = $state(data.filters?.from ?? '');
	let filterTo = $state(data.filters?.to ?? '');
	let filterApiKeyName = $state(data.filters?.apiKeyName ?? '');
</script>

<div class="space-y-6">
	<div>
		<h1 class="text-3xl font-bold">Auditoría del Sistema</h1>
		<p class="opacity-70">Historial de eventos y operaciones realizadas en el sistema</p>
	</div>

	<!-- Filtros -->
	<div class="card bg-base-100 shadow-xl">
		<div class="card-body">
			<h3 class="card-title text-lg mb-4">Filtros</h3>

			<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
				<!-- Acción -->
				<div class="form-control">
					<label for="filterAction" class="label">
						<span class="label-text">Acción</span>
					</label>
					<input
						id="filterAction"
						type="text"
						class="input input-bordered"
						bind:value={filterAction}
						placeholder="ej: IP_ADDED"
						oninput={applyFilters}
					/>
				</div>

				<!-- Resultado -->
				<div class="form-control">
					<label for="filterResult" class="label">
						<span class="label-text">Resultado</span>
					</label>
					<select
						id="filterResult"
						class="select select-bordered"
						bind:value={filterResult}
						onchange={applyFilters}
					>
						<option value="">Todos</option>
						<option value="success">Éxito</option>
						<option value="error">Error</option>
						<option value="failure">Fallo</option>
					</select>
				</div>

				<!-- Fecha desde -->
				<div class="form-control">
					<label for="filterFrom" class="label">
						<span class="label-text">Desde</span>
					</label>
					<input
						id="filterFrom"
						type="datetime-local"
						class="input input-bordered"
						bind:value={filterFrom}
						onchange={applyFilters}
					/>
				</div>

				<!-- Fecha hasta -->
				<div class="form-control">
					<label for="filterTo" class="label">
						<span class="label-text">Hasta</span>
					</label>
					<input
						id="filterTo"
						type="datetime-local"
						class="input input-bordered"
						bind:value={filterTo}
						onchange={applyFilters}
					/>
				</div>

				<!-- API Key -->
				<div class="form-control">
					<label for="filterApiKeyName" class="label">
						<span class="label-text">API Key</span>
					</label>
					<input
						id="filterApiKeyName"
						type="text"
						class="input input input-bordered"
						bind:value={filterApiKeyName}
						placeholder="ej: admin-key"
						oninput={applyFilters}
					/>
				</div>
			</div>

			<div class="card-actions justify-end mt-4">
				<button class="btn btn-outline" onclick={clearFilters}>Limpiar Filtros</button>
			</div>
		</div>
	</div>

	<!-- Tabla de eventos -->
	<div class="card bg-base-100 shadow-xl">
		<div class="card-body">
			<h3 class="card-title text-xl mb-4">Eventos de Auditoría</h3>

		{#if (data.events?.length ?? 0) === 0}
			<div class="alert alert-info">
				<svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
				</svg>
				<span>No se encontraron eventos con los filtros actuales.</span>
			</div>
		{:else}
			<div class="overflow-x-auto">
				<table class="table">
					<thead>
						<tr>
							<th>Fecha/Hora</th>
							<th>Acción</th>
							<th>Entidad</th>
							<th>Resultado</th>
							<th>Usuario</th>
							<th>IP Cliente</th>
							<th>Acciones</th>
						</tr>
					</thead>
					<tbody>
						{#each data.events || [] as event}
							<tr class="hover">
								<td class="whitespace-nowrap">{formatDate(event.timestamp)}</td>
								<td>
									<code class="text-xs">{event.action}</code>
								</td>
								<td>
									<code class="text-xs">{event.entityType}</code>
								</td>
								<td>
									<span class="badge badge-sm {getResultBadgeClass(event.result)}">
										{getResultLabel(event.result)}
									</span>
								</td>
								<td>{event.apiKeyName}</td>
								<td>{event.clientIp}</td>
								<td>
									<button
										class="btn btn-outline btn-xs"
										onclick={() => showEventDetail(event)}
									>
										Ver detalle
									</button>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>

			<!-- Paginación -->
			<div class="mt-6">
				<Pagination
					currentPage={data.page ?? 1}
					totalPages={data.totalPages ?? 1}
					totalItems={data.totalItems ?? 0}
					pageSize={data.pageSize ?? 25}
					onPageChange={goToPage}
					onPageSizeChange={changePageSize}
				/>
			</div>
		{/if}
	</div>
</div>

<!-- Modal de detalle del evento -->
{#if showDetailModal && selectedEvent}
	<AuditEventDetailModal
		event={selectedEvent}
		onClose={closeDetailModal}
	/>
{/if}
</div>
