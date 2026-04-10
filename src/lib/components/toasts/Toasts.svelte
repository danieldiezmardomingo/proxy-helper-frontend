<script lang="ts">
	import { toasts, removeToast } from '$lib/stores/ui.store';
	import type { Toast } from '$lib/types/ui';
	import { onMount } from 'svelte';

	let toastList = $state<Toast[]>([]);

	// Sincronizar con el store de Svelte
	onMount(() => {
		const unsubscribe = toasts.subscribe((value) => {
			toastList = value;
		});
		return unsubscribe;
	});

	function dismissToast(id: string) {
		removeToast(id);
	}

	function getToastRole(type: Toast['type']): 'status' | 'alert' {
		return type === 'error' || type === 'warning' ? 'alert' : 'status';
	}

	function getToastIcon(type: Toast['type']): string {
		switch (type) {
			case 'success':
				return '✓';
			case 'error':
				return '✕';
			case 'warning':
				return '⚠';
			case 'info':
				return 'ℹ';
		}
	}

	function getToastClass(type: Toast['type']): string {
		switch (type) {
			case 'success':
				return 'alert-success';
			case 'error':
				return 'alert-error';
			case 'warning':
				return 'alert-warning';
			case 'info':
				return 'alert-info';
		}
	}
</script>

<div class="toast toast-top toast-end z-50">
	{#each toastList as toast (toast.id)}
		<div class="alert {getToastClass(toast.type)} shadow-lg">
			<span class="text-xl">{getToastIcon(toast.type)}</span>
			<span>{toast.message}</span>
			<button
				class="btn btn-sm btn-ghost"
				onclick={() => dismissToast(toast.id)}
				aria-label="Cerrar notificación"
			>
				✕
			</button>
		</div>
	{/each}
</div>
