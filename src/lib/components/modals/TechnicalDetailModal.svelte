<script lang="ts">
	interface Props {
		result: CommandExecutionResult;
		onClose?: () => void;
	}

	let { result, onClose }: Props = $props();

	type CommandExecutionResult = {
		success: boolean;
		stdout?: string;
		stderr?: string;
		exitCode?: number;
		error?: string;
	};

	const hasStdout = $derived(result.stdout !== undefined && result.stdout !== '');
	const hasStderr = $derived(result.stderr !== undefined && result.stderr !== '');
	const hasError = $derived(result.error !== undefined && result.error !== '');

	function handleClose() {
		if (onClose) {
			onClose();
		}
	}
</script>

<div class="modal-overlay" onclick={handleClose}>
	<div class="modal-box max-w-4xl" onclick={(e) => e.stopPropagation()}>
		<h3 class="font-bold text-lg mb-4">Resultado de la Operación</h3>

		<!-- Estado general -->
		<div class="mb-4">
			{#if result.success}
				<div class="badge badge-success badge-lg">ÉXITO</div>
			{:else}
				<div class="badge badge-error badge-lg">ERROR</div>
			{/if}

			{#if result.exitCode !== undefined}
				<span class="ml-4 font-mono text-sm opacity-70">Exit code: {result.exitCode}</span>
			{/if}
		</div>

		<!-- Mensaje de error si existe -->
		{#if hasError}
			<div class="alert alert-error mb-4">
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
						d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
					/>
				</svg>
				<span class="font-mono">{result.error}</span>
			</div>
		{/if}

		<!-- Salida estándar (stdout) -->
		{#if hasStdout}
			<details class="collapse collapse-arrow bg-base-200 mb-2" open>
				<summary class="collapse-title font-medium">
					<div class="flex items-center gap-2">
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
								d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
							/>
						</svg>
						<span>Stdout (Salida estándar)</span>
					</div>
				</summary>
				<div class="collapse-content">
					<pre class="bg-base-300 p-4 rounded text-xs overflow-auto font-mono">{result.stdout || '(vacío)'}</pre>
				</div>
			</details>
		{/if}

		<!-- Salida de error (stderr) -->
		{#if hasStderr}
			<details class="collapse collapse-arrow bg-base-200 mb-2">
				<summary class="collapse-title font-medium">
					<div class="flex items-center gap-2">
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
								d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
							/>
						</svg>
						<span>Stderr (Salida de error)</span>
					</div>
				</summary>
				<div class="collapse-content">
					<pre class="bg-base-300 p-4 rounded text-xs overflow-auto font-mono">{result.stderr || '(vacío)'}</pre>
				</div>
			</details>
		{/if}

		<!-- Sin salida técnica -->
		{#if !hasStdout && !hasStderr && !hasError}
			<div class="alert alert-info">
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
						d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
					/>
				</svg>
				<span>La operación se completó sin salida técnica adicional.</span>
			</div>
		{/if}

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
