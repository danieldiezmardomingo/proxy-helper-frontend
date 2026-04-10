<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Column {
		key: string;
		label: string;
		class?: string;
	}

	interface Props {
		columns: Column[];
		rows: Record<string, unknown>[];
		loading?: boolean;
		empty?: boolean;
		error?: string | null;
		children?: Snippet<[Record<string, unknown>, typeof columns]>;
	}

	let { columns, rows, loading = false, empty = false, error = null, children }: Props = $props();
</script>

<div class="overflow-x-auto">
	<table class="table table-zebra">
		<thead>
			<tr>
				{#each columns as column}
					<th scope="col" class={column.class}>{column.label}</th>
				{/each}
				{#if children}
					<th scope="col">Acciones</th>
				{/if}
			</tr>
		</thead>

		<tbody>
			{#if loading}
				<tr>
					<td colspan={columns.length + (children ? 1 : 0)} class="text-center">
						<span class="loading loading-spinner"></span>
					</td>
				</tr>
			{:else if error}
				<tr>
					<td colspan={columns.length + (children ? 1 : 0)} class="text-center text-error">
						{error}
					</td>
				</tr>
			{:else if empty || rows.length === 0}
				<tr>
					<td colspan={columns.length + (children ? 1 : 0)} class="text-center opacity-70">
						No hay datos disponibles
					</td>
				</tr>
			{:else}
				{#each rows as row}
					<tr>
						{#each columns as column}
							<td class={column.class}>{row[column.key] as string}</td>
						{/each}
						{#if children}
							<td>
								{@render children(row, columns)}
							</td>
						{/if}
					</tr>
				{/each}
			{/if}
		</tbody>
	</table>
</div>
