<script lang="ts">
	interface Props {
		currentPage: number;
		totalPages: number;
		totalItems: number;
		pageSize: number;
		onPageChange: (page: number) => void;
		onPageSizeChange: (size: number) => void;
	}

	let { currentPage, totalPages, totalItems, pageSize, onPageChange, onPageSizeChange }: Props = $props();

	// Calcular el rango de items mostrados
	const startItem = $derived((currentPage - 1) * pageSize + 1);
	const endItem = $derived(Math.min(currentPage * pageSize, totalItems));

	function goToPage(page: number) {
		if (page >= 1 && page <= totalPages) {
			onPageChange(page);
		}
	}

	function goToPrevious() {
		if (currentPage > 1) {
			goToPage(currentPage - 1);
		}
	}

	function goToNext() {
		if (currentPage < totalPages) {
			goToPage(currentPage + 1);
		}
	}

	function handlePageSizeChange(event: Event) {
		const select = event.target as HTMLSelectElement;
		const newSize = parseInt(select.value, 10);
		onPageSizeChange(newSize);
	}

	const pageSizeOptions = [25, 50, 100];
</script>

<div class="flex items-center justify-between gap-4 flex-wrap">
	<!-- Indicador de página -->
	<div class="text-sm opacity-70">
		Mostrando {startItem}-{endItem} de {totalItems} registros (Página {currentPage} de {totalPages})
	</div>

	<div class="join">
		<button
			class="join-item btn btn-sm"
			disabled={currentPage === 1}
			onclick={goToPrevious}
		>
			&lt; Anterior
		</button>
		<button
			class="join-item btn btn-sm"
			disabled={currentPage === totalPages}
			onclick={goToNext}
		>
			Siguiente &gt;
		</button>
	</div>

	<!-- Selector de tamaño de página -->
	<div class="join">
		<span class="join-item btn btn-sm btn-disabled">Filas:</span>
		<select
			class="select select-bordered select-sm join-item"
			bind:value={pageSize}
			onchange={handlePageSizeChange}
		>
		{#each pageSizeOptions as size}
			<option value={size}>{size}</option>
		{/each}
		</select>
	</div>
</div>
