<script lang="ts">
	import type { AuditEventDto } from '$lib/types/api';

	interface Props {
		event: AuditEventDto;
		onClose?: () => void;
	}

	let { event, onClose }: Props = $props();

	function handleClose() {
		if (onClose) {
			onClose();
		}
	}

	function formatValue(value: unknown): string {
		if (value === null || value === undefined) return 'null';
		if (typeof value === 'string') {
			if (value.startsWith('{') || value.startsWith('[')) {
				try {
					const parsed = JSON.parse(value);
					return JSON.stringify(parsed, null, 2);
				} catch {
					return value;
				}
			}
			return value;
		}
		if (typeof value === 'object') {
			return JSON.stringify(value, null, 2);
		}
		return String(value);
	}

	function getResultLabel(result: string): string {
		switch (result) {
			case 'success':
				return 'ÉXITO';
			case 'failure':
			case 'error':
				return 'ERROR';
			default:
				return 'DESCONOCIDO';
		}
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
</script>

<div class="modal-overlay" onclick={handleClose}>
	<div class="modal-box max-w-4xl" onclick={(e) => e.stopPropagation()}>
		<h3 class="font-bold text-lg mb-4">Detalle del Evento</h3>

		<!-- Estado general -->
		<div class="mb-4">
			<div class="badge badge-lg {getResultBadgeClass(event.result)}">{getResultLabel(event.result)}</div>
		</div>

		<!-- Información básica del evento -->
		<div class="bg-base-200 p-4 rounded mb-4">
			<div class="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
				<div>
					<span class="font-medium">Request ID:</span>
					<code class="ml-2">{event.requestId}</code>
				</div>
				<div>
					<span class="font-medium">Fecha:</span>
					<span class="ml-2">{new Date(event.timestamp).toLocaleString('es-ES')}</span>
				</div>
				<div>
					<span class="font-medium">Entidad:</span>
					<code class="ml-2">{event.entityType}</code>
				</div>
				<div>
					<span class="font-medium">Acción:</span>
					<code class="ml-2">{event.action}</code>
				</div>
				<div>
					<span class="font-medium">Server ID:</span>
					<code class="ml-2">{event.serverId ?? 'N/A'}</code>
				</div>
				<div>
					<span class="font-medium">API Key:</span>
					<code class="ml-2">{event.apiKeyName}</code>
				</div>
				<div class="md:col-span-2">
					<span class="font-medium">IP Cliente:</span>
					<code class="ml-2">{event.clientIp}</code>
				</div>
				{#if event.actorUsername}
					<div>
						<span class="font-medium">Actor:</span>
						<code class="ml-2">{event.actorUsername}</code>
					</div>
				{/if}
				{#if event.actorAuthType}
					<div>
						<span class="font-medium">Auth Type:</span>
						<code class="ml-2">{event.actorAuthType}</code>
					</div>
				{/if}
			</div>
		</div>

		<!-- Mensaje del evento -->
		{#if event.message}
			<div class="mb-4">
				<h4 class="font-semibold mb-2">Mensaje</h4>
				<div class="bg-base-200 p-3 rounded">
					<p class="text-sm">{event.message}</p>
				</div>
			</div>
		{/if}

		<!-- Valores old/new -->
		<div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
			<div>
				<h4 class="font-semibold mb-2">Valor anterior</h4>
				<pre class="bg-base-300 p-3 rounded text-xs overflow-auto max-h-64">{formatValue(event.oldValue)}</pre>
			</div>
			<div>
				<h4 class="font-semibold mb-2">Valor nuevo</h4>
				<pre class="bg-base-300 p-3 rounded text-xs overflow-auto max-h-64">{formatValue(event.newValue)}</pre>
			</div>
		</div>

		<div class="modal-action">
			<button class="btn" onclick={handleClose}>Cerrar</button>
		</div>
	</div>
</div>

<style>
	.modal-overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.5);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 9999;
	}

	pre {
		white-space: pre-wrap;
		word-wrap: break-word;
	}
</style>
