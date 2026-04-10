<script lang="ts">
	interface Props {
		onRetry?: () => void;
	}

	let { onRetry }: Props = $props();
</script>

<div class="alert alert-error" role="alert">
	<svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
		<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
	</svg>
	<div>
		<h3 class="font-bold">El backend no está disponible</h3>
		<div class="text-xs">No se puede conectar con el servidor. Verifica que el backend está en ejecución.</div>
	</div>
	{#if onRetry}
		<button class="btn btn-sm btn-ghost" onclick={onRetry}>Reintentar</button>
	{/if}
</div>
